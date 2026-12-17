import { capabilityStates, contextStates, evidenceStates, safeName } from "./definition.js";
import { LEGACY_INSTRUMENT_ID } from "./registry.js";

export const PROFILE_KEY = "isc:microsoft:profile:v1";
export const CONTEXT_KEY = "isc:microsoft:context:v1";
export const LEGACY_KEY = "msft-identity-assessment-v1";
export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/u;
export const CONTEXT_FIELDS = [
  ["platforms", "Platforms and organizational boundaries"],
  ["tools", "Current security and AI tools"],
  ["cohorts", "Workforce groups and approximate counts"],
  ["dataLocations", "Key data locations"],
  ["priorities", "Priorities, constraints, and delivery windows"],
];

export function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

export function now() {
  return new Date().toISOString();
}

function timestampValue(value) {
  if (value === undefined || value === null || value === "") return -Infinity;
  const timestamp = typeof value === "string" ? Date.parse(value) : NaN;
  if (Number.isNaN(timestamp)) throw new TypeError("An assessment timestamp is invalid.");
  return timestamp;
}

function uniqueId() {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

function parseStored(raw, label) {
  try {
    return JSON.parse(raw);
  } catch (error) {
    throw new Error(`${label} could not be read. Keep a backup before resetting it.`, { cause: error });
  }
}

export function profileIssues(value) {
  const issues = [];
  if (!isObject(value)) return ["Enter your name, work email, and organization."];
  if (typeof value.name !== "string" || !value.name.trim()) issues.push("Enter your name.");
  if (typeof value.email !== "string" || !EMAIL.test(value.email.trim())) issues.push("Enter a valid work email.");
  if (typeof value.org !== "string" || !value.org.trim()) issues.push("Enter your organization.");
  if (value.unit !== undefined && typeof value.unit !== "string") issues.push("Business unit must be text.");
  return issues;
}

export function saveProfile(storage, value) {
  const issues = profileIssues(value);
  if (issues.length) throw new TypeError(issues.join(" "));
  const profile = {
    schema: 1,
    name: value.name.trim(),
    email: value.email.trim(),
    org: value.org.trim(),
    unit: (value.unit ?? "").trim(),
    updatedAt: now(),
  };
  storage.setItem(PROFILE_KEY, JSON.stringify(profile));
  return profile;
}

export function loadProfile(storage) {
  const raw = storage.getItem(PROFILE_KEY);
  if (raw === null) return null;
  const value = parseStored(raw, "Your shared profile");
  if (!isObject(value) || value.schema !== 1 || profileIssues(value).length) {
    throw new TypeError("Your saved profile is invalid. Export browser data before repairing or resetting it.");
  }
  return value;
}

export function loadContext(storage) {
  const raw = storage.getItem(CONTEXT_KEY);
  if (raw === null) return { schema: 1, introSeen: false, facts: {} };
  const value = parseStored(raw, "The shared environment context");
  if (!isObject(value) || value.schema !== 1 || typeof value.introSeen !== "boolean" || !isObject(value.facts)
    || Object.entries(value.facts).some(([key, text]) => !CONTEXT_FIELDS.some(([id]) => id === key) || typeof text !== "string")) {
    throw new TypeError("The saved environment context is invalid.");
  }
  return value;
}

export function saveContext(storage, value) {
  const facts = Object.fromEntries(CONTEXT_FIELDS.map(([key]) => [key, String(value.facts?.[key] ?? "").trim()]));
  const context = { schema: 1, introSeen: value.introSeen === true, facts, updatedAt: now() };
  storage.setItem(CONTEXT_KEY, JSON.stringify(context));
  return context;
}

export function stateKey(definition) {
  return `isc:microsoft:responses:${definition.id}:v2`;
}

export function emptyState(definition) {
  return {
    schema: 2,
    instrumentId: definition.id,
    familyId: definition.familyId,
    revision: definition.revision,
    runId: uniqueId(),
    storageVersion: 0,
    createdAt: now(),
    updatedAt: now(),
    answers: {},
    shares: [],
    lastShareAt: null,
  };
}

function assertText(value, label) {
  if (value !== undefined && typeof value !== "string") throw new TypeError(`${label} must be text.`);
}

function validateFieldValue(field, value, label) {
  if (value === undefined) return;
  if (field.type === "rows") {
    if (!Array.isArray(value)) throw new TypeError(`${label} must contain records.`);
    for (const row of value) {
      if (!isObject(row)) throw new TypeError(`${label} contains an invalid record.`);
      for (const [key, cell] of Object.entries(row)) {
        const column = field.columns.find((candidate) => candidate.id === key);
        if (!column || !safeName(key)) throw new TypeError(`${label} contains an unsupported field: ${key}`);
        validateFieldValue(column, cell, `${label}.${key}`);
      }
    }
  } else {
    assertText(value, label);
    if (field.type === "select" && value && !field.options.includes(value)) {
      throw new TypeError(`${label} contains an unsupported choice.`);
    }
  }
}

export function normalizeAnswer(question, value) {
  if (!isObject(value)) throw new TypeError(`${question.id} has an invalid answer.`);
  const answer = { ...value };
  if (question.type === "record") {
    if (answer.v !== undefined && !isObject(answer.v)) throw new TypeError(`${question.id} needs a structured answer.`);
    for (const [key, fieldValue] of Object.entries(answer.v ?? {})) {
      const field = question.fields.find((candidate) => candidate.id === key);
      if (!field || !safeName(key)) throw new TypeError(`${question.id} contains an unsupported field: ${key}`);
      validateFieldValue(field, fieldValue, `${question.id}.${key}`);
    }
    const states = question.kind === "context" ? contextStates : capabilityStates;
    if (answer.state && !states.some(([state]) => state === answer.state)) throw new TypeError(`${question.id} has an invalid state.`);
    if (answer.evidenceStatus && !evidenceStates.some(([state]) => state === answer.evidenceStatus)) {
      throw new TypeError(`${question.id} has an invalid evidence status.`);
    }
  } else if (question.type === "multi") {
    const choices = question.noneOption ? [...question.opts, question.noneOption] : question.opts;
    if (answer.v !== undefined
      && (!Array.isArray(answer.v) || answer.v.some((choice) => !choices.includes(choice)))) {
      throw new TypeError(`${question.id} has an unsupported selection.`);
    }
    if (question.noneOption && answer.v?.includes(question.noneOption) && answer.v.length !== 1) {
      throw new TypeError(`${question.id}: choose no implemented controls or individual controls, not both.`);
    }
  } else {
    assertText(answer.v, `${question.id} answer`);
    if (question.opts && answer.v && !question.opts.includes(answer.v)) {
      throw new TypeError(`${question.id} has an unsupported selection.`);
    }
  }
  for (const key of ["note", "by", "at", "owner", "state", "evidenceStatus", "evidenceRef", "verifiedAt", "nextAction", "applicabilityReason"]) {
    assertText(answer[key], `${question.id} ${key}`);
  }
  if (answer.at && Number.isNaN(Date.parse(answer.at))) throw new TypeError(`${question.id} has an invalid timestamp.`);
  for (const key of ["flag", "na"]) {
    if (answer[key] !== undefined && typeof answer[key] !== "boolean") throw new TypeError(`${question.id} ${key} must be true or false.`);
  }
  return answer;
}

export function updateAnswer(question, previous, patch, author) {
  const candidate = normalizeAnswer(question, { ...previous, ...patch });
  const payload = (answer) => JSON.stringify(Object.fromEntries(
    Object.entries(answer ?? {}).filter(([key]) => key !== "at" && key !== "by").sort(([left], [right]) => left.localeCompare(right)),
  ));
  if (previous && payload(previous) === payload(candidate)) return previous;
  return { ...candidate, by: author, at: now() };
}

export function questionMap(definition) {
  return new Map(definition.sections.flatMap((section) => section.qs.map((question) => [question.id, question])));
}

export function loadState(storage, definition) {
  const raw = storage.getItem(stateKey(definition));
  if (raw === null) return emptyState(definition);
  const value = parseStored(raw, `${definition.title} responses`);
  if (!isObject(value) || value.schema !== 2 || value.instrumentId !== definition.id
    || value.familyId !== definition.familyId || !isObject(value.answers)
    || !Array.isArray(value.shares) || typeof value.runId !== "string"
    || (value.storageVersion !== undefined
      && (!Number.isSafeInteger(value.storageVersion) || value.storageVersion < 1))) {
    throw new TypeError("Saved responses do not match this assessment.");
  }
  const map = questionMap(definition);
  for (const [id, answer] of Object.entries(value.answers)) {
    if (!map.has(id)) throw new TypeError(`Saved responses contain an unsupported question: ${id}`);
    normalizeAnswer(map.get(id), answer);
  }
  return { ...value, storageVersion: value.storageVersion ?? 1 };
}

export class StateConflictError extends Error {
  constructor() {
    super("This assessment changed in another tab. Your local changes have not overwritten the saved responses. Download full progress, then reload and import that file to recover your unsaved answers.");
    this.name = "StateConflictError";
  }
}

export function saveState(storage, definition, state, expected = state) {
  if (state.instrumentId !== definition.id || state.schema !== 2) throw new TypeError("Cannot save responses under another assessment.");
  const current = storage.getItem(stateKey(definition)) === null ? null : loadState(storage, definition);
  if (current ? current.storageVersion !== expected.storageVersion || current.runId !== expected.runId
    : expected.storageVersion !== 0) {
    throw new StateConflictError();
  }
  const next = { ...state, storageVersion: (current?.storageVersion ?? 0) + 1, updatedAt: now() };
  storage.setItem(stateKey(definition), JSON.stringify(next));
  return next;
}

export function renamedRevisionSource(storage, definition) {
  if (storage.getItem(stateKey(definition)) !== null) return null;
  const sources = (definition.revisionAliases ?? []).map((revision) => ({
    ...definition, revision, id: `${definition.familyId}.${revision}`,
  })).filter((source) => storage.getItem(stateKey(source)) !== null);
  if (sources.length > 1) {
    throw new TypeError("Multiple earlier version records were found. Keep a browser backup and review them before migrating.");
  }
  return sources[0] ?? null;
}

export function migrateRenamedRevision(storage, definition) {
  const source = renamedRevisionSource(storage, definition);
  if (!source) return null;
  const previous = loadState(storage, source);
  saveState(storage, definition, {
    ...previous, instrumentId: definition.id, revision: definition.revision, storageVersion: 0,
  });
  return { revision: source.revision, migrated: Object.keys(previous.answers).length };
}

export function migrateLegacy(storage, definition) {
  if (definition.id !== LEGACY_INSTRUMENT_ID || storage.getItem(stateKey(definition)) !== null) return null;
  const raw = storage.getItem(LEGACY_KEY);
  if (raw === null) return null;
  const legacy = parseStored(raw, "Earlier identity assessment responses");
  if (!isObject(legacy) || !isObject(legacy.answers)) throw new TypeError("Earlier identity responses have an invalid format.");
  const state = emptyState(definition);
  const map = questionMap(definition);
  const skipped = [];
  for (const [id, answer] of Object.entries(legacy.answers)) {
    if (!map.has(id)) { skipped.push(id); continue; }
    state.answers[id] = normalizeAnswer(map.get(id), answer);
  }
  state.runId = typeof legacy.id === "string" ? legacy.id : state.runId;
  state.createdAt = legacy.created ?? state.createdAt;
  state.lastShareAt = legacy.lastShareAt ?? null;
  state.shares = Array.isArray(legacy.shares) ? legacy.shares : [];
  if (!loadProfile(storage) && profileIssues(legacy.me).length === 0) saveProfile(storage, legacy.me);
  saveState(storage, definition, state);
  return { migrated: Object.keys(state.answers).length, skipped };
}

export function visibleQuestions(definition, state) {
  return definition.sections.flatMap((section) => section.qs.filter((question) => {
    if (!question.showIf) return true;
    const dependency = state.answers[question.showIf.q]?.v;
    if (dependency === undefined || dependency === "") return false;
    return question.showIf.in ? question.showIf.in.includes(dependency) : !question.showIf.not.includes(dependency);
  }).map((question) => ({ section, question })));
}

function fieldIssues(field, value, label) {
  if (field.type === "rows") {
    const rows = (value ?? []).filter((row) => Object.values(row).some((cell) => cell?.trim()));
    if (!rows.length) return field.required === false ? [] : [`Add a record for ${label}.`];
    return rows.flatMap((row, index) => field.columns.flatMap((column) =>
      fieldIssues(column, row[column.id], `${label}, record ${index + 1}: ${column.label}`)));
  }
  return field.required !== false && !(value ?? "").trim() ? [`Complete ${label}.`] : [];
}

function validDate(value) {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/u.test(value)
    && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value;
}

export function answerIssues(question, answer = {}) {
  if (question.type !== "record") {
    if (answer.na && answer.applicabilityReason?.trim()) return [];
    if (question.type === "multi") return answer.v?.length ? [] : ["Choose an answer."];
    return typeof answer.v === "string" && answer.v.trim() ? [] : ["Enter or choose an answer."];
  }
  const issues = [];
  if (!answer.state) issues.push("Choose the current state.");
  if (!answer.owner?.trim()) issues.push("Identify the accountable role or team.");
  if (answer.state === "not-applicable") {
    if (!answer.applicabilityReason?.trim()) issues.push("Explain why this is out of scope.");
    return issues;
  }
  if (answer.state === "none" && !answer.applicabilityReason?.trim()) {
    issues.push("Explain how absence was established for this scope.");
  }
  if (!answer.evidenceStatus) issues.push("Record the evidence status.");
  if (["referenced", "reviewed", "validated"].includes(answer.evidenceStatus) && !answer.evidenceRef?.trim()) {
    issues.push("Add a sanitized evidence reference.");
  }
  if (answer.evidenceStatus === "validated" && !validDate(answer.verifiedAt)) issues.push("Record a valid validation date.");
  if (answer.state === "validated" && answer.evidenceStatus !== "validated") {
    issues.push("A validated capability needs validated evidence.");
  }
  if (["unknown", "partial", "not-in-place", "planned", "in-progress"].includes(answer.state)
    && !answer.nextAction?.trim()) issues.push("Record the next action or discovery task.");
  if (["recorded", "in-place", "validated"].includes(answer.state)) {
    issues.push(...question.fields.flatMap((field) => fieldIssues(field, answer.v?.[field.id], field.label)));
  }
  return issues;
}

export function needsFollowUp(question, answer = {}) {
  return answer.flag === true || Boolean(answer.nextAction?.trim())
    || ["unknown", "partial", "not-in-place", "planned", "in-progress"].includes(answer.state)
    || (typeof answer.v === "string" && /don't know|not sure/iu.test(answer.v))
    || (Array.isArray(answer.v) && answer.v.some((value) => typeof value === "string" && /don't know|not sure/iu.test(value)));
}

export function progress(definition, state) {
  const visible = visibleQuestions(definition, state);
  return {
    total: visible.length,
    answered: visible.filter(({ question }) => !answerIssues(question, state.answers[question.id]).length).length,
    followUps: visible.filter(({ question }) => needsFollowUp(question, state.answers[question.id])).length,
  };
}

export function maturityLevel(definition, state) {
  const levels = definition.sections.find((section) => section.id === "mm")?.qs
    .filter((question) => /^mm\.L\d$/u.test(question.id)) ?? [];
  if (!levels.some((question) => state.answers[question.id]?.v?.length)) return null;
  let level = 0;
  for (const [index, question] of levels.entries()) {
    const selected = new Set(state.answers[question.id]?.v ?? []);
    const implemented = question.opts.filter((choice) => selected.has(choice)).length;
    if (level === index && implemented / question.opts.length >= 0.8) level++;
  }
  return level;
}

export function makeExport(definition, state, profile, context, mode = "full") {
  const answers = Object.fromEntries(Object.entries(state.answers).filter(([, answer]) =>
    mode !== "update" || !state.lastShareAt || timestampValue(answer.at) > timestampValue(state.lastShareAt)));
  return {
    schema: 2,
    instrumentId: definition.id,
    familyId: definition.familyId,
    revision: definition.revision,
    runId: state.runId,
    kind: mode,
    exportedAt: now(),
    profile,
    context,
    answers,
  };
}

export function mergeImport(definition, state, pack, profile) {
  if (!isObject(pack) || !isObject(pack.answers)) throw new TypeError("This file has no assessment answers.");
  if (pack.schema === 1) {
    if (!definition.legacy) throw new TypeError("Earlier identity exports can only be imported into Identity & access.");
  } else if (pack.schema !== 2 || pack.familyId !== definition.familyId
    || pack.instrumentId !== `${definition.familyId}.${pack.revision}`
    || (pack.revision !== definition.revision && !definition.revisionAliases?.includes(pack.revision))) {
    throw new TypeError("This file belongs to a different assessment or revision.");
  }
  const sourceProfile = pack.profile ?? pack.exportedBy;
  if (sourceProfile !== undefined && !isObject(sourceProfile)) throw new TypeError("The file has invalid respondent details.");
  for (const key of ["name", "email", "org", "unit"]) assertText(sourceProfile?.[key], `Respondent ${key}`);
  if (sourceProfile?.org && profile?.org && sourceProfile.org.trim().toLowerCase() !== profile.org.trim().toLowerCase()) {
    throw new TypeError("This file is for a different organization. Review your shared details before importing it.");
  }
  const map = questionMap(definition);
  const result = { ...state, answers: { ...state.answers } };
  const skipped = [];
  let merged = 0;
  let kept = 0;
  for (const [id, raw] of Object.entries(pack.answers)) {
    if (!safeName(id)) throw new TypeError("The file contains an invalid question identifier.");
    if (!map.has(id)) { skipped.push(id); continue; }
    const answer = normalizeAnswer(map.get(id), raw);
    if (!answer.at) throw new TypeError(`${id} is missing its answer timestamp.`);
    const existing = result.answers[id];
    if (!existing || timestampValue(answer.at) > timestampValue(existing.at)) { result.answers[id] = answer; merged++; }
    else kept++;
  }
  const recognizedEmpty = Object.keys(pack.answers).length === 0
    && (pack.schema === 2 || (typeof pack.app === "string" && /identity.*assessment/iu.test(pack.app)));
  if (!merged && !kept && !recognizedEmpty) throw new TypeError("This file contains no recognized answers for this assessment.");
  return { state: result, merged, kept, skipped };
}

export function csvExport(definition, state) {
  const headers = ["Section", "Question ID", "Question", "Record", "Field", "Value", "State", "Owner",
    "Evidence status", "Evidence reference", "Validated on", "Next action", "Applicability reason",
    "Note", "Flagged", "Answered by", "Answered at", "Requirements"];
  const rows = [headers];
  for (const section of definition.sections) {
    for (const question of section.qs) {
      const answer = state.answers[question.id];
      if (!answer) continue;
      const append = (row, field, value) => rows.push([
        section.title, question.id, question.text, row, field, value, answer.state, answer.owner,
        answer.evidenceStatus, answer.evidenceRef, answer.verifiedAt, answer.nextAction, answer.applicabilityReason,
        answer.note, answer.flag ? "Yes" : "", answer.by, answer.at, (question.requirementIds ?? []).join("; "),
      ]);
      if (question.type === "record") {
        for (const field of question.fields) {
          const value = answer.v?.[field.id];
          if (field.type === "rows") {
            if (!value?.length) append("", field.label, "");
            else value.forEach((record, index) => field.columns.forEach((column) =>
              append(index + 1, `${field.label}: ${column.label}`, record[column.id])));
          } else append("", field.label, value);
        }
      } else append("", "Answer", Array.isArray(answer.v) ? answer.v.join("; ") : answer.v);
    }
  }
  return "\ufeff" + rows.map((row) => row.map((value) => {
    let text = String(value ?? "");
    if (/^[=+\-@\t\r]/u.test(text)) text = "'" + text;
    return `"${text.replaceAll('"', '""')}"`;
  }).join(",")).join("\r\n");
}
