/**
 * Close the given tab ids via the Chrome Tabs API.
 *
 * @param {number[]} tabIds
 * @param {{ remove?: (ids: number | number[]) => Promise<void> }} [tabsApi]
 *   Injectable for tests; defaults to `chrome.tabs`.
 * @returns {Promise<number>} Number of tabs requested to close.
 */
export async function closeTabs(tabIds, tabsApi = globalThis.chrome?.tabs) {
  if (!Array.isArray(tabIds) || tabIds.length === 0) {
    return 0;
  }
  if (!tabsApi?.remove) {
    throw new Error("tabs API is unavailable");
  }

  // chrome.tabs.remove accepts a single id or an array.
  await tabsApi.remove(tabIds);
  return tabIds.length;
}

/**
 * Show a short-lived badge with how many duplicates were closed.
 *
 * @param {number} closedCount
 * @param {{
 *   setBadgeText?: (details: { text: string }) => Promise<void> | void,
 *   setBadgeBackgroundColor?: (details: { color: string }) => Promise<void> | void,
 * }} [actionApi]
 * @param {{ setTimeout?: typeof setTimeout }} [timers]
 * @returns {Promise<void>}
 */
export async function showClosedBadge(
  closedCount,
  actionApi = globalThis.chrome?.action,
  timers = globalThis,
) {
  if (!actionApi?.setBadgeText) {
    return;
  }

  const text = closedCount > 0 ? String(Math.min(closedCount, 999)) : "";
  await actionApi.setBadgeText({ text });

  if (closedCount > 0 && actionApi.setBadgeBackgroundColor) {
    await actionApi.setBadgeBackgroundColor({ color: "#0e7490" });
  }

  if (closedCount > 0 && typeof timers.setTimeout === "function") {
    timers.setTimeout(() => {
      void actionApi.setBadgeText({ text: "" });
    }, 2500);
  }
}
