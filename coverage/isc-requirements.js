export const topics = [
  {
    id: "AID",
    title: "AI discovery and visibility",
    requirements: [
      {
        id: "AID-01",
        title: "Inventory individual and team AI use",
        instrumentId: "isc.microsoft.ai-discovery-governance.202612-a",
        questionIds: ["aid.individual-use"],
      },
      {
        id: "AID-02",
        title: "Inventory enterprise AI services, custom applications, agents, and their access",
        instrumentId: "isc.microsoft.ai-discovery-governance.202612-a",
        questionIds: ["aid.enterprise-services", "aid.agent-access"],
      },
      {
        id: "AID-03",
        title: "Identify embedded SaaS AI features, activation, and change review",
        instrumentId: "isc.microsoft.ai-discovery-governance.202612-a",
        questionIds: ["aid.saas-features"],
      },
      {
        id: "AID-04",
        title: "Map actual AI discovery/logging coverage, freshness, and blind spots",
        instrumentId: "isc.microsoft.ai-discovery-governance.202612-a",
        questionIds: ["aid.visibility"],
      },
    ],
  },
  {
    id: "AIG",
    title: "AI governance and usage controls",
    requirements: [
      {
        id: "AIG-01",
        title: "Assess AI intake, risk review, approval authority, and exceptions",
        instrumentId: "isc.microsoft.ai-discovery-governance.202612-a",
        questionIds: ["aig.approval"],
      },
      {
        id: "AIG-02",
        title: "Assess pilot sponsorship, boundaries, evaluation, and production exit criteria",
        instrumentId: "isc.microsoft.ai-discovery-governance.202612-a",
        questionIds: ["aig.pilots"],
      },
      {
        id: "AIG-03",
        title: "Assess permitted data, connected access, provider requirements, and guidance",
        instrumentId: "isc.microsoft.ai-discovery-governance.202612-a",
        questionIds: ["aig.guardrails"],
      },
      {
        id: "AIG-04",
        title: "Assess enforcement, exceptions, alert response, and control validation",
        instrumentId: "isc.microsoft.ai-discovery-governance.202612-a",
        questionIds: ["aig.enforcement"],
      },
    ],
  },
  {
    id: "TPRM",
    title: "Third-party risk and supplier assurance",
    requirements: [
      {
        id: "TPRM-01",
        title: "Establish supplier services, criticality, data/access exposure, and dependencies",
        instrumentId: "isc.microsoft.supplier-assurance.202612-a",
        questionIds: ["tprm.supplier-scope"],
      },
      {
        id: "TPRM-02",
        title: "Review assurance evidence and track findings, acceptance, and remediation",
        instrumentId: "isc.microsoft.supplier-assurance.202612-a",
        questionIds: ["tprm.assurance-review", "tprm.findings"],
      },
      {
        id: "TPRM-03",
        title: "Assess risk-based reassessment, change triggers, and overdue escalation",
        instrumentId: "isc.microsoft.supplier-assurance.202612-a",
        questionIds: ["tprm.reassessment"],
      },
      {
        id: "TPRM-04",
        title: "Assess monitoring, breach notification, containment coordination, and closure",
        instrumentId: "isc.microsoft.supplier-assurance.202612-a",
        questionIds: ["tprm.monitoring"],
      },
      {
        id: "TPRM-05",
        title: "Assess assurance responsibilities, tooling, integrations, capacity, and funding",
        instrumentId: "isc.microsoft.supplier-assurance.202612-a",
        questionIds: ["tprm.operating-model"],
      },
    ],
  },
  {
    id: "DATA",
    title: "Data discovery, classification, labelling, and DLP",
    requirements: [
      {
        id: "DATA-01",
        title: "Assess data locations, discovery coverage, stewardship, and unknown repositories",
        instrumentId: "isc.microsoft.data-protection-lifecycle.202612-a",
        questionIds: ["data.repositories", "data.discovery-process"],
      },
      {
        id: "DATA-02",
        title: "Assess classification/labelling policy, deployment, adoption, and exceptions",
        instrumentId: "isc.microsoft.data-protection-lifecycle.202612-a",
        questionIds: ["data.classification"],
      },
      {
        id: "DATA-03",
        title: "Assess DLP channel coverage, modes, tuning, response, and validation",
        instrumentId: "isc.microsoft.data-protection-lifecycle.202612-a",
        questionIds: ["data.dlp"],
      },
      {
        id: "DATA-04",
        title: "Assess AI data exposure, approved flows, restrictions, and enforcement results",
        instrumentId: "isc.microsoft.data-protection-lifecycle.202612-a",
        questionIds: ["data.ai-flows", "data.ai-protection"],
      },
    ],
  },
  {
    id: "IRM",
    title: "Insider-risk management",
    requirements: [
      {
        id: "IRM-01",
        title: "Establish programme scope, privacy, monitoring, case workflow, and oversight",
        instrumentId: "isc.microsoft.insider-risk.202612-a",
        questionIds: ["irm.scope-privacy", "irm.monitoring", "irm.case-workflow", "irm.oversight"],
      },
    ],
  },
  {
    id: "LIFE",
    title: "Purview and broader data-lifecycle management",
    requirements: [
      {
        id: "LIFE-01",
        title: "Establish deployed lifecycle capabilities, entitlements, platforms, and adoption",
        instrumentId: "isc.microsoft.data-protection-lifecycle.202612-a",
        questionIds: ["life.capabilities"],
      },
      {
        id: "LIFE-02",
        title: "Link classification/protection foundations across lifecycle stages",
        instrumentId: "isc.microsoft.data-protection-lifecycle.202612-a",
        questionIds: ["life.foundations"],
      },
      {
        id: "LIFE-03",
        title: "Assess retention, archival, records/holds, disposition/deletion, and validation",
        instrumentId: "isc.microsoft.data-protection-lifecycle.202612-a",
        questionIds: ["life.retention-archive", "life.records-holds", "life.disposition"],
      },
    ],
  },
  {
    id: "STACK",
    title: "Retaining and integrating existing security investments",
    requirements: [
      {
        id: "STACK-01",
        title: "Inventory controls by layer, ownership, scope, overlap, and gaps",
        instrumentId: "isc.microsoft.security-architecture.202612-a",
        questionIds: ["stack.controls"],
      },
      {
        id: "STACK-02",
        title: "Capture commercial commitments, support, dependencies, and replacement constraints",
        instrumentId: "isc.microsoft.security-architecture.202612-a",
        questionIds: ["stack.commitments"],
      },
      {
        id: "STACK-03",
        title: "Assess telemetry interfaces, permissions, quality, latency, retention, and operations",
        instrumentId: "isc.microsoft.security-architecture.202612-a",
        questionIds: ["stack.telemetry"],
      },
      {
        id: "STACK-04",
        title: "Assess reuse-first improvements, incremental integration, proof of value, and investment decisions",
        instrumentId: "isc.microsoft.security-architecture.202612-a",
        questionIds: ["stack.reuse-options"],
      },
    ],
  },
  {
    id: "XPLAT",
    title: "Microsoft and non-Microsoft coverage",
    requirements: [
      {
        id: "XPLAT-01",
        title: "Scope Microsoft boundaries, tenants/platforms, workforce, data, and controls",
        instrumentId: "isc.microsoft.security-architecture.202612-a",
        questionIds: ["xplat.microsoft-scope"],
      },
      {
        id: "XPLAT-02",
        title: "Scope non-Microsoft platforms, identity sources, workforce, data, and responsibility",
        instrumentId: "isc.microsoft.security-architecture.202612-a",
        questionIds: ["xplat.nonmicrosoft-scope"],
      },
      {
        id: "XPLAT-03",
        title: "Assess cross-ecosystem trust, collaboration, AI/data policies, and exceptions",
        instrumentId: "isc.microsoft.security-architecture.202612-a",
        questionIds: ["xplat.cross-controls"],
      },
      {
        id: "XPLAT-04",
        title: "Assess non-Microsoft security interfaces, operations, verification, and gaps",
        instrumentId: "isc.microsoft.security-architecture.202612-a",
        questionIds: ["xplat.security-integrations"],
      },
    ],
  },
  {
    id: "LIC",
    title: "Licensing, affordability, and workforce differences",
    requirements: [
      {
        id: "LIC-01",
        title: "Inventory verified product/add-on quantities, assignments, deployment, and constraints",
        instrumentId: "isc.microsoft.security-architecture.202612-a",
        questionIds: ["lic.entitlements"],
      },
      {
        id: "LIC-02",
        title: "Identify workforce cohorts, approximate populations, and work patterns",
        instrumentId: "isc.microsoft.security-architecture.202612-a",
        questionIds: ["lic.cohorts"],
      },
      {
        id: "LIC-03",
        title: "Assess cohort-specific productivity, AI, security, and non-Microsoft service needs",
        instrumentId: "isc.microsoft.security-architecture.202612-a",
        questionIds: ["lic.use-case-coverage"],
      },
      {
        id: "LIC-04",
        title: "Assess affordability, targeted/broad alternatives, reuse, and cost assumptions",
        instrumentId: "isc.microsoft.security-architecture.202612-a",
        questionIds: ["lic.affordability"],
      },
      {
        id: "LIC-05",
        title: "Assess licence justification, approval, assignment/removal, review, and pilot release",
        instrumentId: "isc.microsoft.security-architecture.202612-a",
        questionIds: ["lic.assignment-process"],
      },
    ],
  },
  {
    id: "AD",
    title: "AD assessments, backups, and offensive testing",
    requirements: [
      {
        id: "AD-01",
        title: "Establish directories, identity sources, criticality, ownership, and hybrid dependencies",
        instrumentId: "isc.microsoft.directory-recovery.202612-a",
        questionIds: ["ad.directory-scope"],
      },
      {
        id: "AD-02",
        title: "Assess review history, findings, remediation, retesting, risks, and overlap",
        instrumentId: "isc.microsoft.directory-recovery.202612-a",
        questionIds: ["ad.assessment-history", "ad.finding-remediation"],
      },
      {
        id: "AD-03",
        title: "Assess backup protection, recovery objectives/dependencies, restore results, and gaps",
        instrumentId: "isc.microsoft.directory-recovery.202612-a",
        questionIds: ["ad.backup-coverage", "ad.restore-validation"],
      },
      {
        id: "AD-04",
        title: "Assess authorized offensive-testing scope, provider, cadence, and follow-through",
        instrumentId: "isc.microsoft.directory-recovery.202612-a",
        questionIds: ["ad.offensive-testing"],
      },
    ],
  },
  {
    id: "SVC",
    title: "Unified, on-demand, and enterprise security assessments",
    requirements: [
      {
        id: "SVC-01",
        title: "Establish support/programme awareness and verified eligibility, scope, and entitlement",
        instrumentId: "isc.microsoft.programme-readiness.202612-a",
        questionIds: ["svc.entitlements"],
      },
      {
        id: "SVC-02",
        title: "Record prior engagements, outputs, findings, value, and duplication",
        instrumentId: "isc.microsoft.programme-readiness.202612-a",
        questionIds: ["svc.previous-engagements"],
      },
      {
        id: "SVC-03",
        title: "Define engagement outcomes, boundaries, deliverables, and decision criteria",
        instrumentId: "isc.microsoft.programme-readiness.202612-a",
        questionIds: ["svc.engagement-outcomes"],
      },
      {
        id: "SVC-04",
        title: "Establish permissions, approvals/data handling, tooling, effort, availability, and sequencing",
        instrumentId: "isc.microsoft.programme-readiness.202612-a",
        questionIds: ["svc.prerequisites"],
      },
    ],
  },
  {
    id: "IR",
    title: "Incident-response retainers and compromise assessments",
    requirements: [
      {
        id: "IR-01",
        title: "Establish response providers/retainers, service/geographic scope, and internal capabilities",
        instrumentId: "isc.microsoft.incident-response.202612-a",
        questionIds: ["ir.providers"],
      },
      {
        id: "IR-02",
        title: "Assess contractual availability, activation, exclusions, and multi-provider coverage",
        instrumentId: "isc.microsoft.incident-response.202612-a",
        questionIds: ["ir.activation-terms", "ir.activation-readiness"],
      },
      {
        id: "IR-03",
        title: "Assess playbooks, responsibilities, evidence, notifications, hand-offs, and tabletop validation",
        instrumentId: "isc.microsoft.incident-response.202612-a",
        questionIds: ["ir.coordination"],
      },
      {
        id: "IR-04",
        title: "Assess compromise-assessment history/needs, outcomes, prerequisites, and next decision",
        instrumentId: "isc.microsoft.incident-response.202612-a",
        questionIds: ["ir.compromise-assessments"],
      },
    ],
  },
  {
    id: "PLAN",
    title: "Education, outcomes, capacity, and delivery planning",
    requirements: [
      {
        id: "PLAN-01",
        title: "Assess role/audience learning gaps, decisions/skills, format, ownership, and outcomes",
        instrumentId: "isc.microsoft.programme-readiness.202612-a",
        questionIds: ["plan.education"],
      },
      {
        id: "PLAN-02",
        title: "Define initiative baselines, measurable business/security results, sponsors, and dependencies",
        instrumentId: "isc.microsoft.programme-readiness.202612-a",
        questionIds: ["plan.outcomes"],
      },
      {
        id: "PLAN-03",
        title: "Assess contributor effort, operational constraints, ownership gaps, and external help",
        instrumentId: "isc.microsoft.programme-readiness.202612-a",
        questionIds: ["plan.capacity"],
      },
      {
        id: "PLAN-04",
        title: "Establish feasible windows, deadlines, freezes, concurrent work, decisions, and review dates",
        instrumentId: "isc.microsoft.programme-readiness.202612-a",
        questionIds: ["plan.delivery-constraints"],
      },
      {
        id: "PLAN-05",
        title: "Prioritize actual initiatives/actions by risk/value, readiness, dependencies, and capacity",
        instrumentId: "isc.microsoft.programme-readiness.202612-a",
        questionIds: ["plan.priorities"],
      },
    ],
  },
];
