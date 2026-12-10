import { useEffect, useRef, useState } from 'react';
import CopyContextButton from './CopyContextButton.jsx';
import TaskTypeBadge, { getTaskType, TASK_TYPES } from './TaskTypeBadge.jsx';

const fieldClass = 'mt-1 w-full rounded-lg border border-brand-primary/25 bg-surface-card px-3 py-2 text-text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary';
const actionClass = 'rounded-full px-4 py-2 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary';
const primaryClass = actionClass + ' bg-brand-primary text-white hover:bg-brand-accent';
const secondaryClass = actionClass + ' border border-brand-primary/25 text-brand-primary hover:border-brand-accent';

const CONTEXT_TEMPLATE = '## Background\n\n## Constraints\n\n## Tried so far\n\n## Pick up here\n';
const AI_TOOLS = ['Claude', 'ChatGPT', 'Cursor', 'Lovable', 'Replit', 'Other'];
const relativeTime = new Intl.RelativeTimeFormat(undefined, { style: 'short' });

function formatContextAge(timestamp, now) {
  const updatedAt = Date.parse(timestamp);
  if (!Number.isFinite(updatedAt)) return null;

  const minutes = Math.floor((now - updatedAt) / 60_000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return relativeTime.format(-minutes, 'minute');
  if (minutes < 1440) return relativeTime.format(-Math.floor(minutes / 60), 'hour');
  return relativeTime.format(-Math.floor(minutes / 1440), 'day');
}

export default function TaskDialog({ task, now, stages, teammates, onClose, onSave, onDelete }) {
  const dialogRef = useRef(null);
  const deleteButtonRef = useRef(null);
  const keepEditingRef = useRef(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [type, setType] = useState(() => getTaskType(task?.type));
  const previousContext = (task?.context ?? '').replace(/\r\n?/g, '\n');
  const contextAge = formatContextAge(task?.contextUpdatedAt, now);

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

    const input = values.get('context').replace(/\r\n?/g, '\n');
    const context = !task && input === CONTEXT_TEMPLATE ? '' : input;
    const contextUpdatedAt = context === previousContext
      ? (task?.contextUpdatedAt ?? null)
      : new Date().toISOString();

    close();
    onSave({
      title,
      description: values.get('description').trim(),
      type: values.get('type'),
      status: values.get('status'),
      assignee: values.get('assignee'),
      dueDate: values.get('dueDate') || null,
      context,
      contextTool: values.get('contextTool') || null,
      contextUpdatedAt,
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
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg flex-col overflow-hidden rounded-2xl border border-white/80 bg-surface-card p-0 text-text-primary shadow-xl backdrop:bg-brand-primary/40 open:flex"
    >
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-brand-primary/[.15] px-5 pb-3 pt-5 sm:px-6 sm:pt-6">
        <h2 id="task-dialog-title" className="font-heading text-xl font-semibold text-brand-primary">
          {task ? 'Edit task' : 'Add task'}
        </h2>
        <TaskTypeBadge type={type} />
      </header>
      <form onSubmit={save} className={confirmingDelete ? 'hidden' : 'flex min-h-0 flex-col text-sm'}>
        <div className="min-h-0 space-y-4 overflow-y-auto px-5 py-4 sm:px-6">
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
          <div className="space-y-3 rounded-xl border border-brand-primary/[.15] bg-surface-page/50 p-3">
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <label htmlFor="task-context" className="font-semibold">Context</label>
                {contextAge && (
                  <time dateTime={task.contextUpdatedAt} className="text-xs text-text-muted">
                    Last updated {contextAge}
                  </time>
                )}
              </div>
              <p id="context-format" className="mt-1 text-xs text-text-muted">Markdown supported</p>
              <textarea
                id="task-context"
                name="context"
                aria-describedby="context-format"
                rows={5}
                defaultValue={task ? previousContext : CONTEXT_TEMPLATE}
                placeholder={CONTEXT_TEMPLATE}
                className={fieldClass + ' font-mono text-xs leading-relaxed'}
              />
            </div>
            <label className="block font-semibold">
              AI tool <span className="font-normal text-text-muted">(optional)</span>
              <select name="contextTool" defaultValue={task?.contextTool ?? ''} className={fieldClass + ' font-normal'}>
                <option value="">Select a tool</option>
                {AI_TOOLS.map((tool) => <option key={tool}>{tool}</option>)}
              </select>
            </label>
            <CopyContextButton />
          </div>
        </div>
        <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 border-t border-brand-primary/[.15] px-5 py-3 sm:px-6">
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
        <div className="space-y-4 px-5 py-4 sm:px-6">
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
