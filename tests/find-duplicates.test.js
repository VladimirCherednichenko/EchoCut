import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  chooseKeepId,
  findDuplicateCloseIds,
} from "../src/find-duplicates.js";

describe("chooseKeepId", () => {
  it("prefers preferredKeepId when present", () => {
    assert.equal(
      chooseKeepId([{ id: 1 }, { id: 5 }, { id: 3 }], 5),
      5,
    );
  });

  it("falls back to lowest id", () => {
    assert.equal(chooseKeepId([{ id: 9 }, { id: 2 }, { id: 4 }], 99), 2);
  });
});

describe("findDuplicateCloseIds", () => {
  it("closes extras and keeps active when in the set", () => {
    const { closeIds, keptByKey } = findDuplicateCloseIds(
      [
        { id: 1, url: "https://a.com/" },
        { id: 2, url: "https://a.com" },
        { id: 3, url: "https://b.com" },
      ],
      2,
    );
    assert.deepEqual(closeIds.sort((a, b) => a - b), [1]);
    assert.equal(keptByKey["https://a.com/"], 2);
    assert.equal(keptByKey["https://b.com/"], 3);
  });

  it("keeps oldest when active is not in the duplicate set", () => {
    const { closeIds, keptByKey } = findDuplicateCloseIds(
      [
        { id: 10, url: "https://a.com/x/" },
        { id: 20, url: "https://a.com/x" },
        { id: 30, url: "https://other.com" },
      ],
      30,
    );
    assert.deepEqual(closeIds, [20]);
    assert.equal(keptByKey["https://a.com/x"], 10);
  });

  it("ignores tabs without usable urls", () => {
    const { closeIds } = findDuplicateCloseIds(
      [
        { id: 1, url: "chrome://newtab/" },
        { id: 2 },
        { id: 3, url: "chrome://newtab" },
      ],
      1,
    );
    assert.deepEqual(closeIds, [3]);
  });
});
