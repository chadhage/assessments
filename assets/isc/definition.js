import { findAssessment } from "./registry.js";

export const capabilityStates = [
  ["not-in-place", "Not in place"],
  ["planned", "Planned"],
  ["in-progress", "In progress"],
  ["in-place", "In place"],
  ["validated", "Validated"],
  ["unknown", "Unknown"],
  ["not-applicable", "Not applicable"],
];

export const contextStates = [
  ["recorded", "Recorded"],
  ["partial", "Partly known"],
  ["none", "None in this scope"],
  ["planned", "Planned"],
  ["unknown", "Unknown"],
  ["not-applicable", "Not applicable"],
];

export const evidenceStates = [
  ["not-provided", "Not provided"],
  ["asserted", "Respondent statement"],
  ["referenced", "Evidence referenced"],
  ["reviewed", "Evidence reviewed"],
  ["validated", "Outcome validated"],
];

export function textField(id, label, options = {}) {
  return { id, label, type: "text", required: true, ...options };
}

export function selectField(id, label, options, settings = {}) {
  return { id, label, type: "select", options, required: true, ...settings };
}

export function rowsField(id, label, columns, options = {}) {
  return { id, label, type: "rows", columns, required: true, ...options };
}

export function recordQuestion({ id, requirementIds, text, fields, kind = "capability", ...options }) {
  return { id, type: "record", requirementIds, text, fields, kind, ...options };
}

const unsafeNames = new Set(["__proto__", "prototype", "constructor"]);
export function safeName(value) {
  return typeof value === "string" && /^[A-Za-z0-9][A-Za-z0-9._-]*$/u.test(value) && !unsafeNames.has(value);
}

function requireText(value, label) {
  if (typeof value !== "string" || !value.trim()) throw new TypeError(`${label} must be a non-empty string.`);
}

function validateFields(fields, label, nested = false) {
  if (!Array.isArray(fields) || !fields.length) throw new TypeError(`${label} needs fields.`);
  const ids = new Set();
  for (const field of fields) {
    if (!safeName(field.id) || ids.has(field.id)) throw new TypeError(`${label} has an invalid or repeated field ID.`);
    ids.add(field.id);
    requireText(field.label, `${label}.${field.id} label`);
    if (!["text", "select", "rows"].includes(field.type) || (nested && field.type === "rows")) {
      throw new TypeError(`${label}.${field.id} has an unsupported field type.`);
    }
    if (field.type === "rows") validateFields(field.columns, `${label}.${field.id}`, true);
    if (field.type === "select"
      && (!Array.isArray(field.options) || !field.options.length
        || field.options.some((option) => typeof option !== "string" || !option.trim()))) {
      throw new TypeError(`${label}.${field.id} needs select choices.`);
    }
  }
}

export function validateDefinition(definition) {
  const entry = findAssessment(definition.id);
  if (!entry || entry.familyId !== definition.familyId || entry.revision !== definition.revision) {
    throw new TypeError("The assessment definition does not match the suite registry.");
  }
  requireText(definition.title, "Assessment title");
  if (!Array.isArray(definition.sections) || !definition.sections.length) {
    throw new TypeError("An assessment needs sections.");
  }
  const questions = new Map();
  const sections = new Set();
  for (const section of definition.sections) {
    if (!safeName(section.id) || sections.has(section.id)) throw new TypeError("Section IDs must be unique.");
    sections.add(section.id);
    requireText(section.title, "Section title");
    if (!Array.isArray(section.qs) || !section.qs.length) throw new TypeError(`${section.id} has no questions.`);
    for (const question of section.qs) {
      if (!safeName(question.id) || questions.has(question.id)) throw new TypeError("Question IDs must be unique.");
      questions.set(question.id, question);
      requireText(question.text, `${question.id} text`);
      if (!["short", "text", "single", "multi", "scale", "record"].includes(question.type)) {
        throw new TypeError(`${question.id} has an unsupported question type.`);
      }
      if (["single", "multi", "scale"].includes(question.type)
        && (!Array.isArray(question.opts) || !question.opts.length
          || question.opts.some((choice) => typeof choice !== "string"))) {
        throw new TypeError(`${question.id} needs choices.`);
      }
      if (question.noneOption !== undefined
        && (question.type !== "multi" || typeof question.noneOption !== "string"
          || !question.noneOption.trim() || question.opts.includes(question.noneOption))) {
        throw new TypeError(`${question.id} needs a separate none-implemented choice.`);
      }
      if (question.type === "record") {
        if (!["context", "capability"].includes(question.kind)) throw new TypeError(`${question.id} needs a question kind.`);
        if (!Array.isArray(question.requirementIds) || !question.requirementIds.length
          || question.requirementIds.some((id) => !/^[A-Z]+-\d{2}$/u.test(id))) {
          throw new TypeError(`${question.id} needs requirement IDs.`);
        }
        validateFields(question.fields, question.id);
      }
    }
  }
  for (const question of questions.values()) {
    if (question.showIf && (!questions.has(question.showIf.q)
      || !Array.isArray(question.showIf.in ?? question.showIf.not))) {
      throw new TypeError(`${question.id} has an invalid visibility condition.`);
    }
  }
  return definition;
}

export function defineAssessment(subtopic, sections, options = {}) {
  const entry = findAssessment(subtopic);
  if (!entry) throw new TypeError(`Unknown assessment: ${subtopic}`);
  return validateDefinition({ ...entry, definitionSchema: 1, sections, ...options });
}
