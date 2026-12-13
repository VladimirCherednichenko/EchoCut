/**
 * EchoCut service worker — toolbar click closes duplicate tabs.
 *
 * No auto-close listeners. Trigger is `chrome.action.onClicked` only.
 * Do not set `action.default_popup` or this event will not fire.
 *
 * @see https://developer.chrome.com/docs/extensions/reference/api/action
 * @see https://developer.chrome.com/docs/extensions/reference/api/tabs
 */

import { findDuplicateCloseIds } from "./src/find-duplicates.js";
import { closeTabs, showClosedBadge } from "./src/close-tabs.js";

/**
 * Query all accessible tabs, close duplicates, update badge.
 *
 * @param {chrome.tabs.Tab} clickedTab Tab active when the action was clicked.
 * @returns {Promise<number>} Count of tabs closed.
 */
export async function dedupeTabsOnClick(clickedTab) {
  const tabs = await chrome.tabs.query({});
  const preferredKeepId = clickedTab?.id;
  const { closeIds } = findDuplicateCloseIds(tabs, preferredKeepId);
  const closed = await closeTabs(closeIds);
  await showClosedBadge(closed);
  return closed;
}

chrome.action.onClicked.addListener((tab) => {
  void dedupeTabsOnClick(tab).catch((error) => {
    console.error("EchoCut failed to close duplicates:", error);
  });
});
