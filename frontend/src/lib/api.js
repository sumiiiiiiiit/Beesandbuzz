/**
 * Central API utility for the Bees & Buzz frontend.
 *
 * All fetch calls across the app should import API_BASE from here
 * instead of hardcoding 'http://localhost:5000'. In production,
 * set NEXT_PUBLIC_API_URL in your .env.local or hosting environment.
 */
export const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';

/**
 * Thin wrapper around fetch that prepends API_BASE and always
 * sends/receives JSON. Throws on non-OK responses so callers
 * can catch with a single try/catch.
 *
 * @param {string} path     - API path starting with /api/...
 * @param {RequestInit} [options] - Standard fetch options
 * @returns {Promise<any>}  - Parsed JSON response body
 */
export async function apiFetch(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...options.headers };

  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('bees_buzz_admin_token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const message = data.message || `Request failed with status ${res.status}`;
    throw new Error(message);
  }

  return data;
}
