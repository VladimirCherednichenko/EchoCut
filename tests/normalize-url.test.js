import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { normalizeUrl } from "../src/normalize-url.js";

describe("normalizeUrl", () => {
  it("strips hash and trailing slash", () => {
    assert.equal(
      normalizeUrl("https://example.com/path/?q=1#section"),
      "https://example.com/path?q=1",
    );
  });

  it("keeps root slash and unifies bare host URLs", () => {
    assert.equal(normalizeUrl("https://example.com/"), "https://example.com/");
    assert.equal(normalizeUrl("https://example.com"), "https://example.com/");
  });

  it("unifies empty and root path for chrome URLs", () => {
    assert.equal(normalizeUrl("chrome://newtab"), "chrome://newtab/");
    assert.equal(normalizeUrl("chrome://newtab/"), "chrome://newtab/");
  });

  it("does not merge http and https", () => {
    assert.notEqual(
      normalizeUrl("http://example.com/a"),
      normalizeUrl("https://example.com/a"),
    );
  });

  it("returns null for empty or invalid input", () => {
    assert.equal(normalizeUrl(""), null);
    assert.equal(normalizeUrl(null), null);
    assert.equal(normalizeUrl("not a url"), null);
  });
});
