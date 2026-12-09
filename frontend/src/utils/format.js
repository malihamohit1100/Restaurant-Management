export function money(value) {
  return `৳${Number(value || 0).toFixed(2)}`;
}

export function dateTime(value) {
  if (!value) return '—';

  return new Date(value).toLocaleString('en-BD', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export function imageUrl(path) {
  if (!path) return null;

  if (path.startsWith('http')) return path;

  const api = import.meta.env.VITE_API_BASE_URL;
  const origin = new URL(api).origin;

  return `${origin}${path.startsWith('/') ? '' : '/'}${path}`;
}