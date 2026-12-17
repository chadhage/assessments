import { activeAssessments, LEGACY_INSTRUMENT_ID, findAssessment, assessmentUrl, definitionUrl, suiteUrl } from "./registry.js";
import { capabilityStates, contextStates, evidenceStates, validateDefinition } from "./definition.js";
import { createAssessmentNavigation } from "./navigation.js";
import {
  PROFILE_KEY, CONTEXT_KEY, LEGACY_KEY, CONTEXT_FIELDS, now, loadProfile, saveProfile,
  profileIssues, loadContext, saveContext, loadState, saveState, emptyState, stateKey,
  migrateLegacy, renamedRevisionSource, migrateRenamedRevision, visibleQuestions, answerIssues, needsFollowUp, progress,
  updateAnswer, makeExport, mergeImport, csvExport, maturityLevel,
} from "./common.js";

const root = new URL("../../", import.meta.url);
const home = suiteUrl(root);
const main = document.getElementById("isc-main");
const notice = document.getElementById("isc-notice");
const entry = findAssessment(document.body.dataset.instrument);
const query = new URLSearchParams(location.search);
let returnEntry = findAssessment(query.get("assessment"));
let profile;
let context;
let definition;
let identityDefinition;
let state;
let navigation;
let storage;
let activeSave = null;
let unsavedChanges = false;
let pendingSaves = 0;
const loaded = new Map();

function el(tag, attributes = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attributes)) {
    if (value === undefined || value === null || value === false) continue;
    if (key === "text") node.textContent = value;
    else if (key === "class") node.className = value;
    else if (key.startsWith("on")) node.addEventListener(key.slice(2), value);
    else if (key === "checked" || key === "disabled" || key === "hidden") node[key] = value;
    else node.setAttribute(key, value);
  }
  for (const child of children.flat(Infinity)) {
    if (child !== null && child !== undefined && child !== false) node.append(child.nodeType ? child : document.createTextNode(String(child)));
  }
  return node;
}

function button(text, onclick, style = "button") {
  return el("button", { type: "button", class: style, onclick }, text);
}

function openDialog(dialog) {
  dialog.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      dialog.close();
    }
  });
  dialog.addEventListener("close", () => dialog.remove());
  document.body.append(dialog);
  dialog.showModal();
}

function showNotice(message, error = false) {
  notice.textContent = message;
  notice.hidden = false;
  notice.classList.toggle("error-notice", error);
  notice.setAttribute("role", error ? "alert" : "status");
}

function reportError(error) {
  console.error("ISC assessment error.", error);
  showNotice(error.message, true);
}

function setView(...nodes) {
  activeSave = null;
  main.replaceChildren(...nodes.flat());
  window.scrollTo({ top: 0 });
  main.focus({ preventScroll: true });
}

function heading(title, description, eyebrow = "Microsoft technology reviews") {
  return el("div", { class: "page-heading" },
    el("p", { class: "eyebrow", text: eyebrow }),
    el("h1", { text: title }),
    description ? el("p", { class: "lede", text: description }) : null);
}

function hubLink(parameters = {}) {
  const url = new URL(home);
  for (const [key, value] of Object.entries(parameters)) if (value) url.searchParams.set(key, value);
  return url.href;
}

function destination(item) {
  const url = assessmentUrl(item, root);
  if (query.get("question") && item.id === returnEntry?.id) url.hash = query.get("question");
  return url.href;
}

function updateHeader() {
  document.getElementById("isc-home").href = home.href;
  const box = document.getElementById("isc-profile");
  box.replaceChildren();
  if (profile) {
    box.append(el("span", { text: `${profile.name} / ${profile.org}` }),
      el("a", { href: hubLink({ edit: "profile", assessment: entry?.id }), text: "Edit details" }));
  }
  document.getElementById("isc-sections").hidden = !entry;
  document.getElementById("isc-review").hidden = !entry;
}

async function getDefinition(item) {
  if (!loaded.has(item.id)) {
    loaded.set(item.id, import(definitionUrl(item, root).href).then((module) => validateDefinition(module.default)));
  }
  return loaded.get(item.id);
}

function withResponseLock(item, action) {
  if (!navigator.locks?.request) {
    throw new Error("Safe saving requires a browser with Web Locks support over HTTPS or the local HTTP preview.");
  }
  // Serialize the version check and write; localStorage has no compare-and-swap.
  return navigator.locks.request(stateKey(item), action);
}

async function migrateVersionResponses(target) {
  if (!renamedRevisionSource(storage, target)) return;
  const result = await withResponseLock(target, () => migrateRenamedRevision(storage, target));
  if (result) {
    showNotice(`${target.title}: earlier ${result.revision} progress copied to ${target.revision}. The original browser record was retained.`);
  }
}

async function saveResponses(reset = false) {
  const localState = state;
  pendingSaves++;
  unsavedChanges = true;
  document.getElementById("isc-save-state").textContent = "Saving...";
  let saved = false;
  try {
    await withResponseLock(definition, () => {
      const next = saveState(storage, definition, reset ? emptyState(definition) : localState, localState);
      Object.assign(localState, next);
    });
    saved = true;
    return true;
  } catch (error) {
    console.error("Responses could not be saved.", error);
    document.getElementById("isc-save-state").textContent = "Not saved";
    showNotice(`${error.message} Keep this page open and download a full progress file before leaving.`, true);
    return false;
  } finally {
    pendingSaves--;
    if (saved && !pendingSaves) {
      unsavedChanges = false;
      document.getElementById("isc-save-state").textContent = "Saved in this browser";
    }
  }
}

function putAnswer(question, patch) {
  const currentProfile = loadProfile(storage);
  if (!currentProfile) throw new Error("Your shared profile is missing. Return to the assessment home to enter your details.");
  profile = currentProfile;
  const answer = updateAnswer(question, state.answers[question.id], patch, profile.name);
  if (answer === state.answers[question.id]) {
    if (unsavedChanges) saveResponses();
    return;
  }
  state.answers[question.id] = answer;
  saveResponses();
  updateProgress();
}

function updateProgress() {
  if (!definition || !state) return;
  const result = progress(definition, state);
  document.getElementById("isc-progress").textContent = `${result.answered} of ${result.total} responses recorded`;
}

function go(hash) {
  activeSave?.();
  if (location.hash.slice(1) === hash) renderRoute();
  else location.hash = hash;
}

function goBack() {
  activeSave?.();
  navigation.back();
}

function continueFromHub() {
  if (!profile) return renderProfile();
  if (returnEntry && !query.has("context")) location.assign(destination(returnEntry));
  else renderHub();
}

function finishProfileEditing() {
  query.delete("edit");
  const cleanUrl = new URL(location.href);
  cleanUrl.search = query.toString();
  history.replaceState(null, "", cleanUrl);
  continueFromHub();
}

function renderIntro() {
  const points = [
    ["Choose a review", "Work on the areas that matter now. Each assessment saves its own responses."],
    ["Enter your details once", "Your name, email, and organization are reused across this Microsoft collection in this browser."],
    ["Move freely", "Open Sections within a review to go straight to a topic. Stop and return whenever you need."],
    ["Keep evidence elsewhere", "Use sanitized references. Do not enter credentials, confidential case material, or sensitive employee records."],
  ];
  setView(heading("Before you start", "A few things to know before opening a review."),
    el("ol", { class: "instruction-list" }, points.map(([title, copy], index) =>
      el("li", {}, el("span", { class: "step", "aria-hidden": "true", text: String(index + 1).padStart(2, "0") }),
        el("div", {}, el("h2", { text: title }), el("p", { text: copy }))))),
    el("div", { class: "actions" },
      button("Continue", () => {
        try {
          context = saveContext(storage, { ...context, introSeen: true });
          continueFromHub();
        } catch (error) { reportError(error); }
      }, "button primary"),
      button("Import a progress file", importFile, "text-button")),
    el("p", { class: "fine", text: "Your contact details and responses stay in browser storage until you clear them. Downloads and sharing are your choice. Use the same browser and site address to resume." }));
}

function renderProfile() {
  const fields = [
    ["name", "Full name", "text", "name"],
    ["email", "Work email", "email", "email"],
    ["org", "Organization", "text", "organization"],
    ["unit", "Business unit (optional)", "text", "organization-title"],
  ];
  const inputs = new Map();
  const errors = el("p", { class: "form-error", role: "alert", hidden: true });
  const form = el("form", { class: "panel profile-form", novalidate: true });
  for (const [key, label, type, autocomplete] of fields) {
    const input = el("input", { id: `profile-${key}`, name: key, type, autocomplete, value: profile?.[key] ?? "" });
    inputs.set(key, input);
    form.append(el("label", { class: "field", for: input.id }, el("span", { text: label }), input));
  }
  form.append(errors, el("div", { class: "actions" },
    el("button", { type: "submit", class: "button primary", text: "Save and continue" }),
    button(profile ? "Cancel" : "Back", () => profile ? finishProfileEditing() : renderIntro(), "text-button")));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const value = Object.fromEntries([...inputs].map(([key, input]) => [key, input.value.trim()]));
    const issues = profileIssues(value);
    for (const [key, input] of inputs) input.setAttribute("aria-invalid", String(key !== "unit" && (!value[key] || (key === "email" && !input.validity.valid))));
    if (issues.length) {
      errors.textContent = issues.join(" ");
      errors.hidden = false;
      [...inputs.values()].find((input) => input.getAttribute("aria-invalid") === "true")?.focus();
      return;
    }
    if (profile?.org && value.org !== profile.org
      && !confirm("Update the organization shown across this collection? Existing responses will remain saved. Only make this change if those responses belong to the updated organization.")) return;
    try {
      profile = saveProfile(storage, value);
      updateHeader();
      finishProfileEditing();
    } catch (error) {
      console.error("The shared profile could not be saved.", error);
      errors.textContent = "Your details could not be saved. Browser storage must be available to reuse them across assessments.";
      errors.hidden = false;
    }
  });
  setView(heading(profile ? "Your shared details" : "About you", "Enter these once. Every assessment in this collection will reuse them."),
    form, el("p", { class: "fine", text: "This is browser-local context, not an account or a sign-in. These details are included when you choose to export responses." }));
}

function contextEditor() {
  const inputs = new Map();
  const form = el("form", { class: "context-form" });
  for (const [id, label] of CONTEXT_FIELDS) {
    const input = el("textarea", { id: `context-${id}`, rows: 2 });
    input.value = context.facts[id] ?? "";
    inputs.set(id, input);
    form.append(el("label", { class: "field", for: input.id }, el("span", { text: label }), input));
  }
  form.append(el("button", { class: "button", type: "submit", text: "Save environment notes" }));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    try {
      context = saveContext(storage, { ...context, facts: Object.fromEntries([...inputs].map(([id, input]) => [id, input.value])) });
      showNotice("Environment notes saved. They are available in every assessment.");
    } catch (error) { reportError(error); }
  });
  return el("details", { class: "panel context-panel", open: query.has("context") ? "" : null },
    el("summary", { text: "Shared environment notes (optional)" }),
    el("p", { class: "muted", text: "Record common facts once. Topic-specific findings stay with their assessment." }), form);
}

async function renderHub() {
  try {
    const definitions = await Promise.all(activeAssessments.map(getDefinition));
    await Promise.all(definitions.map(migrateVersionResponses));
    const cards = definitions.map((item) => {
      const saved = loadState(storage, item);
      const counts = progress(item, saved);
      return el("article", { class: "assessment-card" },
        el("p", { class: "eyebrow", text: "Microsoft" }),
        el("h2", {}, el("a", { href: assessmentUrl(item, root).href, text: item.title })),
        el("p", { class: "muted", text: item.description }),
        el("p", { class: "card-progress", text: `${counts.answered} / ${counts.total} responses${counts.followUps ? ` / ${counts.followUps} follow-up${counts.followUps === 1 ? "" : "s"}` : ""}` }),
        el("span", { class: "revision", text: item.revision }));
    });
    setView(heading("Choose an assessment", "Open a focused review. Your shared details are already available."),
      el("div", { class: "actions compact" },
        button("Instructions", renderIntro, "text-button"),
        button("Edit shared details", renderProfile, "text-button"),
        button("Import progress", importFile, "text-button")),
      el("div", { class: "assessment-grid" }, cards), contextEditor(),
      el("p", { class: "fine", text: "Response completion, capability state, and evidence confidence are separate. A completed review is not a security certification." }));
  } catch (error) { fatal(error); }
}

function contextSummary() {
  const facts = CONTEXT_FIELDS.filter(([key]) => context.facts[key]);
  return el("details", { class: "context-summary" },
    el("summary", { text: "Shared environment context" }),
    facts.length ? el("dl", {}, facts.map(([key, label]) => [
      el("dt", { text: label }), el("dd", { text: context.facts[key] }),
    ])) : el("p", { text: "No shared environment notes have been recorded." }),
    el("a", { href: hubLink({ context: "1", assessment: entry.id }), text: "Edit shared notes" }));
}

function renderOverview() {
  const result = progress(definition, state);
  setView(heading(definition.title, definition.description),
    el("p", { class: "muted", text: `${result.answered} of ${result.total} responses recorded. Follow-ups: ${result.followUps}.` }),
    el("div", { class: "actions" },
      button(result.answered ? "Continue" : "Start review", () => {
        const next = visibleQuestions(definition, state).find(({ question }) => answerIssues(question, state.answers[question.id]).length);
        go(next?.question.id ?? "review");
      }, "button primary"),
      button("Review responses", () => go("review")),
      button("Import progress", importFile, "text-button")),
    contextSummary(),
    el("div", { class: "section-grid" }, definition.sections.map((section) => {
      const items = visibleQuestions(definition, state).filter((item) => item.section.id === section.id);
      const answered = items.filter(({ question }) => !answerIssues(question, state.answers[question.id]).length).length;
      return el("article", { class: "panel" }, el("h2", {}, el("a", {
        href: `#${items[0]?.question.id ?? "review"}`, text: section.title,
      })), section.who ? el("p", { class: "fine", text: section.who }) : null,
      el("p", { class: "muted", text: `${answered} / ${items.length} responses` }));
    })));
}

function renderSections() {
  activeSave?.();
  const dialog = el("dialog", { class: "sections-dialog", "aria-label": "Sections" },
    el("div", { class: "dialog-heading" }, el("h2", { text: "Sections" }),
      button("Close", () => dialog.close(), "text-button")));
  for (const section of definition.sections) {
    const items = visibleQuestions(definition, state).filter((item) => item.section.id === section.id);
    const done = items.filter(({ question }) => !answerIssues(question, state.answers[question.id]).length).length;
    dialog.append(button(`${section.title} (${done}/${items.length})`, () => {
      dialog.close();
      const next = items.find(({ question }) => answerIssues(question, state.answers[question.id]).length) ?? items[0];
      go(next?.question.id ?? "review");
    }, "section-link"));
  }
  dialog.append(button("Review responses", () => { dialog.close(); go("review"); }, "section-link"));
  openDialog(dialog);
}

let fieldSequence = 0;
function fieldWidget(field, value, onChange) {
  if (field.type === "rows") {
    const rows = [];
    const container = el("div", { class: "record-rows" });
    const addRow = (existing = {}, focus = false) => {
      const widgets = field.columns.map((column) => [column, fieldWidget(column, existing[column.id], onChange)]);
      const record = { widgets };
      const node = el("fieldset", { class: "inventory-record" },
        el("legend", { text: "Record" }), widgets.map(([, widget]) => widget.node),
        button("Remove record", () => {
          rows.splice(rows.indexOf(record), 1);
          node.remove();
          onChange();
        }, "text-button"));
      record.node = node;
      rows.push(record);
      container.append(node);
      if (focus) node.querySelector("input,textarea,select")?.focus();
    };
    for (const row of value?.length ? value : [{}]) addRow(row);
    return {
      node: el("div", { class: "field inventory-field", role: "group", "aria-label": field.label },
        el("h3", { text: field.label }), field.hint ? el("p", { class: "fine", text: field.hint }) : null,
        container, button("Add record", () => { addRow({}, true); onChange(); }, "button small")),
      read: () => rows.map(({ widgets }) => Object.fromEntries(widgets.map(([column, widget]) => [column.id, widget.read()])))
        .filter((row) => Object.values(row).some((cell) => cell.trim())),
    };
  }
  const id = `answer-field-${++fieldSequence}`;
  let input;
  if (field.type === "select") {
    input = el("select", { id }, el("option", { value: "", text: "Choose..." }),
      field.options.map((choice) => el("option", { value: choice, text: choice })));
    input.value = value ?? "";
  } else {
    input = el(field.multiline ? "textarea" : "input", { id, type: field.multiline ? null : "text",
      rows: field.multiline ? 3 : null, placeholder: field.placeholder, autocomplete: "off" });
    input.value = value ?? "";
  }
  input.addEventListener("input", onChange);
  input.addEventListener("change", onChange);
  return {
    node: el("label", { class: "field", for: id },
      el("span", { text: `${field.label}${field.required === false ? " (optional)" : ""}` }), input,
      field.hint ? el("small", { text: field.hint }) : null),
    read: () => input.value.trim(),
  };
}

function stateSelect(id, label, choices, value) {
  const input = el("select", { id }, el("option", { value: "", text: "Choose..." }),
    choices.map(([key, title]) => el("option", { value: key, text: title })));
  input.value = value ?? "";
  return { input, node: el("label", { class: "field", for: id }, el("span", { text: label }), input) };
}

function renderQuestion(id) {
  const items = visibleQuestions(definition, state);
  const index = items.findIndex(({ question }) => question.id === id);
  if (index < 0) {
    showNotice("That question is not currently in scope. Use Sections to choose another area.", true);
    return renderOverview();
  }
  const { question, section } = items[index];
  const previous = state.answers[id] ?? {};
  const errors = el("div", { class: "form-error", role: "alert", hidden: true });
  const form = el("form", { class: "question-form", novalidate: true });
  let readValue;
  let capture;
  if (question.type === "record") {
    const controls = stateSelect("capability-state", question.kind === "context" ? "Information status" : "Current capability state",
      question.kind === "context" ? contextStates : capabilityStates, previous.state);
    const owner = el("input", { id: "answer-owner", type: "text", value: previous.owner ?? "", placeholder: "Role or team", autocomplete: "off" });
    const evidence = stateSelect("evidence-status", "Evidence confidence", evidenceStates, previous.evidenceStatus ?? "not-provided");
    const reference = el("input", { id: "evidence-ref", type: "text", value: previous.evidenceRef ?? "", placeholder: "Sanitized reference or document ID", autocomplete: "off" });
    const date = el("input", { id: "evidence-date", type: "date", value: previous.verifiedAt ?? "" });
    const action = el("textarea", { id: "next-action", rows: 2 });
    action.value = previous.nextAction ?? "";
    const reason = el("textarea", { id: "applicability-reason", rows: 2 });
    reason.value = previous.applicabilityReason ?? "";
    const reasonLabel = el("span", { text: previous.state === "none"
      ? "How was absence established for this scope?" : "Why is this outside the assessment scope?" });
    const specific = el("div", { class: "specific-fields" });
    let widgets = [];
    const changed = () => {
      specific.hidden = ["unknown", "not-applicable", "none"].includes(controls.input.value);
      reason.parentElement.hidden = !["not-applicable", "none"].includes(controls.input.value);
      reasonLabel.textContent = controls.input.value === "none"
        ? "How was absence established for this scope?" : "Why is this outside the assessment scope?";
      errors.hidden = true;
      capture();
    };
    widgets = question.fields.map((field) => [field, fieldWidget(field, previous.v?.[field.id], changed)]);
    specific.append(...widgets.map(([, widget]) => widget.node));
    capture = () => {
      try {
        putAnswer(question, {
          v: Object.fromEntries(widgets.map(([field, widget]) => [field.id, widget.read()])),
          state: controls.input.value, owner: owner.value.trim(), evidenceStatus: evidence.input.value,
          evidenceRef: reference.value.trim(), verifiedAt: date.value, nextAction: action.value.trim(),
          applicabilityReason: reason.value.trim(),
        });
      } catch (error) { reportError(error); }
    };
    for (const input of [controls.input, owner, evidence.input, reference, date, action, reason]) {
      input.addEventListener("input", changed);
      input.addEventListener("change", changed);
    }
    specific.hidden = ["unknown", "not-applicable", "none"].includes(previous.state);
    const reasonField = el("label", { class: "field", for: reason.id, hidden: !["not-applicable", "none"].includes(previous.state) },
      reasonLabel, reason);
    form.append(el("div", { class: "field-grid" }, controls.node,
      el("label", { class: "field", for: owner.id }, el("span", { text: "Accountable role or team" }), owner)),
    reasonField, specific,
    el("details", { class: "evidence-panel", open: previous.evidenceRef ? "" : null },
      el("summary", { text: "Evidence and next action" }),
      el("p", { class: "fine", text: question.evidenceHint ?? "Record sanitized references, not source documents, secrets, or personal case details." }),
      evidence.node,
      el("label", { class: "field", for: reference.id }, el("span", { text: "Evidence reference" }), reference),
      el("label", { class: "field", for: date.id }, el("span", { text: "Validated on (when applicable)" }), date),
      el("label", { class: "field", for: action.id }, el("span", { text: "Next action or discovery task" }), action)));
    if (question.legacyRefs?.length && !definition.legacy) {
      const old = loadState(storage, identityDefinition);
      const related = question.legacyRefs.filter((key) => old.answers[key]?.v);
      if (related.length) form.append(el("details", {}, el("summary", { text: "Earlier identity responses" }),
        related.map((key) => el("p", { class: "fine", text: `${key}: ${Array.isArray(old.answers[key].v) ? old.answers[key].v.join("; ") : old.answers[key].v}` }))));
    }
  } else if (question.opts) {
    const chosen = new Set(question.type === "multi" ? previous.v ?? [] : [previous.v]);
    const options = el("fieldset", { class: "option-list" }, el("legend", { class: "sr-only", text: question.text }));
    const choices = question.noneOption ? [...question.opts, question.noneOption] : question.opts;
    const inputs = choices.map((choice, optionIndex) => {
      const input = el("input", { type: question.type === "multi" ? "checkbox" : "radio", name: "choice",
        value: choice, checked: chosen.has(choice), id: `choice-${optionIndex}` });
      input.addEventListener("change", () => {
        if (input.checked && question.noneOption) {
          for (const other of inputs) {
            if (other !== input && (choice === question.noneOption || other.value === question.noneOption)) {
              other.checked = false;
            }
          }
        }
        errors.hidden = true;
        capture();
      });
      options.append(el("label", { class: "option", for: input.id }, input, el("span", { text: choice })));
      return input;
    });
    readValue = () => question.type === "multi" ? inputs.filter((input) => input.checked).map((input) => input.value)
      : inputs.find((input) => input.checked)?.value ?? "";
    capture = () => { try { putAnswer(question, { v: readValue() }); } catch (error) { reportError(error); } };
    form.append(options);
  } else {
    const input = el(question.type === "short" ? "input" : "textarea", {
      type: question.type === "short" ? "text" : null, rows: question.type === "short" ? null : 5,
      id: "legacy-answer", placeholder: question.ph, "aria-label": question.text,
    });
    input.value = previous.v ?? "";
    capture = () => { try { putAnswer(question, { v: input.value.trim() }); } catch (error) { reportError(error); } };
    input.addEventListener("input", () => { errors.hidden = true; capture(); });
    form.append(input);
  }
  const note = el("textarea", { id: "answer-note", rows: 3 });
  note.value = previous.note ?? "";
  note.addEventListener("input", () => { try { putAnswer(question, { note: note.value }); } catch (error) { reportError(error); } });
  form.append(el("details", { class: "help-panel" },
    el("summary", { text: "Help and notes" }),
    question.help ? el("p", { text: question.help }) : null,
    question.where ? el("p", { class: "fine", text: question.where }) : null,
    question.ref ? el("p", {}, el("a", { href: question.ref, target: "_blank", rel: "noopener noreferrer", text: "Microsoft Learn" })) : null,
    el("label", { class: "field", for: note.id }, el("span", { text: "Note (optional)" }), note)));
  const nextId = () => visibleQuestions(definition, state)[index + 1]?.question.id ?? "review";
  form.append(errors, el("div", { class: "question-actions" },
    button("Back", goBack, "text-button"),
    button(previous.flag ? "Remove follow-up flag" : "Flag for follow-up", () => {
      capture();
      const flagged = !state.answers[question.id]?.flag;
      putAnswer(question, { flag: flagged });
      go(flagged ? nextId() : question.id);
    }, "text-button"),
    button("Skip", () => { capture(); go(nextId()); }, "text-button"),
    el("button", { type: "submit", class: "button primary", text: "Continue" })));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    capture();
    const issues = answerIssues(question, state.answers[id]);
    if (issues.length) {
      errors.replaceChildren(el("p", { text: "Before continuing:" }), el("ul", {}, issues.map((issue) => el("li", { text: issue }))));
      errors.hidden = false;
      const evidencePanel = form.querySelector(".evidence-panel");
      if (evidencePanel) evidencePanel.open = true;
      errors.tabIndex = -1;
      errors.focus();
      errors.scrollIntoView({ block: "nearest" });
      return;
    }
    go(nextId());
  });
  setView(heading(question.text, question.type === "record"
    ? "Record what is known. Uncertain, planned, or missing capabilities need a next action. Validation needs evidence."
    : null, `${section.title} / ${index + 1} of ${items.length}`), form);
  activeSave = capture;
}

function answerSummary(question, answer = {}) {
  if (question.type === "record") {
    const choices = question.kind === "context" ? contextStates : capabilityStates;
    return choices.find(([key]) => key === answer.state)?.[1] ?? "Not answered";
  }
  if (Array.isArray(answer.v)) return answer.v.join("; ") || "Not answered";
  return answer.v || "Not answered";
}

function renderReview() {
  const result = progress(definition, state);
  const summary = el("div", { class: "summary-stats" },
    el("p", {}, el("strong", { text: result.answered }), ` / ${result.total} responses recorded`),
    el("p", {}, el("strong", { text: result.followUps }), result.followUps === 1 ? " follow-up" : " follow-ups"));
  const sections = definition.sections.map((section) => el("details", { class: "report-section" },
    el("summary", { text: section.title }),
    visibleQuestions(definition, state).filter((item) => item.section.id === section.id).map(({ question }) => {
      const answer = state.answers[question.id] ?? {};
      return el("article", { class: "report-item" },
        el("h3", {}, el("a", { href: `#${question.id}`, text: question.text })),
        el("p", { text: answerSummary(question, answer) }),
        el("p", { class: "fine", text: `${answerIssues(question, answer).length ? "Incomplete" : "Recorded"}${needsFollowUp(question, answer) ? " / Follow-up needed" : ""}` }),
        answer.owner ? el("p", { text: `Owner: ${answer.owner}` }) : null,
        answer.evidenceStatus ? el("p", { text: `Evidence: ${evidenceStates.find(([key]) => key === answer.evidenceStatus)?.[1] ?? answer.evidenceStatus}` }) : null,
        answer.evidenceRef ? el("p", { text: `Reference: ${answer.evidenceRef}` }) : null,
        answer.nextAction ? el("p", { text: `Next action: ${answer.nextAction}` }) : null,
        answer.applicabilityReason ? el("p", { text: `Scope decision: ${answer.applicabilityReason}` }) : null,
        question.type === "record" && answer.v ? el("dl", {}, question.fields.flatMap((field) => {
          const value = answer.v[field.id];
          return [el("dt", { text: field.label }), el("dd", { text: field.type === "rows"
            ? (value ?? []).map((row, index) => `${index + 1}. ${field.columns.map((column) => `${column.label}: ${row[column.id] || "Not recorded"}`).join("; ")}`).join("\n")
            : value || "Not recorded" })];
        })) : null,
        answer.note ? el("p", { text: `Note: ${answer.note}` }) : null);
    })));
  const identityResults = [];
  if (definition.legacy) {
    const level = maturityLevel(definition, state);
    if (level !== null) {
      identityResults.push(el("p", { class: "fine", text: `Indicative self-reported maturity: ${level ? `Level ${level}` : "below Level 1"}. This is separate from response completion and is not an evidence-validated rating.` }));
    }
  }
  setView(heading("Review and share", definition.title), summary,
    el("p", { class: "muted", text: "A recorded response is not proof of an implemented control. Review unknowns, evidence confidence, scope decisions, and next actions separately." }),
    el("div", { class: "actions" },
      button("Back", goBack, "text-button"),
      button("Download full progress", () => exportProgress("full"), "button primary"),
      button("Share an update", shareDialog),
      button("Export CSV", () => download(`${entry.subtopic}_${entry.revision}.csv`, csvExport(definition, state), "text/csv;charset=utf-8")),
      button("Import progress", importFile, "text-button")),
    identityResults, sections,
    el("details", { class: "danger-zone" }, el("summary", { text: "Reset this assessment" }),
      el("p", { text: "Shared details and other assessments will not be removed." }),
      button("Remove these responses", async () => {
        if (!confirm("Remove this assessment's responses from this browser? Download a progress file first. Other assessments and your shared details will be kept.")) return;
        if (await saveResponses(true)) go("");
      }, "button")));
}

function download(filename, text, type = "application/json") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = el("a", { href: url, download: filename });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportProgress(mode) {
  activeSave?.();
  const pack = makeExport(definition, state, profile, context, mode);
  download(`${entry.subtopic}_${entry.revision}_${mode}_${new Date().toISOString().slice(0, 10)}.json`, JSON.stringify(pack, null, 2));
  if (mode === "update") {
    state.lastShareAt = pack.exportedAt;
    state.shares.push({ at: pack.exportedAt, mode, count: Object.keys(pack.answers).length });
    saveResponses();
  }
}

function shareDialog() {
  activeSave?.();
  const result = progress(definition, state);
  const summary = `${definition.title}\nOrganization: ${profile.org}\nRespondent: ${profile.name}\nRecorded responses: ${result.answered}/${result.total}\nFollow-ups: ${result.followUps}\n\nAttach the downloaded progress file for the detailed responses.`;
  const feedback = el("p", { role: "status", class: "fine" });
  const fallback = el("textarea", { rows: 7, readonly: "", hidden: true, "aria-label": "Summary to copy" });
  fallback.value = summary;
  const dialog = el("dialog", { class: "share-dialog", "aria-label": "Share an update" }, el("h2", { text: "Share an update" }),
    el("p", { text: "Download the responses you want to share, then attach the file to your message. Nothing is sent automatically." }),
    el("div", { class: "actions" },
      button("Download changed responses", () => exportProgress("update"), "button primary"),
      button("Download everything", () => exportProgress("full")),
      button("Copy summary", async () => {
        try {
          await navigator.clipboard.writeText(summary);
          feedback.textContent = "Summary copied.";
        } catch (error) {
          console.warn("Clipboard access was unavailable.", error);
          fallback.hidden = false;
          fallback.select();
          feedback.textContent = "Copy the selected summary manually.";
        }
      }),
      el("a", { class: "text-button", href: "mailto:", text: "Open email" }),
      button("Close", () => dialog.close(), "text-button")), feedback, fallback);
  openDialog(dialog);
}

function importFile() {
  activeSave?.();
  const input = el("input", { type: "file", accept: ".json,application/json", multiple: "" });
  input.addEventListener("change", async () => {
    const messages = [];
    try {
      for (const file of input.files) {
        const pack = JSON.parse(await file.text());
        const item = pack.schema === 1 ? findAssessment("identity-access") : findAssessment(pack.instrumentId);
        if (!item) throw new TypeError(`${file.name}: the assessment is not recognized.`);
        if (entry && item.id !== entry.id) throw new TypeError(`${file.name}: open the matching assessment before importing this file.`);
        const target = await getDefinition(item);
        const incomingProfile = pack.profile ?? pack.exportedBy;
        const merged = await withResponseLock(target, () => {
          migrateRenamedRevision(storage, target);
          const existing = entry ? state : loadState(storage, target);
          const result = mergeImport(target, existing, pack, profile);
          if (!profile && profileIssues(incomingProfile).length === 0) profile = saveProfile(storage, incomingProfile);
          const saved = saveState(storage, target, result.state);
          if (entry) Object.assign(state, saved);
          else returnEntry = item;
          return result;
        });
        messages.push(`${file.name}: ${merged.merged} loaded, ${merged.kept} newer/equal responses kept${merged.skipped.length ? `; unsupported questions skipped: ${merged.skipped.join(", ")}` : ""}. Shared environment notes were not overwritten.`);
      }
      updateHeader();
      if (entry) renderRoute();
      else if (!context.introSeen) renderIntro();
      else if (!profile) renderProfile();
      else await renderHub();
      showNotice(messages.join(" "));
    } catch (error) {
      reportError(new Error(`${error.message}${messages.length ? ` Already completed: ${messages.join(" ")}` : ""}`, { cause: error }));
    }
  });
  input.click();
}

function renderRoute() {
  try {
    navigation.visit();
    activeSave = null;
    updateProgress();
    const hash = decodeURIComponent(location.hash.slice(1));
    if (hash === "review") renderReview();
    else if (hash) renderQuestion(hash);
    else renderOverview();
  } catch (error) { fatal(error); }
}

function fatal(error) {
  console.error("The ISC collection could not start.", error);
  const backup = () => {
    try {
      const data = {};
      for (let index = 0; index < localStorage.length; index++) {
        const key = localStorage.key(index);
        if (key.startsWith("isc:microsoft:") || key === LEGACY_KEY) data[key] = localStorage.getItem(key);
      }
      download("isc-browser-backup.json", JSON.stringify({ recoveryBackup: true, data }, null, 2));
    } catch (backupError) { reportError(backupError); }
  };
  setView(heading("Unable to open this review", "No stored answers have been deleted."),
    el("div", { class: "panel form-error", role: "alert" }, el("p", { text: error.message })),
    el("div", { class: "actions" }, button("Try again", () => location.reload()),
      button("Download browser backup", backup, "text-button")),
    el("p", { class: "fine", text: "Shared profiles require browser storage and an HTTP(S) address. Keep a backup before repairing stored data or clearing site data." }));
}

async function start() {
  if (!["http:", "https:"].includes(location.protocol)) {
    setView(heading("Open through a web server", "Shared details need the same HTTP(S) site address for every assessment."),
      el("div", { class: "panel" }, el("p", { text: "From the repository folder, run:" }), el("pre", {}, el("code", { text: "npm start" })),
        el("p", {}, "Then open ", el("a", { href: "http://127.0.0.1:8080/", text: "http://127.0.0.1:8080/" }), ".")));
    return;
  }
  storage = window.localStorage;
  identityDefinition = await getDefinition(findAssessment(LEGACY_INSTRUMENT_ID));
  await migrateVersionResponses(identityDefinition);
  const migration = storage.getItem(LEGACY_KEY) !== null && storage.getItem(stateKey(identityDefinition)) === null
    ? await withResponseLock(identityDefinition, () => migrateLegacy(storage, identityDefinition)) : null;
  profile = loadProfile(storage);
  context = loadContext(storage);
  updateHeader();
  if (migration) showNotice(`Earlier identity responses preserved: ${migration.migrated}${migration.skipped.length ? `. Unsupported earlier questions: ${migration.skipped.join(", ")}` : ""}. The original browser record was retained.`);
  if (!entry) {
    if (!context.introSeen) renderIntro();
    else if (!profile || query.get("edit") === "profile") renderProfile();
    else if (returnEntry && !query.has("context")) location.replace(destination(returnEntry));
    else await renderHub();
    return;
  }
  if (!context.introSeen || !profile) {
    location.replace(hubLink({ assessment: entry.id, question: location.hash.slice(1) }));
    return;
  }
  definition = await getDefinition(entry);
  await migrateVersionResponses(definition);
  state = loadState(storage, definition);
  navigation = createAssessmentNavigation(window, definition.id, renderRoute);
  document.getElementById("isc-save-state").textContent = "Responses save in this browser";
  document.title = `${definition.title} | Unofficial assessments`;
  document.getElementById("isc-sections").addEventListener("click", renderSections);
  document.getElementById("isc-review").addEventListener("click", () => go("review"));
  window.addEventListener("hashchange", renderRoute);
  window.addEventListener("beforeunload", (event) => {
    activeSave?.();
    if (unsavedChanges) {
      event.preventDefault();
      event.returnValue = "";
    }
  });
  renderRoute();
}

window.addEventListener("storage", (event) => {
  if (definition && (event.key === stateKey(definition) || event.key === null)) {
    showNotice("Another tab changed this assessment's saved responses. Reload before editing. If you have unsaved work here, download full progress before reloading.", true);
  }
  if (event.key !== PROFILE_KEY && event.key !== CONTEXT_KEY) return;
  try {
    profile = loadProfile(storage);
    context = loadContext(storage);
    if (entry && !profile) location.assign(hubLink({ assessment: entry.id }));
    updateHeader();
  } catch (error) { reportError(error); }
});

start().catch(fatal);
