import { useState } from 'react';

const DELIVERABLES = [
  { id: 'presentation', label: 'Presentation' },
  { id: 'demo', label: 'Demo' },
  { id: 'report', label: 'Report' },
  { id: 'documentation', label: 'Documentation' },
];

function webUrl(value) {
  const url = typeof value === 'string' ? value.trim() : '';
  if (!/^https?:\/\//i.test(url)) return null;

  try {
    return new URL(url).hostname ? url : null;
  } catch {
    return null;
  }
}

function DeliverableLink({ id, label, savedUrl, onSave }) {
  const [draft, setDraft] = useState(savedUrl ?? '');
  const [focused, setFocused] = useState(false);
  const inputId = `deliverable-${id}`;
  const showError = !focused && Boolean(draft.trim()) && !webUrl(draft);

  function change(event) {
    const value = event.target.value;
    setDraft(value);

    const url = webUrl(value);
    if (url || !value.trim()) {
      onSave({ id, label, url });
    }
  }

  return (
    <li className="min-w-0 rounded-2xl border border-white/80 bg-surface-card/[.58] p-3 backdrop-blur-md">
      <label htmlFor={inputId} className="block font-heading text-sm font-semibold text-brand-primary">
        {label}
      </label>
      <input
        id={inputId}
        type="url"
        placeholder="https://…"
        value={draft}
        onChange={change}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        aria-invalid={showError}
        aria-describedby={`${inputId}-status`}
        className="mt-2 w-full min-w-0 rounded-lg border border-brand-primary/25 bg-surface-card px-2.5 py-2 text-sm text-text-primary placeholder:text-text-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary aria-[invalid=true]:border-due-overdue"
      />
      <div id={`${inputId}-status`} role="status" className="mt-2 flex items-center gap-1.5 text-xs">
        <span
          aria-hidden="true"
          className={`h-2 w-2 shrink-0 rounded-full ${showError ? 'bg-due-overdue' : savedUrl ? 'bg-due-safe' : 'border border-text-muted'}`}
        />
        {showError ? (
          <span className="text-due-overdue">Enter an http:// or https:// link.</span>
        ) : savedUrl ? (
          <span className="text-due-safe">Link added</span>
        ) : (
          <span className="text-text-muted">No link</span>
        )}
      </div>
    </li>
  );
}

export default function DeliverableBoard({ anchors, onSave }) {
  return (
    <section aria-labelledby="deliverable-board" className="mb-6">
      <h2 id="deliverable-board" className="mb-3 font-heading text-sm font-semibold text-brand-primary">
        Project deliverables
      </h2>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {DELIVERABLES.map((deliverable) => {
          const savedUrl = webUrl(anchors.find((anchor) => anchor?.id === deliverable.id)?.url);
          return <DeliverableLink key={deliverable.id} {...deliverable} savedUrl={savedUrl} onSave={onSave} />;
        })}
      </ul>
    </section>
  );
}
