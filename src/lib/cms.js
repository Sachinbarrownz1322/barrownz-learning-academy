const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '');

export function resolveCmsMediaUrl(url) {
  if (!url) return '';
  const trimmed = String(url).trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('data:')) return trimmed;

  // Normalize any stored localhost or Render /uploads/... path to the active BACKEND_ORIGIN
  const hostUploadMatch = trimmed.match(
    /^https?:\/\/(?:localhost(?::\d+)?|127\.0\.0\.1(?::\d+)?|[^/]+\.onrender\.com)(\/uploads\/.*)$/i
  );
  if (hostUploadMatch) {
    return `${BACKEND_ORIGIN}${hostUploadMatch[1]}`;
  }

  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  if (trimmed.startsWith('/uploads/') || trimmed.startsWith('/api/')) {
    return `${BACKEND_ORIGIN}${trimmed}`;
  }
  return trimmed;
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
