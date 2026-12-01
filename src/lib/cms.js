const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');

export function resolveCmsMediaUrl(url) {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  if (url.startsWith('/uploads/') || url.startsWith('/api/')) {
    return `${BACKEND_ORIGIN}${url}`;
  }
  return url;
}

export async function fetchPublicCms(path, fetchOptions = {}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 3500);
  try {
    const res = await fetch(`${API_BASE_URL}/public/cms${path}`, {
      cache: 'no-store',
      ...fetchOptions,
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.success ? data : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
}
