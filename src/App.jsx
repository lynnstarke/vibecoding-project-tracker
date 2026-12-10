import { useEffect, useRef, useState } from 'react';
import CopyContextButton from './CopyContextButton.jsx';
import DeliverableBoard from './DeliverableBoard.jsx';
import TaskDialog from './TaskDialog.jsx';
import TaskDueBadge from './TaskDueBadge.jsx';
import TaskTypeBadge, { getTaskType } from './TaskTypeBadge.jsx';
import { localTaskDate } from './taskDates.js';

/**
 * Prompt Relay — task board and shared data model.
 *
 * Build sequence in Phase 3:
 *   - M12 secret-sauce  : the one open-ended thing that makes your tracker yours.
 *
 */

/**
 * @typedef {Object} Task
 * @property {string} id
 * @property {string} title
 * @property {string} description
 * @property {'feature'|'bug'} type
 * @property {'todo'|'in-progress'|'review'|'done'} status
 * @property {string} assignee
 * @property {string|null} dueDate     ISO 'YYYY-MM-DD'
 * @property {string} createdDate      ISO 'YYYY-MM-DD'
 * @property {string} [context]         Markdown handoff notes
 * @property {string|null} [contextTool] AI tool last used with the context
 * @property {string|null} [contextUpdatedAt] ISO timestamp of the last context edit
 */

// The four columns of the board, in render order.
// Use these IDs everywhere — do not invent new ones.
export const STAGES = [
  { id: 'todo',        label: 'To Do' },
  { id: 'in-progress', label: 'In Progress' },
  { id: 'review',      label: 'Review' },
  { id: 'done',        label: 'Done' },
];

// These are the valid assignees from PRD §8.
export const TEAM = ['Lynn Starke', 'Codex'];

/**
 * A tiny localStorage hook — survives reloads, no library needed.
 *
 * Usage:
 *   const [tasks, setTasks] = useLocalStorage('vibetracker.tasks', []);
 */
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const raw = window.localStorage.getItem(key);
      return raw != null ? JSON.parse(raw) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* quota or private-mode error — silently ignore for hackathon */
    }
  }, [key, value]);

  return [value, setValue];
}

/** @type {Task[]} */
const SAMPLE_TASKS = [
  {
    id: 'sample-handoff',
    title: 'Draft handoff prompts',
    description: 'Write a short briefing template for handing a task to Codex.',
    type: 'feature',
    status: 'todo',
    assignee: TEAM[0],
    dueDate: localTaskDate(3),
    createdDate: '2026-12-10',
  },
  {
    id: 'sample-reload',
    title: 'Keep edits after reload',
    description: 'Verify that changes to a task survive a browser reload.',
    type: 'bug',
    status: 'in-progress',
    assignee: TEAM[1],
    dueDate: localTaskDate(),
    createdDate: '2026-12-10',
  },
  {
    id: 'sample-empty-lanes',
    title: 'Test empty columns',
    description: 'Review how the board looks when a stage has no tasks.',
    type: 'feature',
    status: 'review',
    assignee: TEAM[0],
    dueDate: localTaskDate(-1),
    createdDate: '2026-12-10',
  },
  {
    id: 'sample-stages',
    title: 'Set the board stages',
    description: 'Use the four stages from the PRD in the agreed order.',
    type: 'feature',
    status: 'done',
    assignee: TEAM[0],
    dueDate: localTaskDate(-2),
    createdDate: '2026-12-10',
  },
];

function TaskCard({ task, now, onEdit, onHandoff }) {
  const type = getTaskType(task.type);
  const assignee = task.assignee?.trim() || 'Unassigned';
  const initials = assignee.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();

  return (
    <li className={`rounded-[10px] border-y border-e border-s-[3px] border-y-brand-primary/[.15] border-e-brand-primary/[.15] bg-surface-card ${type.stripeClass}`}>
      <button
        type="button"
        onClick={onEdit}
        className="flex min-h-24 w-full flex-col items-start break-words rounded-t-[8px] p-3 text-left hover:bg-surface-page focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
      >
        <span className="flex w-full items-start justify-between gap-2">
          <span className="min-w-0 text-sm font-semibold">{task.title}</span>
          <TaskTypeBadge type={type} />
        </span>
        <span className="mt-3 flex w-full items-center gap-2">
          <span aria-hidden="true" className="inline-grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-primary/10 text-xs font-semibold text-brand-primary">
            {initials}
          </span>
          <span className="min-w-0 text-xs font-semibold text-text-muted">{assignee}</span>
        </span>
        <TaskDueBadge task={task} now={now} />
      </button>
      <div className="mx-3 mb-3 space-y-2 border-t border-brand-primary/[.15] pt-2">
        <select
          aria-label={`Hand off to… (${task.title})`}
          value=""
          onChange={(event) => onHandoff(event.target.value)}
          className="min-h-8 w-full rounded-md border border-brand-primary/25 bg-surface-card px-2 py-1 text-xs text-brand-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
        >
          <option value="" disabled>Hand off to…</option>
          {TEAM.filter((name) => name !== task.assignee).map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
        <CopyContextButton task={task} />
      </div>
    </li>
  );
}

export default function App() {
  const [storedTasks, setStoredTasks] = useLocalStorage('vibetracker.tasks', SAMPLE_TASKS);
  const [anchors, setAnchors] = useLocalStorage('vibetracker.anchors', []);
  const [editor, setEditor] = useState(null);
  const [handoff, setHandoff] = useState(null);
  const [now, setNow] = useState(Date.now);
  const addTaskButton = useRef(null);
  const tasks = Array.isArray(storedTasks) ? storedTasks : SAMPLE_TASKS;

  useEffect(() => {
    if (!handoff) return;

    const timer = window.setTimeout(() => setHandoff(null), 4000);
    return () => window.clearTimeout(timer);
  }, [handoff]);

  useEffect(() => {
    const refresh = () => setNow(Date.now());
    const clock = window.setInterval(refresh, 30_000);
    window.addEventListener('focus', refresh);
    return () => {
      window.clearInterval(clock);
      window.removeEventListener('focus', refresh);
    };
  }, []);

  function updateTask(task, fields) {
    setStoredTasks((previous) => (Array.isArray(previous) ? previous : SAMPLE_TASKS).map(
      (existing) => existing?.id === task.id ? { ...existing, ...fields } : existing,
    ));

    if (fields.assignee && fields.assignee !== task.assignee) {
      setHandoff({ name: fields.assignee });
    }
  }

  function saveTask(fields) {
    const task = editor.task;

    if (!task) {
      const createdDate = localTaskDate();
      const id = crypto.randomUUID?.() ?? crypto.getRandomValues(new Uint32Array(4)).join('-');
      const newTask = { ...fields, id, createdDate };

      setStoredTasks((previous) => [
        ...(Array.isArray(previous) ? previous : SAMPLE_TASKS),
        newTask,
      ]);
      return;
    }

    updateTask(task, fields);

    if (task.status !== fields.status) {
      addTaskButton.current?.focus();
    }
  }

  function saveDeliverable(anchor) {
    setAnchors((previous) => [
      ...(Array.isArray(previous) ? previous : []).filter((item) => item?.id !== anchor.id),
      anchor,
    ]);
  }

  function deleteTask() {
    setStoredTasks((previous) => (Array.isArray(previous) ? previous : SAMPLE_TASKS).filter(
      (task) => task?.id !== editor.task.id,
    ));
    addTaskButton.current?.focus();
  }

  return (
    <div className="min-h-screen px-4 py-8 sm:px-8 sm:py-12">
      <main className="mx-auto max-w-6xl rounded-[1.75rem] border border-brand-primary/[.15] bg-surface-card/25 p-5 sm:p-8 lg:p-10">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-brand-primary/20 pb-5">
          <h1 className="font-heading text-3xl font-semibold tracking-tight text-brand-primary sm:text-4xl">
            Prompt Relay
          </h1>
          <button
            ref={addTaskButton}
            type="button"
            onClick={() => setEditor({ task: null })}
            className="rounded-full bg-brand-primary px-4 py-2 text-sm font-semibold text-white hover:bg-brand-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
          >
            + Add task
          </button>
        </header>

        <DeliverableBoard anchors={Array.isArray(anchors) ? anchors : []} onSave={saveDeliverable} />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4" role="region" aria-label="Task board">
          {STAGES.map((stage) => {
            const stageTasks = tasks.filter((task) => task?.status === stage.id);

            return (
              <section
                key={stage.id}
                aria-labelledby={`stage-${stage.id}`}
                className="min-w-0 rounded-2xl border border-white/80 bg-surface-card/[.55] p-3 backdrop-blur-md"
              >
                <h2
                  id={`stage-${stage.id}`}
                  className="mb-3 px-1 font-heading text-sm font-semibold"
                >
                  {stage.label}
                </h2>
                {stageTasks.length > 0 ? (
                  <ul className="space-y-2">
                    {stageTasks.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        now={now}
                        onEdit={() => setEditor({ task })}
                        onHandoff={(assignee) => updateTask(task, { assignee })}
                      />
                    ))}
                  </ul>
                ) : (
                  <p className="min-h-24 rounded-[10px] border border-dashed border-brand-primary/25 p-3 text-xs text-text-muted">
                    No tasks here yet.
                  </p>
                )}
              </section>
            );
          })}
        </div>
      </main>
      <div role="status" aria-atomic="true" className="pointer-events-none fixed inset-x-4 bottom-5 z-10 flex justify-center">
        {handoff && (
          <p className="rounded-full bg-brand-primary px-4 py-2 text-center text-sm font-semibold text-white shadow-md">
            Task handed off to {handoff.name}.
          </p>
        )}
      </div>
      {editor && (
        <TaskDialog
          task={editor.task}
          now={now}
          stages={STAGES}
          teammates={TEAM}
          onClose={() => setEditor(null)}
          onSave={saveTask}
          onDelete={deleteTask}
        />
      )}
    </div>
  );
}
