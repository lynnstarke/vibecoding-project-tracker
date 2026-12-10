export const TASK_TYPES = [
  {
    id: 'feature',
    label: 'Feature',
    mark: '+',
    badgeClass: 'bg-type-feature/10 text-type-feature',
    stripeClass: 'border-s-type-feature',
  },
  {
    id: 'bug',
    label: 'Bug',
    mark: '!',
    badgeClass: 'bg-type-bug/10 text-type-bug',
    stripeClass: 'border-s-type-bug',
  },
];

export function getTaskType(id) {
  return TASK_TYPES.find((type) => type.id === id) ?? TASK_TYPES[0];
}

export default function TaskTypeBadge({ type }) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 text-[11px] font-semibold leading-4 ${type.badgeClass}`}>
      <span
        aria-hidden="true"
        className="inline-flex h-3.5 w-3.5 items-center justify-center rounded-full border border-current text-xs leading-none"
      >
        {type.mark}
      </span>
      {type.label}
    </span>
  );
}
