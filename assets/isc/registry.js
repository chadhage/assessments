export const TOPIC = "identity-security-compliance";
export const VENDOR = "microsoft";
export const REVISION = "202612-a";

export const assessments = [
  {
    subtopic: "identity-access",
    title: "Identity & access",
    description: "Review authentication, device access, privileged roles, identity lifecycle, and security maturity.",
    topics: [],
    legacy: true,
  },
  {
    subtopic: "ai-discovery-governance",
    title: "AI discovery & governance",
    description: "Identify AI use, visibility gaps, approvals, pilots, and operating guardrails.",
    topics: ["AID", "AIG"],
  },
  {
    subtopic: "supplier-assurance",
    title: "Supplier risk & assurance",
    description: "Review supplier scope, assurance evidence, monitoring, reassessment, and remediation.",
    topics: ["TPRM"],
  },
  {
    subtopic: "data-protection-lifecycle",
    title: "Data protection & lifecycle",
    description: "Review data discovery, classification, DLP, retention, records, and disposition.",
    topics: ["DATA", "LIFE"],
  },
  {
    subtopic: "insider-risk",
    title: "Insider-risk management",
    description: "Establish programme scope, privacy safeguards, investigation processes, and oversight.",
    topics: ["IRM"],
  },
  {
    subtopic: "security-architecture",
    title: "Security architecture & licensing",
    description: "Map existing investments, platform coverage, integrations, workforce needs, and entitlements.",
    topics: ["STACK", "XPLAT", "LIC"],
  },
  {
    subtopic: "directory-recovery",
    title: "Directory security & recovery",
    description: "Review directory scope, assessment findings, backups, recovery evidence, and testing.",
    topics: ["AD"],
  },
  {
    subtopic: "incident-response",
    title: "Incident-response readiness",
    description: "Review retainers, service boundaries, activation, coordination, and compromise assessments.",
    topics: ["IR"],
  },
  {
    subtopic: "programme-readiness",
    title: "Support & delivery readiness",
    description: "Clarify assessment entitlements, outcomes, learning needs, capacity, and delivery windows.",
    topics: ["SVC", "PLAN"],
  },
].map((entry) => {
  const revision = entry.revision ?? REVISION;
  return {
    ...entry,
    revision,
    familyId: `isc.microsoft.${entry.subtopic}`,
    id: `isc.microsoft.${entry.subtopic}.${revision}`,
  };
});

export const activeAssessments = assessments.filter((entry) => !entry.archived);
export const LEGACY_INSTRUMENT_ID = "isc.microsoft.identity-access.202612-a";

export function findAssessment(id) {
  return assessments.find((entry) => entry.id === id)
    ?? activeAssessments.find((entry) => entry.subtopic === id);
}

export function suiteUrl(root) {
  return new URL(`${TOPIC}/${VENDOR}/`, root);
}

export function assessmentUrl(entry, root) {
  return new URL(`${entry.subtopic}/${entry.revision}/index.html`, suiteUrl(root));
}

export function definitionUrl(entry, root) {
  return new URL(`${entry.subtopic}/${entry.revision}/assets/definition.js`, suiteUrl(root));
}
