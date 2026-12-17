import { defineAssessment, recordQuestion, rowsField, selectField, textField } from "../../../../../assets/isc/definition.js";

export const definition = defineAssessment("isc.microsoft.incident-response.202612-a", [
  {
    id: "response-coverage",
    title: "Providers, retainers, and activation coverage",
    who: "Incident response, security operations, legal, procurement, and provider coordinators.",
    intro: "Use service/contract summaries and role-based contacts. Do not enter confidential incident details, personal contact data, or complete agreements.",
    qs: [
      recordQuestion({
        id: "ir.providers",
        requirementIds: ["IR-01"],
        text: "Which internal capabilities, providers, and retainers support incident response?",
        kind: "context",
        help: "Include retained, on-demand, insurer-linked, and internal arrangements where relevant. Confirm broader response responsibility rather than assuming an earlier identity-response owner covers every service.",
        evidenceHint: "Sanitized response-provider register, role/contact routing, and internal service-capability map.",
        legacyRefs: ["m.owner"],
        fields: [
          rowsField("providers", "Response providers and retainers", [
            textField("provider", "Provider/service alias"),
            selectField("arrangement", "Arrangement", ["Retainer", "On-demand arrangement", "Insurer-linked arrangement", "Internal service", "Other identified arrangement", "Not yet confirmed"]),
            textField("serviceScope", "Response services and platform scope"),
            textField("geography", "Geographic/region scope"),
            textField("contactRoles", "Accountable coordinator and contact roles"),
          ]),
          rowsField("internalCapabilities", "Related internal response capabilities", [
            textField("capability", "Triage, forensics, containment, recovery, or coordination capability"),
            textField("team", "Responsible internal role/team"),
            textField("coverage", "Service/platform and availability coverage"),
            textField("limitations", "Capacity or capability limitations"),
          ]),
          textField("coverageUnknowns", "Which services, regions, provider relationships, or response responsibilities remain unconfirmed?", { multiline: true }),
        ],
      }),
      recordQuestion({
        id: "ir.activation-terms",
        requirementIds: ["IR-02"],
        text: "What contractual availability, activation terms, and service boundaries are verified?",
        kind: "context",
        help: "Record verified response expectations rather than assuming a response guarantee. Use summary terms and references, not contract text or confidential rates.",
        evidenceHint: "Verified service/activation summary, agreement reference, renewal check, and provider-boundary matrix.",
        legacyRefs: [],
        fields: [
          rowsField("activation", "Contractual activation and response coverage", [
            textField("provider", "Provider/arrangement alias"),
            textField("availability", "Coverage hours and availability"),
            textField("response", "Response expectations and starting conditions"),
            textField("authority", "Authorized activation role and required approvals"),
            textField("route", "Role-based activation route and prerequisites"),
          ]),
          rowsField("boundaries", "Service boundaries, exclusions, and overlap", [
            textField("provider", "Provider/arrangement alias"),
            textField("included", "Included services, platforms, and regions"),
            textField("excluded", "Exclusions and usage/capacity limits"),
            textField("overlap", "Multi-provider overlap or uncovered scope"),
          ]),
          textField("conditions", "Which contractual preconditions, renewal/expiry conditions, or multi-provider boundaries still need clarification?", { multiline: true }),
          textField("fallback", "What fallback arrangements address uncovered hours, exhausted capacity, authorization delays, or provider gaps?", { multiline: true }),
        ],
      }),
      recordQuestion({
        id: "ir.activation-readiness",
        requirementIds: ["IR-02"],
        text: "Can the authorized teams activate response support when needed?",
        kind: "capability",
        help: "Separate the operational activation process from commercial entitlement. Describe existing authorized readiness checks; do not activate a provider through this assessment.",
        evidenceHint: "Activation runbook, role/delegation review, and sanitized contact-routing or activation-exercise results.",
        legacyRefs: [],
        fields: [
          textField("decisionRouting", "How are severity, activation authority, legal/procurement approval, and out-of-hours delegation handled?", { multiline: true }),
          rowsField("checks", "Activation-readiness checks", [
            textField("provider", "Provider/arrangement alias"),
            textField("scenario", "Authorized check scenario and scope"),
            textField("expected", "Expected route, approval, and response steps"),
            textField("observed", "Observed readiness/result"),
            textField("gap", "Unverified step or activation gap"),
          ]),
          textField("constraints", "How are failed routing, conflicting provider roles, geographic limits, or unmet activation prerequisites resolved?", { multiline: true }),
        ],
      }),
    ],
  },
  {
    id: "response-coordination",
    title: "Coordination and compromise-assessment needs",
    who: "Incident-response leads, security operations, legal/privacy, platform owners, and provider coordinators.",
    qs: [
      recordQuestion({
        id: "ir.coordination",
        requirementIds: ["IR-03"],
        text: "How are response teams, evidence, notifications, and provider hand-offs coordinated?",
        kind: "capability",
        help: "Reuse existing compromised-account playbooks and identity ownership as references, then confirm wider service/provider coverage. Include deployed Defender XDR, Sentinel, or other operational tools without assuming a migration.",
        evidenceHint: "Sanitized playbooks, responsibility/notification matrix, evidence-preservation procedure, and tabletop lessons.",
        legacyRefs: ["m.ir", "m.owner", "m.logs"],
        fields: [
          rowsField("playbooks", "Playbooks and response responsibilities", [
            textField("scenario", "Incident scenario and affected platform scope"),
            textField("playbook", "Playbook/reference and operational tooling"),
            textField("roles", "Decision, containment, and recovery roles"),
            textField("escalation", "Severity/escalation and approval path"),
          ]),
          textField("preservation", "How are evidence preservation, chain of custody, secure access, retention, and legal/region constraints handled?", { multiline: true }),
          textField("notifications", "Who authorizes internal/external notifications, on what triggers and timelines?", { multiline: true }),
          rowsField("handoffs", "Internal and provider hand-offs", [
            textField("boundary", "Sending/receiving team or provider"),
            textField("task", "Task and transfer/activation trigger"),
            textField("approval", "Required authority and information-sharing limits"),
            textField("confirmation", "Acceptance, continuity, and closure confirmation"),
          ]),
          rowsField("tabletops", "Existing tabletop validation", [
            textField("scope", "Scenario, teams, and providers exercised"),
            textField("date", "Exercise date"),
            textField("result", "Responsibilities and hand-offs validated"),
            textField("lessons", "Gaps, lessons, and follow-through"),
          ]),
        ],
      }),
      recordQuestion({
        id: "ir.compromise-assessments",
        requirementIds: ["IR-04"],
        text: "Is a compromise assessment needed, and how would it complement existing work?",
        kind: "context",
        help: "Do not presume an incident or a committed engagement. Record previous/planned work and the decision still required; no collection, scanning, or testing is initiated here.",
        evidenceHint: "Sanitized engagement history, scope/outcome brief, prerequisites, and engagement decision criteria.",
        legacyRefs: [],
        fields: [
          rowsField("engagements", "Previous or planned compromise assessments", [
            textField("engagement", "Engagement alias and completed/planned state"),
            textField("scope", "Platforms, time horizon, and intended scope"),
            textField("providerDate", "Provider and completion/planned date"),
            textField("outputs", "Sanitized outcomes, outputs, and open follow-up"),
          ], { required: false }),
          textField("need", "What business/security question, trigger, and intended outcome would an assessment address?", { multiline: true }),
          textField("prerequisites", "What permissions, approvals, data-handling arrangements, tooling, and participant effort are required?", { multiline: true }),
          textField("decision", "How does this relate to monitoring, directory/offensive testing, and existing reviews, and what is the next engagement decision?", { multiline: true }),
        ],
      }),
    ],
  },
]);

export default definition;
