import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import identity from "../identity-security-compliance/microsoft/identity-access/v1/assets/definition.js";
import { defineAssessment, recordQuestion, rowsField, textField } from "../assets/isc/definition.js";
import {
  PROFILE_KEY, LEGACY_KEY, saveProfile, loadProfile, loadContext, migrateLegacy,
  loadState, saveState, stateKey, emptyState, renamedRevisionSource, migrateRenamedRevision, answerIssues, progress, needsFollowUp,
  visibleQuestions, normalizeAnswer, updateAnswer, mergeImport, makeExport, csvExport, maturityLevel,
} from "../assets/isc/common.js";

class MemoryStorage {
  values = new Map();
  getItem(key) { return this.values.get(key) ?? null; }
  setItem(key, value) { this.values.set(key, value); }
}

const profile = { name: "Test reviewer", email: "reviewer@example.com", org: "Contoso", unit: "IT" };
const timestamp = "2026-12-16T12:00:00.000Z";
const question = recordQuestion({
  id: "test.inventory", requirementIds: ["AID-01"], text: "Which tools are used?",
  fields: [
    rowsField("tools", "Tools", [textField("name", "Tool"), textField("scope", "Scope")]),
    textField("blindSpots", "Known gaps", { required: false }),
  ],
});
const structured = defineAssessment("isc.microsoft.ai-discovery-governance.v1", [
  { id: "test", title: "Test scope", qs: [question] },
]);

function completeAnswer() {
  return {
    v: { tools: [{ name: "Test tool", scope: "Pilot" }], blindSpots: "" },
    state: "in-place", owner: "Platform team", evidenceStatus: "asserted",
    by: profile.name, at: timestamp,
  };
}

test("one shared profile is reusable while assessment responses remain isolated", () => {
  const storage = new MemoryStorage();
  saveProfile(storage, profile);
  const first = emptyState(identity);
  first.answers["a.emp"] = { v: "100%", at: timestamp, by: profile.name };
  saveState(storage, identity, first);
  assert.equal(loadProfile(storage).email, profile.email);
  assert.equal(loadState(storage, identity).answers["a.emp"].v, "100%");
  assert.deepEqual(loadState(storage, structured).answers, {});
  assert.notEqual(stateKey(identity), stateKey(structured));
  assert.equal(loadProfile(storage).org, profile.org);
});

test("stale saves preserve the stored answers and leave local work available for recovery", () => {
  const storage = new MemoryStorage();
  saveState(storage, identity, emptyState(identity));
  const firstTab = loadState(storage, identity);
  const staleTab = loadState(storage, identity);
  firstTab.answers["p.tenants"] = { v: "1", at: timestamp, by: profile.name };
  saveState(storage, identity, firstTab);
  staleTab.answers["p.users"] = { v: "< 1,000", at: timestamp, by: profile.name };

  assert.throws(() => saveState(storage, identity, staleTab), /another tab/);
  assert.deepEqual(Object.keys(loadState(storage, identity).answers), ["p.tenants"]);
  assert.equal(staleTab.answers["p.users"].v, "< 1,000");

  const recovered = mergeImport(identity, loadState(storage, identity),
    makeExport(identity, staleTab, profile, {}), profile);
  saveState(storage, identity, recovered.state);
  assert.deepEqual(Object.keys(loadState(storage, identity).answers).sort(), ["p.tenants", "p.users"]);
});

test("resetting or clearing responses cannot be undone by an older tab", () => {
  const storage = new MemoryStorage();
  const original = emptyState(identity);
  delete original.storageVersion;
  original.answers["p.tenants"] = { v: "1", at: timestamp, by: profile.name };
  storage.setItem(stateKey(identity), JSON.stringify(original));
  const firstTab = loadState(storage, identity);
  const staleTab = loadState(storage, identity);
  const reset = saveState(storage, identity, emptyState(identity), firstTab);

  assert.notEqual(reset.runId, original.runId);
  assert.throws(() => saveState(storage, identity, staleTab), /another tab/);
  assert.deepEqual(loadState(storage, identity).answers, {});

  storage.values.delete(stateKey(identity));
  assert.throws(() => saveState(storage, identity, reset), /another tab/);
  assert.equal(storage.getItem(stateKey(identity)), null);
});

test("invalid and unavailable profile storage produce errors instead of a pretend saved profile", () => {
  const storage = new MemoryStorage();
  assert.throws(() => saveProfile(storage, { ...profile, email: "invalid" }), /valid work email/);
  storage.setItem(PROFILE_KEY, "null");
  assert.throws(() => loadProfile(storage), /saved profile is invalid/);
  assert.throws(() => saveProfile({ setItem() { throw new Error("Quota exceeded"); } }, profile), /Quota exceeded/);
});

test("legacy migration preserves answers and attribution, shares valid details, and retains the old record", () => {
  const storage = new MemoryStorage();
  const legacy = {
    schema: 1, id: "old-run", created: timestamp, me: profile, introSeen: true,
    answers: {
      "a.emp": { v: "100%", at: timestamp, by: "Original reviewer", note: "Keep this note", flag: true },
      "p.org": { v: "Contoso", at: timestamp },
    },
    shares: [], lastShareAt: timestamp,
  };
  const raw = JSON.stringify(legacy);
  storage.setItem(LEGACY_KEY, raw);
  const result = migrateLegacy(storage, identity);
  assert.equal(result.migrated, 1);
  assert.deepEqual(result.skipped, ["p.org"]);
  const migrated = loadState(storage, identity);
  assert.equal(migrated.runId, legacy.id);
  assert.deepEqual(migrated.answers["a.emp"], legacy.answers["a.emp"]);
  assert.equal(storage.getItem(LEGACY_KEY), raw);
  assert.equal(loadProfile(storage).name, profile.name);
  assert.equal(loadContext(storage).introSeen, false);
  migrated.answers["a.emp"].v = "75–99%";
  saveState(storage, identity, migrated);
  assert.equal(migrateLegacy(storage, identity), null);
  assert.equal(loadState(storage, identity).answers["a.emp"].v, "75–99%");
  assert.equal(migrateLegacy(storage, structured), null);
});

test("renamed revisions preserve saved progress and keep the original browser records", () => {
  for (const [definition, answers] of [
    [identity, { "a.emp": { v: "100%", at: timestamp, by: profile.name, note: "Keep attribution", flag: true } }],
    [structured, { [question.id]: completeAnswer() }],
  ]) {
    const storage = new MemoryStorage();
    const previous = { ...definition, revision: "202612-a", id: `${definition.familyId}.202612-a` };
    const oldState = emptyState(previous);
    oldState.answers = answers;
    oldState.lastShareAt = timestamp;
    oldState.shares = [{ at: timestamp, mode: "update", count: 1 }];
    saveState(storage, previous, oldState);
    const original = storage.getItem(stateKey(previous));

    assert.equal(renamedRevisionSource(storage, definition).id, previous.id);
    assert.equal(migrateRenamedRevision(storage, definition).migrated, 1);
    const migrated = loadState(storage, definition);
    assert.equal(migrated.instrumentId, definition.id);
    assert.equal(migrated.revision, definition.revision);
    assert.equal(migrated.runId, oldState.runId);
    assert.equal(migrated.createdAt, oldState.createdAt);
    assert.equal(migrated.lastShareAt, timestamp);
    assert.deepEqual(migrated.answers, answers);
    assert.deepEqual(migrated.shares, oldState.shares);
    assert.equal(storage.getItem(stateKey(previous)), original);

    saveState(storage, definition, emptyState(definition), migrated);
    assert.equal(migrateRenamedRevision(storage, definition), null);
    assert.deepEqual(loadState(storage, definition).answers, {});
    assert.equal(storage.getItem(stateKey(previous)), original);
  }
});

test("invalid earlier progress is reported without replacing or deleting it", () => {
  const storage = new MemoryStorage();
  const previous = { ...identity, revision: "202612-a", id: `${identity.familyId}.202612-a` };
  storage.setItem(stateKey(previous), "{invalid");
  assert.throws(() => migrateRenamedRevision(storage, identity), /could not be read/);
  assert.equal(storage.getItem(stateKey(identity)), null);
  assert.equal(storage.getItem(stateKey(previous)), "{invalid");
});

test("a flag alone is unresolved, not a completed answer, and conditional identity questions keep working", () => {
  const state = emptyState(identity);
  state.answers["a.emp"] = { flag: true, at: timestamp };
  assert.equal(progress(identity, state).answered, 0);
  assert.equal(progress(identity, state).followUps, 1);
  assert.equal(visibleQuestions(identity, state).some(({ question: item }) => item.id === "ca.compliance"), false);
  state.answers["ca.mdm"] = { v: "Microsoft Intune", at: timestamp };
  assert.equal(visibleQuestions(identity, state).some(({ question: item }) => item.id === "ca.compliance"), true);
  state.answers["ca.mdm"].v = "Not centrally managed";
  assert.equal(visibleQuestions(identity, state).some(({ question: item }) => item.id === "ca.compliance"), false);
});

test("every maturity checklist can record no implemented controls and exchange that response", () => {
  const state = emptyState(identity);
  const none = "None of these controls are implemented";
  for (const item of identity.sections.find((section) => section.id === "mm").qs.filter((item) => item.type === "multi")) {
    const answer = { v: [none], at: timestamp, by: profile.name };
    assert.deepEqual(normalizeAnswer(item, answer), answer);
    assert.deepEqual(answerIssues(item, answer), []);
    assert.ok(answerIssues(item, { v: [] }).length);
    assert.throws(() => normalizeAnswer(item, { ...answer, v: [none, item.opts[0]] }), /not both/);
    state.answers[item.id] = answer;
  }
  const restored = mergeImport(identity, emptyState(identity), makeExport(identity, state, profile, {}), profile);
  assert.deepEqual(restored.state.answers, state.answers);
});

test("none-implemented answers do not raise maturity or change the existing control thresholds", () => {
  const state = emptyState(identity);
  assert.equal(maturityLevel(identity, state), null);
  const levels = identity.sections.find((section) => section.id === "mm").qs.filter((item) => item.type === "multi");
  for (const item of levels) state.answers[item.id] = { v: [item.noneOption] };
  assert.equal(maturityLevel(identity, state), 0);
  state.answers["mm.L1"] = { v: levels[0].opts.slice(0, 4) };
  assert.equal(maturityLevel(identity, state), 0);
  state.answers["mm.L1"] = { v: levels[0].opts.slice(0, 5) };
  state.answers["mm.L2"] = { v: levels[1].opts.slice(0, 5) };
  assert.equal(maturityLevel(identity, state), 2);
});

test("structured responses distinguish missing, unknown, not applicable, and validated states", () => {
  assert.ok(answerIssues(question, {}).length);
  const unknown = { state: "unknown", owner: "Platform team", evidenceStatus: "not-provided", nextAction: "Inventory tools" };
  assert.deepEqual(answerIssues(question, unknown), []);
  assert.equal(needsFollowUp(question, unknown), true);
  assert.ok(answerIssues(question, { ...unknown, nextAction: "" }).some((issue) => issue.includes("next action")));
  const notApplicable = { state: "not-applicable", owner: "Security team", applicabilityReason: "No applicable service in scope" };
  assert.deepEqual(answerIssues(question, notApplicable), []);
  assert.ok(answerIssues(question, { ...notApplicable, applicabilityReason: "" }).length);
  assert.deepEqual(answerIssues(question, completeAnswer()), []);
  assert.deepEqual(answerIssues(question, { state: "not-in-place", owner: "Security team", evidenceStatus: "asserted", nextAction: "Establish the process" }), []);
  assert.ok(answerIssues(question, { state: "in-place", owner: "Security team", evidenceStatus: "asserted", v: {} }).length);
  const contextQuestion = { ...question, kind: "context" };
  assert.deepEqual(answerIssues(contextQuestion, { state: "none", owner: "Platform team", evidenceStatus: "referenced", evidenceRef: "INVENTORY-001", applicabilityReason: "Reviewed the in-scope service inventory" }), []);
  assert.ok(answerIssues(contextQuestion, { state: "none", owner: "Platform team", evidenceStatus: "asserted" }).length);
  assert.equal(needsFollowUp(question, { ...completeAnswer(), nextAction: "Verify pilot coverage" }), true);
  const validated = { ...completeAnswer(), state: "validated" };
  assert.ok(answerIssues(question, validated).length);
  assert.deepEqual(answerIssues(question, { ...validated, evidenceStatus: "validated", evidenceRef: "TEST-001", verifiedAt: "2026-12-16" }), []);
  assert.ok(answerIssues(question, { ...validated, evidenceStatus: "validated", evidenceRef: "TEST-001", verifiedAt: "2026-99-99" }).length);
});

test("record and choice import validation rejects unsupported shapes", () => {
  assert.throws(() => normalizeAnswer(question, { v: "not an object" }), /structured answer/);
  assert.throws(() => normalizeAnswer(question, { v: { extra: "unsupported" } }), /unsupported field/);
  assert.throws(() => normalizeAnswer(question, { v: { tools: [{ name: {}, scope: "pilot" }] } }), /must be text/);
  assert.throws(() => normalizeAnswer(question, { state: "perfect" }), /invalid state/);
  const legacyQuestion = identity.sections.flatMap((section) => section.qs).find((item) => item.id === "a.emp");
  assert.throws(() => normalizeAnswer(legacyQuestion, { v: "not a choice" }), /unsupported selection/);
});

test("unchanged answers retain timestamps and attribution, so navigation is not exported as a change", () => {
  const original = completeAnswer();
  assert.equal(updateAnswer(question, original, { owner: original.owner }, "Another reviewer"), original);
  const edited = updateAnswer(question, original, { owner: "Security team" }, "Another reviewer");
  assert.notEqual(edited.at, original.at);
  assert.equal(edited.by, "Another reviewer");
  assert.equal(edited.owner, "Security team");
});

test("full and update exports round-trip structured answers and preserve newer local responses", () => {
  const state = emptyState(structured);
  state.answers[question.id] = completeAnswer();
  const pack = makeExport(structured, state, profile, { schema: 1, introSeen: true, facts: {} });
  const imported = mergeImport(structured, emptyState(structured), JSON.parse(JSON.stringify(pack)), profile);
  assert.deepEqual(imported.state.answers, state.answers);
  assert.equal(imported.merged, 1);
  const newer = structuredClone(state);
  newer.answers[question.id].at = "2026-12-17T12:00:00.000Z";
  newer.answers[question.id].note = "Newer local note";
  const kept = mergeImport(structured, newer, pack, profile);
  assert.equal(kept.kept, 1);
  assert.equal(kept.state.answers[question.id].note, "Newer local note");
  state.lastShareAt = "2026-12-17T12:00:00.000Z";
  assert.deepEqual(makeExport(structured, state, profile, {}, "update").answers, {});
  const empty = makeExport(structured, emptyState(structured), profile, {});
  assert.deepEqual(mergeImport(structured, emptyState(structured), empty, profile).state.answers, {});
});

test("imports compare timestamp instants across offsets and equivalent formats", () => {
  const local = emptyState(structured);
  local.answers[question.id] = { ...completeAnswer(), at: "2026-12-17T09:00:00.000Z" };
  for (const [at, shouldMerge] of [
    ["2026-12-17T10:00:00+02:00", false],
    ["2026-12-17T11:00:00+02:00", false],
    ["2026-12-17T09:00:00Z", false],
    ["2026-12-17T08:00:00-02:00", true],
  ]) {
    const incoming = emptyState(structured);
    incoming.answers[question.id] = { ...completeAnswer(), at, note: "Incoming" };
    const result = mergeImport(structured, local, makeExport(structured, incoming, profile, {}), profile);
    assert.equal(result.merged, Number(shouldMerge), at);
    assert.equal(result.kept, Number(!shouldMerge), at);
    assert.deepEqual(result.state.answers[question.id], shouldMerge ? incoming.answers[question.id] : local.answers[question.id]);
  }
});

test("changed-response exports use timestamp instants rather than text ordering", () => {
  const state = emptyState(structured);
  state.lastShareAt = "2026-12-17T10:00:00+02:00";
  for (const [at, included] of [
    ["2026-12-17T09:00:00.000Z", true],
    ["2026-12-17T08:00:00Z", false],
    ["2026-12-17T09:00:00+02:00", false],
  ]) {
    state.answers[question.id] = { ...completeAnswer(), at };
    assert.deepEqual(Object.keys(makeExport(structured, state, profile, {}, "update").answers),
      included ? [question.id] : [], at);
  }
});

test("cross-assessment, cross-revision, and cross-organization imports are rejected", () => {
  const pack = makeExport(structured, { ...emptyState(structured), answers: { [question.id]: completeAnswer() } }, profile, {});
  assert.throws(() => mergeImport(identity, emptyState(identity), pack, profile), /different assessment/);
  assert.throws(() => mergeImport(structured, emptyState(structured), {
    ...pack, instrumentId: `${structured.familyId}.v2`, revision: "v2",
  }, profile), /different assessment/);
  assert.throws(() => mergeImport(structured, emptyState(structured), pack, { ...profile, org: "Another organization" }), /different organization/);
  assert.throws(() => mergeImport(structured, emptyState(structured), { ...pack, profile: { org: 123 } }, profile), /Respondent org must be text/);
  assert.throws(() => mergeImport(structured, emptyState(structured), { schema: 1, answers: {} }, profile), /Earlier identity exports/);
});

test("registered date-based exports import as the same numbered version without relaxing revision isolation", () => {
  const source = { ...emptyState(structured), answers: { [question.id]: completeAnswer() } };
  const pack = {
    ...makeExport(structured, source, profile, {}),
    instrumentId: `${structured.familyId}.202612-a`, revision: "202612-a",
  };
  const imported = mergeImport(structured, emptyState(structured), pack, profile);
  assert.deepEqual(imported.state.answers, source.answers);
  const exported = makeExport(structured, imported.state, profile, {});
  assert.equal(exported.instrumentId, "isc.microsoft.ai-discovery-governance.v1");
  assert.equal(exported.revision, "v1");
  for (const incompatible of [
    { ...pack, revision: "v1" },
    { ...pack, instrumentId: `${structured.familyId}.202612-b`, revision: "202612-b" },
  ]) {
    assert.throws(() => mergeImport(structured, emptyState(structured), incompatible, profile), /different assessment/);
  }
});

test("legacy JSON imports identify skipped questions without losing supported answers", async () => {
  const pack = JSON.parse(await readFile(new URL("./fixtures/isc-legacy-v1.json", import.meta.url), "utf8"));
  const imported = mergeImport(identity, emptyState(identity), pack, profile);
  assert.equal(imported.merged, 1);
  assert.deepEqual(imported.skipped, ["removed.question"]);
  assert.equal(imported.state.answers["a.emp"].note, "Imported note");
});

test("CSV expands inventory cells and neutralizes spreadsheet formulas", () => {
  const answer = completeAnswer();
  answer.v.tools[0].name = "=HYPERLINK(\"test\")";
  const state = { ...emptyState(structured), answers: { [question.id]: answer } };
  const csv = csvExport(structured, state);
  assert.ok(csv.includes("Tools: Tool"));
  assert.ok(csv.includes("Tools: Scope"));
  assert.ok(csv.includes("'=HYPERLINK"));
  assert.ok(csv.includes('"Pilot"'));
  assert.ok(!csv.includes("[object Object]"));
});
