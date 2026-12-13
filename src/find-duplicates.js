import { normalizeUrl } from "./normalize-url.js";

/**
 * @typedef {object} TabLike
 * @property {number} [id]
 * @property {string} [url]
 * @property {boolean} [active]
 */

/**
 * Choose which tab id to keep in a duplicate group.
 *
 * Policy (temporary default):
 * - Prefer `preferredKeepId` when it appears in the group (active tab on click).
 * - Otherwise keep the oldest tab by lowest numeric `id`.
 *
 * @param {TabLike[]} group
 * @param {number | undefined | null} preferredKeepId
 * @returns {number | null}
 */
export function chooseKeepId(group, preferredKeepId) {
  const ids = group
    .map((tab) => tab.id)
    .filter((id) => typeof id === "number");

  if (ids.length === 0) {
    return null;
  }

  if (
    typeof preferredKeepId === "number" &&
    ids.includes(preferredKeepId)
  ) {
    return preferredKeepId;
  }

  return Math.min(...ids);
}

/**
 * Group tabs by normalized URL and list tab ids that should be closed.
 *
 * Tabs without a usable id/URL, or unique URLs, are left alone.
 *
 * @param {TabLike[]} tabs
 * @param {number | undefined | null} preferredKeepId Active tab id to prefer.
 * @returns {{ closeIds: number[], keptByKey: Record<string, number> }}
 *
 * @example
 * findDuplicateCloseIds(
 *   [
 *     { id: 1, url: "https://a.com/" },
 *     { id: 2, url: "https://a.com" },
 *     { id: 3, url: "https://b.com" },
 *   ],
 *   2,
 * );
 * // → { closeIds: [1], keptByKey: { "https://a.com": 2, "https://b.com": 3 } }
 */
export function findDuplicateCloseIds(tabs, preferredKeepId) {
  /** @type {Map<string, TabLike[]>} */
  const groups = new Map();

  for (const tab of tabs) {
    if (typeof tab?.id !== "number") {
      continue;
    }
    const key = normalizeUrl(tab.url);
    if (key === null) {
      continue;
    }
    const list = groups.get(key);
    if (list) {
      list.push(tab);
    } else {
      groups.set(key, [tab]);
    }
  }

  /** @type {number[]} */
  const closeIds = [];
  /** @type {Record<string, number>} */
  const keptByKey = {};

  for (const [key, group] of groups) {
    const keepId = chooseKeepId(group, preferredKeepId);
    if (keepId === null) {
      continue;
    }
    keptByKey[key] = keepId;

    if (group.length < 2) {
      continue;
    }

    for (const tab of group) {
      if (tab.id !== keepId && typeof tab.id === "number") {
        closeIds.push(tab.id);
      }
    }
  }

  return { closeIds, keptByKey };
}
