/**
 * Normalize a tab URL for duplicate detection.
 *
 * Temporary defaults (documented in README):
 * - Drop the `#` hash fragment.
 * - Strip a trailing slash on the path (except root `/`).
 * - Keep protocol, host, port, path, and query as-is otherwise.
 * - Exact string match after normalize — `http` and `https` are not merged.
 *
 * @param {string | undefined | null} rawUrl
 * @returns {string | null} Normalized key, or null if the URL cannot be used.
 *
 * @example
 * normalizeUrl("https://example.com/path/?q=1#section");
 * // → "https://example.com/path?q=1"
 */
export function normalizeUrl(rawUrl) {
  if (typeof rawUrl !== "string" || rawUrl.length === 0) {
    return null;
  }

  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return null;
  }

  // Ignore hash fragment entirely.
  parsed.hash = "";

  // Unify empty path with root (some schemes omit `/`).
  if (parsed.pathname === "") {
    parsed.pathname = "/";
  }

  // Trailing-slash normalize: "/a/" → "/a", but keep "/".
  if (parsed.pathname.length > 1 && parsed.pathname.endsWith("/")) {
    parsed.pathname = parsed.pathname.slice(0, -1);
  }

  return parsed.href;
}
