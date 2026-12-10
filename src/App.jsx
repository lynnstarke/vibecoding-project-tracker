import { useState, useEffect } from 'react';

/**
 * Prompt Relay — task board and shared data model.
 *
 * Build sequence in Phase 3:
 *   - M5  crud-modal    : add the "+" button modal and the edit-on-click modal.
 *   - M6  tag-style     : feature vs. bug color coding (uses DESIGN.md §2 colors).
 *   - M7  task-owner    : assignee badge (you or an AI teammate) + "Hand off to..." dropdown.
 *   - M8  due-tint      : color cards by due date (uses DESIGN.md §2 due-state colors).
 *   - M9  context       : a curated Context briefing field on the modal.
 *   - M10 copy-prompt   : a "Copy as Prompt Context" button that serializes the task + context.
 *   - M11 project-deliverables : the Anchor Board above the Kanban.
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
    dueDate: null,
    createdDate: '2026-12-10',
  },
  {
    id: 'sample-reload',
    title: 'Keep edits after reload',
    description: 'Verify that changes to a task survive a browser reload.',
    type: 'bug',
    status: 'in-progress',
    assignee: TEAM[1],
    dueDate: null,
    createdDate: '2026-12-10',
  },
  {
    id: 'sample-empty-lanes',
    title: 'Test empty columns',
    description: 'Review how the board looks when a stage has no tasks.',
    type: 'feature',
    status: 'review',
    assignee: TEAM[0],
    dueDate: null,
    createdDate: '2026-12-10',
  },
  {
    id: 'sample-stages',
    title: 'Set the board stages',
    description: 'Use the four stages from the PRD in the agreed order.',
    type: 'feature',
    status: 'done',
    assignee: TEAM[0],
    dueDate: null,
    createdDate: '2026-12-10',
  },
];

export default function App() {
  const [storedTasks] = useLocalStorage('vibetracker.tasks', SAMPLE_TASKS);
  const tasks = Array.isArray(storedTasks) ? storedTasks : SAMPLE_TASKS;

  return (
    <div className="min-h-screen px-4 py-8 sm:px-8 sm:py-12">
      <main className="mx-auto max-w-6xl rounded-[1.75rem] border border-brand-primary/[.15] bg-surface-card/25 p-5 sm:p-8 lg:p-10">
        <header className="mb-6 border-b border-brand-primary/20 pb-5">
          <h1 className="font-heading text-3xl font-semibold tracking-tight text-brand-primary sm:text-4xl">
            Prompt Relay
          </h1>
        </header>

        {/* TODO M11: Render the deliverable links above the board. */}
        {/* TODO M5: Add task creation and editing through the task modal. */}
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
                      <li
                        key={task.id}
                        className="min-h-24 break-words rounded-[10px] border border-brand-primary/[.15] bg-surface-card px-3 py-3"
                      >
                        <h3 className="text-sm font-semibold">{task.title}</h3>
                        <p className="mt-2 text-xs text-text-muted">{task.assignee}</p>
                      </li>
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
    </div>
  );
}
