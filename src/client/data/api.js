/**
 * Client-side HTTP access to the Host routes.
 *
 * This module knows the URL shape, credentials, and error extraction; nothing
 * above it touches `fetch` directly.
 */

/** Resolve one Host route against the application base. */
export async function getJson(path, force, signal) {
  const url = new URL(path, document.baseURI);
  if (force) url.searchParams.set("refresh", "1");
  const response = await fetch(url.href, {
    signal,
    credentials: "same-origin",
    headers: { accept: "application/json" },
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(body?.error ?? `HTTP ${response.status}`);
  }
  return body ?? {};
}

/** Human-readable failure text for any thrown value. */
export function messageOf(error) {
  return error instanceof Error ? error.message : String(error);
}
