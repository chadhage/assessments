import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import vm from "node:vm";

const source = await readFile(new URL("../assets/theme.js", import.meta.url), "utf8");

function setup({ dark = false, saved = null, mediaAvailable = true, storageAvailable = true, query = "" } = {}) {
  const attributes = new Map();
  const savedValues = new Map(saved ? [["assessments-theme", saved]] : []);
  const listeners = new Map();
  const control = {
    disabled: true,
    addEventListener(name, callback) {
      listeners.set(`control:${name}`, callback);
    },
  };
  const notice = { hidden: true, textContent: "" };
  const media = {
    matches: dark,
    addEventListener(name, callback) {
      listeners.set(`media:${name}`, callback);
    },
  };
  const context = {
    URLSearchParams,
    console: { warn() {} },
    document: {
      documentElement: {
        setAttribute(name, value) {
          attributes.set(name, value);
        },
      },
      addEventListener(name, callback) {
        listeners.set(name, callback);
      },
      getElementById(id) {
        return id === "theme" ? control : notice;
      },
    },
    window: {
      location: { search: query },
      localStorage: {
        getItem(key) {
          if (!storageAvailable) throw new Error("Storage blocked");
          return savedValues.get(key) ?? null;
        },
        setItem(key, value) {
          if (!storageAvailable) throw new Error("Storage blocked");
          savedValues.set(key, value);
        },
      },
      ...(mediaAvailable ? { matchMedia: () => media } : {}),
    },
  };

  vm.runInNewContext(source, context);
  const initialTheme = attributes.get("data-theme");
  listeners.get("DOMContentLoaded")();
  return {
    control,
    notice,
    savedValues,
    initialTheme,
    theme: () => attributes.get("data-theme"),
    choose(value) {
      control.value = value;
      listeners.get("control:change")();
    },
    deviceChangesTo(value) {
      media.matches = value;
      listeners.get("media:change")();
    },
  };
}

test("uses the device preference before content loads and follows device changes", () => {
  const page = setup({ dark: true });
  assert.equal(page.initialTheme, "dark");
  assert.equal(page.control.value, "system");
  assert.equal(page.control.disabled, false);
  page.deviceChangesTo(false);
  assert.equal(page.theme(), "light");
  page.deviceChangesTo(true);
  assert.equal(page.theme(), "dark");
});

test("falls back to light without a device theme, while allowing dark", () => {
  const page = setup({ mediaAvailable: false });
  assert.equal(page.initialTheme, "light");
  page.choose("dark");
  assert.equal(page.theme(), "dark");
  assert.equal(page.savedValues.get("assessments-theme"), "dark");
});

test("restores manual choices and resumes automatic appearance when requested", () => {
  const page = setup({ dark: true, saved: "light" });
  assert.equal(page.initialTheme, "light");
  page.deviceChangesTo(false);
  page.deviceChangesTo(true);
  assert.equal(page.theme(), "light");
  page.choose("system");
  assert.equal(page.theme(), "dark");
  assert.equal(page.savedValues.get("assessments-theme"), "system");
  assert.equal(setup({ dark: true, saved: "invalid" }).initialTheme, "dark");
});

test("blocked storage does not prevent theme changes and displays a notice", () => {
  const page = setup({ storageAvailable: false });
  assert.equal(page.theme(), "light");
  assert.equal(page.notice.hidden, false);
  page.choose("dark");
  assert.equal(page.theme(), "dark");
  assert.equal(page.notice.hidden, false);
});

test("a valid preview parameter overrides a saved theme", () => {
  assert.equal(setup({ saved: "light", query: "?clawpilotTheme=dark" }).initialTheme, "dark");
  assert.equal(setup({ saved: "light", query: "?clawpilotTheme=invalid" }).initialTheme, "light");
});
