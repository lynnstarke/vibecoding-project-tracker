import { getTaskDue } from './taskDates.js';

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' });

const DUE_STATES = {
  safe: { label: 'Due', tone: 'bg-due-safe/10 text-due-safe' },
  warning: { label: 'Due soon', tone: 'bg-due-warning/10 text-due-warning' },
  overdue: { label: 'Overdue', tone: 'bg-due-overdue/10 text-due-overdue' },
  done: { label: 'Complete', tone: 'bg-due-neutral/10 text-due-neutral' },
  scheduled: { label: 'Due', tone: 'text-text-muted' },
};

export default function TaskDueBadge({ task, now }) {
  const due = getTaskDue(task, now);
  if (!due) return null;

  const { label, tone } = DUE_STATES[due.state];
  return (
    <span className={`mt-2 inline-flex flex-wrap items-baseline gap-x-1 rounded-full px-2 py-1 text-[11px] font-semibold leading-4 ${tone}`}>
      <span>{label}</span>
      {due.date && <time dateTime={task.dueDate}>{dateFormat.format(due.date)}</time>}
    </span>
  );
}
