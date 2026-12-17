import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFile, stat } from "node:fs/promises";
import test from "node:test";
import { assessments, activeAssessments, findAssessment, definitionUrl, assessmentUrl } from "../assets/isc/registry.js";
import { validateDefinition } from "../assets/isc/definition.js";
import { answerIssues, emptyState, makeExport, mergeImport } from "../assets/isc/common.js";
import { topics } from "../coverage/isc-requirements.js";

const root = new URL("../", import.meta.url);
const definitions = await Promise.all(assessments.map(async (entry) =>
  validateDefinition((await import(definitionUrl(entry, root).href)).default)));
const byId = new Map(definitions.map((definition) => [definition.id, definition]));
const baseline = { AID: 4, AIG: 4, TPRM: 5, DATA: 4, IRM: 1, LIFE: 3, STACK: 4, XPLAT: 4, LIC: 5, AD: 4, SVC: 4, IR: 4, PLAN: 5 };

test("the approved topic requirements map to direct questions in one owning assessment", () => {
  assert.deepEqual(topics.map((topic) => topic.id).sort(), Object.keys(baseline).sort());
  const allRequirements = new Set();
  for (const topic of topics) {
    assert.equal(topic.requirements.length, baseline[topic.id], `Incomplete baseline: ${topic.id}`);
    for (let index = 1; index <= baseline[topic.id]; index++) {
      assert.ok(topic.requirements.some((requirement) => requirement.id === `${topic.id}-${String(index).padStart(2, "0")}`));
    }
    for (const requirement of topic.requirements) {
      assert.ok(!allRequirements.has(requirement.id), `Repeated requirement ${requirement.id}`);
      allRequirements.add(requirement.id);
      const owner = byId.get(requirement.instrumentId);
      assert.ok(owner, `Missing assessment for ${requirement.id}`);
      assert.ok(owner.topics.includes(topic.id), `Wrong topic owner for ${requirement.id}`);
      assert.ok(requirement.questionIds.length > 0);
      assert.equal(new Set(requirement.questionIds).size, requirement.questionIds.length);
      const questions = owner.sections.flatMap((section) => section.qs);
      for (const id of requirement.questionIds) {
        const question = questions.find((item) => item.id === id);
        assert.ok(question, `Unreachable mapping: ${requirement.id} -> ${id}`);
        assert.equal(question.type, "record");
        assert.ok(question.requirementIds.includes(requirement.id));
        assert.ok(question.fields.length >= 2, `${id} needs substantive, topic-specific fields`);
      }
    }
  }
  for (const definition of definitions.filter((item) => !item.legacy)) {
    for (const question of definition.sections.flatMap((section) => section.qs)) {
      for (const id of question.requirementIds) {
        assert.ok(allRequirements.has(id), `Question ${question.id} refers to an unknown requirement.`);
        const requirement = topics.flatMap((topic) => topic.requirements).find((item) => item.id === id);
        assert.equal(requirement.instrumentId, definition.id);
        assert.ok(requirement.questionIds.includes(question.id), `Question ${question.id} is missing from traceability.`);
      }
    }
  }
});

function sampleValue(field) {
  if (field.type === "rows") return [Object.fromEntries(field.columns.map((column) => [column.id, sampleValue(column)]))];
  if (field.type === "select") return field.options[0];
  return "Synthetic test value";
}

test("every structured question accepts a complete record and survives response exchange", () => {
  const profile = { name: "Test reviewer", email: "reviewer@example.com", org: "Contoso", unit: "IT" };
  for (const definition of definitions.filter((item) => !item.legacy)) {
    const state = emptyState(definition);
    for (const question of definition.sections.flatMap((section) => section.qs)) {
      const answer = {
        v: Object.fromEntries(question.fields.map((field) => [field.id, sampleValue(field)])),
        state: question.kind === "context" ? "recorded" : "in-place",
        owner: "Accountable team", evidenceStatus: "asserted",
        by: profile.name, at: "2026-12-16T12:00:00.000Z",
      };
      assert.deepEqual(answerIssues(question, answer), [], question.id);
      state.answers[question.id] = answer;
    }
    for (const revision of [definition.revision, ...definition.revisionAliases]) {
      const pack = JSON.parse(JSON.stringify({
        ...makeExport(definition, state, profile, {}),
        instrumentId: `${definition.familyId}.${revision}`, revision,
      }));
      const result = mergeImport(definition, emptyState(definition), pack, profile);
      assert.deepEqual(result.state.answers, state.answers, pack.instrumentId);
    }
  }
});

test("current revisions are unique by subtopic and use numbered version routes", async () => {
  assert.equal(new Set(activeAssessments.map((entry) => entry.familyId)).size, activeAssessments.length);
  assert.equal(new Set(assessments.map((entry) => entry.id)).size, assessments.length);
  for (const entry of assessments) {
    assert.match(entry.revision, /^v[1-9]\d*$/u);
    const definition = byId.get(entry.id);
    assert.equal(definition.id, entry.id);
    assert.equal(definition.title, entry.title);
    assert.ok((await stat(assessmentUrl(entry, root))).isFile());
    const html = await readFile(assessmentUrl(entry, root), "utf8");
    assert.ok(html.includes(`data-instrument="${entry.id}"`));
    for (const match of html.matchAll(/<(?:script|link)\b[^>]*(?:src|href)="([^"]+)"/gu)) {
      if (match[1].startsWith("data:")) continue;
      assert.ok((await stat(new URL(match[1], assessmentUrl(entry, root)))).isFile(), `Missing page asset ${match[1]}`);
    }
  }
});

test("old version routes and instrument identifiers resolve to one canonical numbered assessment", async () => {
  const identifiers = new Set(assessments.map((entry) => entry.id));
  for (const entry of assessments) {
    for (const revision of entry.revisionAliases) {
      const oldId = `${entry.familyId}.${revision}`;
      assert.ok(!identifiers.has(oldId), `Ambiguous revision alias: ${oldId}`);
      identifiers.add(oldId);
      assert.equal(findAssessment(oldId).id, entry.id);
      const previous = assessmentUrl({ ...entry, revision }, root);
      const html = await readFile(previous, "utf8");
      assert.match(html, /data-page="redirect"/u);
      assert.equal(new URL(html.match(/data-redirect="([^"]+)"/u)[1], previous).href, assessmentUrl(entry, root).href);
      assert.equal(new URL(html.match(/data-identity="([^"]+)"/u)[1], previous).href, assessmentUrl(entry, root).href);
    }
  }
});

test("all generated entry pages match the current registry and template", () => {
  execFileSync(process.execPath, ["scripts/build-isc.mjs", "--check"], { cwd: root, stdio: "pipe" });
});

test("the public legal page contains the complete source notices and license without a profile gate", async () => {
  const html = await readFile(new URL("legal.html", root), "utf8");
  const decode = (text) => text.replaceAll("&quot;", '"').replaceAll("&gt;", ">").replaceAll("&lt;", "<").replaceAll("&amp;", "&");
  for (const [file, className] of [["LICENSE", "license-text"], ["NOTICE", "notice-text"]]) {
    const source = (await readFile(new URL(file, root), "utf8")).replaceAll("\r\n", "\n");
    const rendered = html.match(new RegExp(`<pre class="${className}">([\\s\\S]*?)</pre>`, "u"))?.[1];
    assert.ok(rendered, `Missing ${file} on the public legal page`);
    assert.equal(decode(rendered), source);
  }
  assert.doesNotMatch(html, /<script[^>]+(?:boot|runtime|redirect)\.js/iu);
});

test("public entry pages retain author credit, unofficial status, and project-relative legal links", async () => {
  const license = await readFile(new URL("LICENSE", root), "utf8");
  const copyright = license.match(/^Copyright \(c\) (.+)$/mu)?.[1]?.trim();
  assert.ok(copyright, "The license must identify the copyright holder");
  const pages = [
    new URL("index.html", root),
    new URL("legal.html", root),
    new URL("identity-security-compliance/index.html", root),
    new URL("identity-security-compliance/microsoft/index.html", root),
    new URL("identity-security-compliance/microsoft/20261216-a/index.html", root),
    ...assessments.map((entry) => assessmentUrl(entry, root)),
    ...assessments.flatMap((entry) => entry.revisionAliases.map((revision) => assessmentUrl({ ...entry, revision }, root))),
  ];
  const project = new URL("https://example.com/assessments/");
  for (const page of pages) {
    const html = await readFile(page, "utf8");
    const author = html.match(/<p class="author-credit">([^<]+)<\/p>/u)?.[1];
    assert.equal(author, "Chad Hage | Sr. Cloud Solutions Architect, Microsoft", `Missing or incorrect author credit in ${page.href}`);
    const credit = html.match(/<p class="legal-credit">&copy; ([^<]+)<\/p>/u)?.[1];
    assert.equal(credit, `${copyright}.`, `Stale copyright attribution in ${page.href}`);
    const disclaimer = html.match(/<p class="[^"]*\bproject-disclaimer\b[^"]*">([\s\S]*?)<\/p>/u)?.[1];
    assert.match(disclaimer ?? "", /unofficial assessments for Microsoft technologies/iu, page.href);
    const links = [...html.matchAll(/href="([^"]*legal\.html(?:#license)?)"/gu)];
    assert.ok(links.length >= 2, `Missing notice/license links in ${page.href}`);
    const relativePath = page.pathname.slice(root.pathname.length);
    for (const [, href] of links) {
      const local = new URL(href, page);
      local.hash = "";
      assert.equal(local.href, new URL("legal.html", root).href);
      const hosted = new URL(href, new URL(relativePath, project));
      hosted.hash = "";
      assert.equal(hosted.href, new URL("legal.html", project).href);
    }
  }
  for (const file of ["NOTICE", "README.md"]) {
    const text = await readFile(new URL(file, root), "utf8");
    assert.ok(text.includes(`Copyright (c) ${copyright}`), `Stale copyright attribution in ${file}`);
  }
});
