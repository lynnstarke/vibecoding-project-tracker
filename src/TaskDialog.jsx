import { useEffect, useRef, useState } from 'react';
import TaskTypeBadge, { getTaskType, TASK_TYPES } from './TaskTypeBadge.jsx';

const fieldClass = 'mt-1 w-full rounded-lg border border-brand-primary/25 bg-surface-card px-3 py-2 text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary';
const actionClass = 'rounded-full px-4 py-2 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary';
const primaryClass = actionClass + ' bg-brand-primary text-white hover:bg-brand-accent';
const secondaryClass = actionClass + ' border border-brand-primary/25 text-brand-primary hover:border-brand-accent';

export default function TaskDialog({ task, stages, teammates, onClose, onSave, onDelete }) {
  const dialogRef = useRef(null);
  const deleteButtonRef = useRef(null);
  const keepEditingRef = useRef(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [type, setType] = useState(() => getTaskType(task?.type));

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog.open) {
      dialog.showModal();
    }
  }, []);

  useEffect(() => {
    if (confirmingDelete) {
      keepEditingRef.current?.focus();
    }
  }, [confirmingDelete]);

  function close() {
    dialogRef.current.close();
    onClose();
  }

  function save(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const values = new FormData(form);
    const title = values.get('title').trim();
    if (!title) {
      form.elements.title.setCustomValidity('Enter a task title.');
      form.elements.title.reportValidity();
      return;
    }

    close();
    onSave({
      title,
      description: values.get('description').trim(),
      type: values.get('type'),
      status: values.get('status'),
      assignee: values.get('assignee'),
      dueDate: values.get('dueDate') || null,
    });
  }

  function keepEditing() {
    setConfirmingDelete(false);
    // The form is still hidden until React commits the state change.
    requestAnimationFrame(() => deleteButtonRef.current?.focus());
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="task-dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl border border-white/80 bg-surface-card p-5 text-text-primary shadow-xl backdrop:bg-brand-primary/40 sm:p-6"
    >
      <header className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 id="task-dialog-title" className="font-heading text-xl font-semibold text-brand-primary">
          {task ? 'Edit task' : 'Add task'}
        </h2>
        <TaskTypeBadge type={type} />
      </header>
      <form hidden={confirmingDelete} onSubmit={save} className="space-y-4 text-sm">
        <label className="block font-semibold">
          Title
          <input
            name="title"
            type="text"
            required
            defaultValue={task?.title ?? ''}
            onInput={(event) => event.currentTarget.setCustomValidity('')}
            className={fieldClass + ' font-normal'}
          />
        </label>
        <label className="block font-semibold">
          Description
          <textarea
            name="description"
            rows={3}
            defaultValue={task?.description ?? ''}
            className={fieldClass + ' font-normal'}
          />
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block font-semibold">
            Type
            <select
              name="type"
              value={type.id}
              onChange={(event) => setType(getTaskType(event.target.value))}
              className={fieldClass + ' font-normal'}
            >
              {TASK_TYPES.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
            </select>
          </label>
          <label className="block font-semibold">
            Status
            <select name="status" defaultValue={task?.status ?? stages[0].id} className={fieldClass + ' font-normal'}>
              {stages.map((stage) => <option key={stage.id} value={stage.id}>{stage.label}</option>)}
            </select>
          </label>
          <label className="block font-semibold">
            Assignee
            <select name="assignee" defaultValue={task?.assignee ?? teammates[0]} className={fieldClass + ' font-normal'}>
              {teammates.map((name) => <option key={name}>{name}</option>)}
            </select>
          </label>
          <label className="block font-semibold">
            Due date
            <input name="dueDate" type="date" defaultValue={task?.dueDate ?? ''} className={fieldClass + ' font-normal'} />
          </label>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-brand-primary/[.15] pt-4">
          {task && (
            <button
              ref={deleteButtonRef}
              type="button"
              onClick={() => setConfirmingDelete(true)}
              className={actionClass + ' mr-auto text-due-overdue hover:bg-wash-blush/40'}
            >
              Delete task
            </button>
          )}
          <button type="button" onClick={close} className={secondaryClass}>Cancel</button>
          <button type="submit" className={primaryClass}>{task ? 'Save changes' : 'Add task'}</button>
        </div>
      </form>
      {confirmingDelete && (
        <div className="space-y-4">
          <p>Delete this task? You can’t undo this.</p>
          <div className="flex flex-wrap justify-end gap-2">
            <button ref={keepEditingRef} type="button" onClick={keepEditing} className={secondaryClass}>
              Keep editing
            </button>
            <button
              type="button"
              className={actionClass + ' bg-due-overdue text-white hover:bg-type-bug'}
              onClick={() => {
                close();
                onDelete();
              }}
            >
              Delete task
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
