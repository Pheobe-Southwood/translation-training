/** 0..1 accuracy -> "82%" or "—" when nothing has been answered yet. */
export function formatPercent(accuracy: number, attempts: number): string {
  if (!attempts || !Number.isFinite(accuracy)) return '—';
  return `${Math.round(accuracy * 100)}%`;
}

/** Compact date for the recent-session rows. */
export function formatShortDate(timestamp: number): string {
  if (!timestamp) return '';
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return '';
  const now = new Date();
  const sameYear = date.getFullYear() === now.getFullYear();
  return date.toLocaleDateString('zh-CN', {
    month: 'numeric',
    day: 'numeric',
    ...(sameYear ? {} : { year: '2-digit' }),
  });
}

/** Date + time for the stats header. */
export function formatDateTime(timestamp: number): string {
  if (!timestamp) return '';
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('zh-CN', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
