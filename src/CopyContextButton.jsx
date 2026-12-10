import { useEffect, useRef, useState } from 'react';

function formatPromptContext(task) {
  const title = String(task.title ?? '').trim() || 'Untitled task';
  const description = String(task.description ?? '').trim() || 'No description provided.';
  const context = String(task.context ?? '');

  return [
    `# Task: ${title}`,
    `## Description\n${description}`,
    `## Context\n${context.trim() ? context : 'No context added yet.'}`,
  ].join('\n\n');
}

export default function CopyContextButton({ task }) {
  const [notice, setNotice] = useState(null);
  const manualCopy = useRef(null);

  useEffect(() => {
    if (notice?.kind === 'copied') {
      const timer = window.setTimeout(() => setNotice(null), 3000);
      return () => window.clearTimeout(timer);
    }

    if (notice?.kind === 'manual') {
      manualCopy.current?.focus();
      manualCopy.current?.select();
    }
  }, [notice]);

  async function copy(event) {
    const currentTask = task ?? Object.fromEntries(new FormData(event.currentTarget.form));
    const prompt = formatPromptContext(currentTask);

    try {
      await navigator.clipboard.writeText(prompt);
      setNotice({ kind: 'copied' });
    } catch {
      setNotice({ kind: 'manual', prompt });
    }
  }

  return (
    <div className="min-w-0">
      <button
        type="button"
        aria-label={task ? `Copy Context for ${task.title}` : undefined}
        onClick={copy}
        className="min-h-8 rounded-full border border-brand-primary/25 px-3 py-1 text-xs font-semibold text-brand-primary hover:border-brand-accent hover:bg-surface-page focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
      >
        Copy Context
      </button>
      <div role="status" aria-atomic="true" className="text-xs text-text-muted">
        {notice?.kind === 'copied' && <p className="mt-1">Prompt context copied.</p>}
        {notice?.kind === 'manual' && <p className="mt-1">Clipboard unavailable. Copy the text below.</p>}
      </div>
      {notice?.kind === 'manual' && (
        <textarea
          ref={manualCopy}
          aria-label="Context to copy"
          value={notice.prompt}
          readOnly
          rows={4}
          className="mt-2 block w-full rounded-lg border border-brand-primary/25 bg-surface-card p-2 font-mono text-xs focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-primary"
        />
      )}
    </div>
  );
}
