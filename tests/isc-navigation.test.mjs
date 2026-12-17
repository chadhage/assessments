import assert from "node:assert/strict";
import test from "node:test";
import { createAssessmentNavigation } from "../assets/isc/navigation.js";

const overview = "https://example.com/assessments/identity-security-compliance/microsoft/identity-access/v1/index.html";
const instrumentId = "isc.microsoft.identity-access.v1";

function setup(url = overview, initialState = null) {
  const entries = [{ href: url, state: initialState }];
  let index = 0;
  let fallbackRenders = 0;
  const browser = {
    location: {
      get href() { return entries[index].href; },
      get hash() { return new URL(entries[index].href).hash; },
    },
    history: {
      get state() { return entries[index].state; },
      replaceState(state, unused, href) {
        entries[index] = { href: new URL(href, entries[index].href).href, state };
      },
      back() { if (index > 0) index--; },
      forward() { if (index < entries.length - 1) index++; },
    },
  };
  const create = () => createAssessmentNavigation(browser, instrumentId, () => { fallbackRenders++; });
  const navigation = create();
  return {
    browser, navigation, create,
    fallbackRenders: () => fallbackRenders,
    visit(hash) {
      const target = new URL(browser.location.href);
      target.hash = hash;
      entries.splice(index + 1);
      entries.push({ href: target.href, state: null });
      index++;
      navigation.visit();
    },
  };
}

test("Back from a section opened on the overview returns to the overview, not the preceding question", () => {
  const page = setup();
  page.visit("g.outcome");
  page.navigation.back();
  page.navigation.visit();
  assert.equal(page.browser.location.href, overview);
  assert.equal(page.fallbackRenders(), 0);
});

test("Back retraces section jumps and review links in the order actually visited", () => {
  const page = setup();
  page.visit("a.emp");
  page.visit("review");
  page.visit("g.outcome");
  for (const hash of ["#review", "#a.emp", ""]) {
    page.navigation.back();
    page.navigation.visit();
    assert.equal(page.browser.location.hash, hash);
  }
});

test("native back and forward, reloads, and repeated renders preserve the in-app Back destination", () => {
  const page = setup();
  page.visit("p.tenants");
  page.visit("p.users");
  page.browser.history.back();
  page.navigation.visit();
  assert.equal(page.browser.location.hash, "#p.tenants");
  page.browser.history.forward();
  page.navigation.visit();
  assert.equal(page.browser.location.hash, "#p.users");

  const reloaded = page.create();
  reloaded.visit();
  reloaded.visit();
  reloaded.back();
  reloaded.visit();
  assert.equal(page.browser.location.hash, "#p.tenants");
  assert.equal(page.fallbackRenders(), 0);
});

test("a direct question or review link backs out to the overview without losing query or unrelated history state", () => {
  for (const hash of ["g.outcome", "review"]) {
    const page = setup(`${overview}?clawpilotTheme=dark#${hash}`, { previewContext: "Keep this value" });
    page.navigation.back();
    assert.equal(page.browser.location.href, `${overview}?clawpilotTheme=dark`);
    assert.equal(page.browser.history.state.previewContext, "Keep this value");
    assert.equal(page.fallbackRenders(), 1);
  }
});
