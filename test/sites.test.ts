import { test } from "node:test";
import assert from "node:assert/strict";
// @ts-expect-error plain JavaScript module of the browser extension, no type declarations
import { appliesTo, describeSaveError, normalizeHost, parseSites, siteOf, toggleSite } from "../browser/modes.js";

test("normalizeHost strips scheme, path, www and the trailing dot", () => {
  assert.equal(normalizeHost("https://www.Example.com/a?b"), "example.com");
  assert.equal(normalizeHost(" news.example.com. "), "news.example.com");
  assert.equal(normalizeHost("http://"), "");
});

test("parseSites defaults to every site and cleans the list", () => {
  assert.deepEqual(parseSites(undefined), { apply: "all", list: [] });
  assert.deepEqual(parseSites({ apply: "bogus", list: ["www.a.com", "a.com", 3, ""] }), { apply: "all", list: ["a.com"] });
  assert.deepEqual(parseSites({ apply: "listed", list: ["b.org"] }), { apply: "listed", list: ["b.org"] });
});

test("every site except the listed ones", () => {
  const sites = parseSites({ apply: "all", list: ["example.com"] });
  assert.equal(appliesTo("example.com", sites), false);
  assert.equal(appliesTo("www.example.com", sites), false);
  assert.equal(appliesTo("news.example.com", sites), false);
  assert.equal(appliesTo("notexample.com", sites), true);
  assert.equal(appliesTo("other.org", sites), true);
});

test("only the listed sites, and the same list flips", () => {
  const sites = parseSites({ apply: "listed", list: ["example.com"] });
  assert.equal(appliesTo("news.example.com", sites), true);
  assert.equal(appliesTo("other.org", sites), false);
  assert.equal(appliesTo("other.org", parseSites({ apply: "listed", list: [] })), false);
  assert.equal(appliesTo("other.org", parseSites(undefined)), true);
});

test("toggleSite flips the current site in both directions", () => {
  for (const apply of ["all", "listed"]) {
    const before = parseSites({ apply, list: ["a.org"] });
    const after = toggleSite(before, "https://www.b.com/page");
    assert.deepEqual(after.list, ["a.org", "b.com"]);
    assert.notEqual(appliesTo("b.com", after), appliesTo("b.com", before));
    assert.deepEqual(toggleSite(after, "b.com").list, ["a.org"]);
  }
});

test("toggleSite on a subdomain removes the entry that covers it", () => {
  const sites = parseSites({ apply: "all", list: ["example.com", "a.org"] });
  const after = toggleSite(sites, "news.example.com");
  assert.deepEqual(after.list, ["a.org"]);
  assert.equal(appliesTo("news.example.com", after), true);
});

test("siteOf gives no site for browser and extension pages", () => {
  assert.equal(siteOf("https://www.example.com/a"), "example.com");
  assert.equal(siteOf("chrome://extensions"), "");
  assert.equal(siteOf("moz-extension://id/reader.html"), "");
  assert.equal(siteOf(undefined), "");
});

test("describeSaveError explains a full list", () => {
  assert.match(describeSaveError(new Error("QUOTA_BYTES_PER_ITEM quota exceeded")), /full/);
  assert.match(describeSaveError(new Error("MAX_WRITE_OPERATIONS_PER_MINUTE quota exceeded")), /Too many changes/);
  assert.equal(describeSaveError(new Error("boom")), "Cannot save: boom");
});
