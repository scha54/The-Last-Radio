import { useEffect, useState } from 'react';
import { useApp } from '../state/RadioContext';

export function Toast() {
  const toast = useApp((s) => s.toast);
  const [visibleId, setVisibleId] = useState<number>();

  useEffect(() => {
    if (!toast) return;
    setVisibleId(toast.id);
    const t = window.setTimeout(() => setVisibleId(undefined), 6000);
    return () => window.clearTimeout(t);
  }, [toast]);

  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4">
      {toast && visibleId === toast.id && (
        <p className="crt max-w-xl rounded-md border border-phosphor/40 px-4 py-2 font-display text-sm text-phosphor glow-green">{toast.message}</p>
      )}
    </div>
  );
}
