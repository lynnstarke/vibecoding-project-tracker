const DAY_MS = 24 * 60 * 60 * 1000;

export function localTaskDate(daysFromToday = 0) {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  return [
    String(date.getFullYear()).padStart(4, '0'),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}

export function getTaskDue(task, now) {
  if (task.status === 'done') return { state: 'done' };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(task.dueDate ?? '')) return null;

  const date = new Date(`${task.dueDate}T00:00:00`);
  if (date.getDate() !== Number(task.dueDate.slice(8))) return null;

  // A date-only deadline runs through that local day, including on DST changes.
  const deadline = new Date(date);
  deadline.setDate(deadline.getDate() + 1);
  const remaining = deadline.getTime() - now;

  if (remaining <= 0) return { state: 'overdue', date };
  if (remaining < DAY_MS) return { state: 'warning', date };
  if (remaining > DAY_MS * 2) return { state: 'safe', date };
  return { state: 'scheduled', date };
}
