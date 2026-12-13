# EchoCut

Chrome extension (Manifest V3) that closes duplicate tabs when you click the toolbar icon — one remaining tab per page.

**Author:** Volodymyr Cherednichenko

## Load unpacked (local test)

1. Open `chrome://extensions`
2. Enable **Developer mode** (top right)
3. Click **Load unpacked**
4. Select this repository root (the folder that contains `manifest.json`)
5. Pin EchoCut to the toolbar, open a few duplicate tabs, click the icon

Chrome will close extras and briefly show a badge with how many tabs were closed.

## How it works

- Trigger: toolbar **action** click only (`chrome.action.onClicked`)
- Scope: all windows (`chrome.tabs.query({})`)
- Permissions: `tabs` (needed to read tab URLs)

There is **no** auto-close on navigation and **no** scheduled cleanup.

## Temporary defaults (easy to change later)

| Concern | Current default |
| --- | --- |
| Duplicate key | Full URL after normalize |
| Trailing slash | Stripped on path except root `/` |
| Hash (`#…`) | Ignored |
| `http` vs `https` | **Not** merged — exact match after normalize only |
| Keep policy | Prefer the active tab from the click if it is in the duplicate set; otherwise keep lowest tab `id` (≈ oldest) |
| Scope | All accessible windows |

Normalization lives in `src/normalize-url.js`. Keep/close selection lives in `src/find-duplicates.js`. Closing + badge live in `src/close-tabs.js`.

## Layout

```
manifest.json      MV3 manifest (action + tabs)
background.js      Service worker — wires the click handler
src/
  normalize-url.js
  find-duplicates.js
  close-tabs.js
icons/             Toolbar / store icons
tests/             Node tests for pure helpers
```

## Development notes

- Service worker uses ES modules (`"type": "module"` in `manifest.json`).
- Do **not** add `default_popup` unless you also stop relying on `action.onClicked` (Chrome does not fire the click event when a popup is set).
- Run helper tests: `node --test tests/*.test.js`

## API references used

- [Chrome `action` API](https://developer.chrome.com/docs/extensions/reference/api/action) — `onClicked`, badge helpers
- [Chrome `tabs` API](https://developer.chrome.com/docs/extensions/reference/api/tabs) — `query`, `remove`; `"tabs"` permission for URL access
- [MDN `action.onClicked`](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/API/action/onClicked)
- [MDN `tabs.query`](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/API/tabs/query)
