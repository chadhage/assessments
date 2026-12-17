import { defineAssessment, recordQuestion, rowsField, selectField, textField } from "../../../../../assets/isc/definition.js";

export const definition = defineAssessment("isc.microsoft.insider-risk.202612-a", [
  {
    id: "insider-risk-programme",
    title: "Programme scope, safeguards, and operations",
    who: "Accountable programme leadership, security, privacy/legal, and HR where appropriate.",
    intro: "Assess whether a programme is actually authorized and in scope. Use process-level summaries only; do not enter employee identities, investigation details, or case records.",
    qs: [
      recordQuestion({
        id: "irm.scope-privacy",
        requirementIds: ["IRM-01"],
        text: "Is an insider-risk programme in scope, and what authority and safeguards apply?",
        kind: "context",
        help: "A discussion is not a committed initiative. If no programme exists, record the decision and rationale, business-case/discovery needs, and review point. Keep unknown scope visible; do not assume non-applicability.",
        evidenceHint: "Sanitized programme mandate, scope decision, privacy/legal review, and governance approval references.",
        legacyRefs: [],
        fields: [
          selectField("programmeDecision", "Actual programme position", ["Operating programme", "Authorized pilot", "Discovery/business case only", "Explicit decision not to establish a programme", "Not yet decided"]),
          textField("objectives", "What objectives, approved use cases, cohorts, and organizational boundaries are in scope?", { multiline: true }),
          textField("authority", "What mandate, authorizing roles, legal/privacy review, and consultation requirements apply?", { multiline: true }),
          textField("privacy", "What proportionality, transparency, minimization, pseudonymization, and retention safeguards are required?", { multiline: true }),
          textField("decisionBasis", "What is the decision rationale, unresolved business case, and next governance review point?", { multiline: true }),
        ],
      }),
      recordQuestion({
        id: "irm.monitoring",
        requirementIds: ["IRM-01"],
        text: "Which authorized signals support approved insider-risk use cases?",
        kind: "capability",
        help: "If used, describe Microsoft Purview Insider Risk Management policies alongside other approved sources. Entitlements or available telemetry alone do not authorize employee monitoring.",
        evidenceHint: "Approved use-case/signal matrix, privacy-approved configuration summaries, and aggregate signal-quality reviews.",
        legacyRefs: [],
        fields: [
          rowsField("useCases", "Approved detection and monitoring scope", [
            textField("scenario", "Approved risk scenario/use case"),
            textField("cohorts", "Authorized workforce/platform scope"),
            textField("signals", "Permitted signal/data categories"),
            textField("limits", "Privacy/use limitations and approval conditions"),
          ]),
          rowsField("telemetry", "Telemetry availability and limits", [
            textField("source", "Approved tool/source"),
            textField("coverage", "Actual signal and platform/cohort coverage"),
            textField("quality", "Freshness, quality, and known gaps"),
            textField("handling", "Minimization, retention, and restricted access"),
          ]),
          textField("triage", "How are thresholds, false positives, and authorized triage responsibilities defined?", { multiline: true }),
          textField("accessBoundaries", "How is signal access separated from identity disclosure and investigation authorization?", { multiline: true }),
        ],
      }),
      recordQuestion({
        id: "irm.case-workflow",
        requirementIds: ["IRM-01"],
        text: "How are insider-risk concerns triaged, investigated, and closed safely?",
        kind: "capability",
        help: "Describe the approved workflow and role boundaries, not individual cases. A concern or alert is not proof of wrongdoing.",
        evidenceHint: "Process-level investigation runbook, access-separation matrix, approval gates, and sanitized workflow-validation summary.",
        legacyRefs: [],
        fields: [
          rowsField("workflow", "Triage and investigation workflow", [
            textField("stage", "Triage, escalation, investigation, or closure stage"),
            textField("threshold", "Entry threshold and permitted activity"),
            textField("decisionRole", "Authorized decision/investigation role"),
            textField("handoff", "Approval gate and next hand-off"),
          ]),
          textField("accessSeparation", "How are analyst, investigator, administrator, and reviewer access separated and audited?", { multiline: true }),
          textField("coordination", "When are privacy/legal, HR, security, and other authorized roles involved, with what employee safeguards?", { multiline: true }),
          textField("closure", "How are findings reviewed, remediation/referrals authorized, and case access/retention ended?", { multiline: true }),
        ],
      }),
      recordQuestion({
        id: "irm.oversight",
        requirementIds: ["IRM-01"],
        text: "How are programme effectiveness, proportionality, and misuse reviewed?",
        kind: "capability",
        help: "Use aggregate process metrics and independent review where appropriate. Avoid employee-level monitoring results or personal investigation data.",
        evidenceHint: "Governance terms, aggregate effectiveness review, policy-change approvals, and privacy/access audit summaries.",
        legacyRefs: [],
        fields: [
          rowsField("governance", "Oversight and review arrangements", [
            textField("forum", "Review forum and accountable governance roles"),
            textField("cadence", "Review cadence and escalation triggers"),
            textField("measures", "Effectiveness/privacy measures and thresholds"),
            textField("decisions", "Decision authority and required follow-through"),
          ]),
          textField("effectiveness", "How are false positives, investigation quality, outcomes, and disproportionate monitoring assessed?", { multiline: true }),
          textField("changeReview", "How are new use cases, sources, cohorts, or permissions reauthorized after risk/privacy review?", { multiline: true }),
          textField("safeguardsReview", "How are access misuse, audit findings, redress routes, and restricted aggregate reporting reviewed?", { multiline: true }),
        ],
      }),
    ],
  },
]);

export default definition;
