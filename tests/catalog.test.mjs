import assert from "node:assert/strict";
import { readFile, stat } from "node:fs/promises";
import test from "node:test";
import { catalogFacets, filterCatalog, validateCatalog } from "../assets/catalog.js";

const entries = validateCatalog([
  {
    title: "Workload review",
    description: "Check service configuration.",
    topic: "Operations",
    platform: "Platform B",
    format: "Guide",
    href: "operations/workload/index.html",
    tags: ["resilience"],
  },
  {
    title: "Access review",
    description: "Review privileged roles.",
    topic: "Identity",
    platform: "Platform A",
    format: "Web app",
    href: "identity/access/index.html",
  },
  {
    title: "Application review",
    description: "Check service access.",
    topic: "Identity",
    platform: "Platform B",
    format: "Workbook",
    href: "identity/application/review.xlsx",
  },
]);

test("search combines words across metadata and applies both filters", () => {
  const matches = filterCatalog(entries, {
    query: "  PLATFORM b  SERVICE ",
    topic: "Identity",
    platform: "Platform B",
  });
  assert.deepEqual(matches.map((entry) => entry.title), ["Application review"]);
  assert.equal(filterCatalog(entries, { query: "RESILIENCE" })[0].title, "Workload review");
  assert.equal(filterCatalog(entries, { query: "unknown" }).length, 0);
  assert.deepEqual(filterCatalog([], { query: "identity" }), []);
});

test("cleared filters return every entry alphabetically without mutating the catalog", () => {
  assert.deepEqual(filterCatalog(entries).map((entry) => entry.title), [
    "Access review",
    "Application review",
    "Workload review",
  ]);
  assert.equal(entries[0].title, "Workload review");
  assert.deepEqual(catalogFacets(entries, "topic"), ["Identity", "Operations"]);
  assert.deepEqual(catalogFacets(entries, "platform"), ["Platform A", "Platform B"]);
});

test("catalog rejects incomplete entries, duplicate destinations, and unsafe links", () => {
  assert.throws(() => validateCatalog({}), /must be an array/);
  assert.throws(() => validateCatalog([{ ...entries[0], title: "" }]), /non-empty title/);
  assert.throws(() => validateCatalog([{ ...entries[0], tags: [""] }]), /tags must be/);
  assert.throws(() => validateCatalog([entries[0], entries[0]]), /repeats a destination/);

  for (const href of [
    "javascript:alert(1)",
    "data:text/html,test",
    "//example.com/tool",
    "/tool/index.html",
    "../outside.html",
    "%2e%2e/outside.html",
    ".git/config",
    "https://user:password@example.com/",
    "https:\\example.com",
    "#section",
    "?page=tool",
    "http://example.com/tool",
  ]) {
    assert.throws(() => validateCatalog([{ ...entries[0], href }]), /repository-relative path or an HTTPS URL/);
  }

  for (const href of [
    "./identity/access/index.html",
    "identity/Access%20review/index.html#scope",
    "https://example.com/tool?version=2#scope",
  ]) {
    assert.equal(validateCatalog([{ ...entries[0], href }])[0].href, href);
  }
});

test("every registered local destination exists", async () => {
  const catalog = validateCatalog(JSON.parse(await readFile(new URL("../assessments.json", import.meta.url), "utf8")));
  const base = new URL("../", import.meta.url);
  for (const entry of catalog) {
    if (/^https:\/\//i.test(entry.href)) {
      continue;
    }
    const destination = new URL(entry.href, base);
    destination.search = "";
    destination.hash = "";
    const information = await stat(destination);
    if (information.isDirectory()) {
      assert.ok((await stat(new URL("index.html", `${destination.href.replace(/\/$/u, "")}/`))).isFile());
    } else {
      assert.ok(information.isFile(), `Missing destination: ${entry.href}`);
    }
  }
});
