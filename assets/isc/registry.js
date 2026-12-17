export const TOPIC = "identity-security-compliance";
export const VENDOR = "microsoft";
export const REVISION = "v1";

export const assessments = [
  {
    subtopic: "identity-access",
    revisionAliases: ["202612-a"],
    title: "Identity & access",
    description: "Review authentication, device access, privileged roles, identity lifecycle, and security maturity.",
    topics: [],
    legacy: true,
  },
  {
    subtopic: "ai-discovery-governance",
    revisionAliases: ["202612-a"],
    title: "AI discovery & governance",
    description: "Identify AI use, visibility gaps, approvals, pilots, and operating guardrails.",
    topics: ["AID", "AIG"],
  },
  {
    subtopic: "supplier-assurance",
    revisionAliases: ["202612-a"],
    title: "Supplier risk & assurance",
    description: "Review supplier scope, assurance evidence, monitoring, reassessment, and remediation.",
    topics: ["TPRM"],
  },
  {
    subtopic: "data-protection-lifecycle",
    revisionAliases: ["202612-a"],
    title: "Data protection & lifecycle",
    description: "Review data discovery, classification, DLP, retention, records, and disposition.",
    topics: ["DATA", "LIFE"],
  },
  {
    subtopic: "insider-risk",
    revisionAliases: ["202612-a"],
    title: "Insider-risk management",
    description: "Establish programme scope, privacy safeguards, investigation processes, and oversight.",
    topics: ["IRM"],
  },
  {
    subtopic: "security-architecture",
    revisionAliases: ["202612-a"],
    title: "Security architecture & licensing",
    description: "Map existing investments, platform coverage, integrations, workforce needs, and entitlements.",
    topics: ["STACK", "XPLAT", "LIC"],
  },
  {
    subtopic: "directory-recovery",
    revisionAliases: ["202612-a"],
    title: "Directory security & recovery",
    description: "Review directory scope, assessment findings, backups, recovery evidence, and testing.",
    topics: ["AD"],
  },
  {
    subtopic: "incident-response",
    revisionAliases: ["202612-a"],
    title: "Incident-response readiness",
    description: "Review retainers, service boundaries, activation, coordination, and compromise assessments.",
    topics: ["IR"],
  },
  {
    subtopic: "programme-readiness",
    revisionAliases: ["202612-a"],
    title: "Support & delivery readiness",
    description: "Clarify assessment entitlements, outcomes, learning needs, capacity, and delivery windows.",
    topics: ["SVC", "PLAN"],
  },
].map((entry) => {
  const revision = entry.revision ?? REVISION;
  return {
    ...entry,
    revision,
    revisionAliases: entry.revisionAliases ?? [],
    familyId: `isc.microsoft.${entry.subtopic}`,
    id: `isc.microsoft.${entry.subtopic}.${revision}`,
  };
});

export const activeAssessments = assessments.filter((entry) => !entry.archived);
export const LEGACY_INSTRUMENT_ID = "isc.microsoft.identity-access.v1";

export function findAssessment(id) {
  return assessments.find((entry) => entry.id === id
    || entry.revisionAliases.some((revision) => `${entry.familyId}.${revision}` === id))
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
