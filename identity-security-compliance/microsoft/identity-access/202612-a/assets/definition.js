import { defineAssessment } from "../../../../../assets/isc/definition.js";

export default defineAssessment("isc.microsoft.identity-access.202612-a", [
  {
    "id": "profile",
    "title": "About you and your environment",
    "who": "Workshop sponsor or IT lead",
    "mins": 5,
    "need": "Licensing summary; rough user and device counts",
    "intro": "Basic context so Microsoft can tailor recommendations. Nothing here is a score.",
    "src": "Workshop",
    "qs": [
      {
        "id": "p.tenants",
        "type": "single",
        "text": "How many Microsoft Entra tenants are in scope?",
        "help": "",
        "where": "",
        "src": "Identity",
        "opts": [
          "1",
          "2–3",
          "4 or more",
          "Don't know"
        ]
      },
      {
        "id": "p.users",
        "type": "single",
        "text": "Approximate number of employee identities",
        "help": "",
        "where": "",
        "src": "Workshop",
        "opts": [
          "< 1,000",
          "1,000–5,000",
          "5,000–20,000",
          "> 20,000",
          "Don't know"
        ]
      },
      {
        "id": "p.ext",
        "type": "single",
        "text": "Approximate number of external / third-party identities",
        "help": "",
        "where": "",
        "src": "Workshop",
        "opts": [
          "None",
          "< 100",
          "100–1,000",
          "> 1,000",
          "Don't know"
        ]
      },
      {
        "id": "p.lic",
        "type": "multi",
        "text": "Which licenses are available today? (select all that apply)",
        "help": "Many identity controls depend on licensing, so this tells us which recommendations are realistic.",
        "where": "Microsoft 365 admin center › Billing › Your products",
        "src": "Identity",
        "opts": [
          "Microsoft 365 E3",
          "Microsoft 365 E5",
          "Microsoft Entra ID P1",
          "Microsoft Entra ID P2",
          "Microsoft Entra ID Governance",
          "Microsoft Entra Suite",
          "Microsoft Intune",
          "Microsoft Defender XDR / Defender for Identity",
          "Don't know"
        ]
      }
    ]
  },
  {
    "id": "goals",
    "title": "Goals and priorities",
    "who": "Security lead and business sponsor",
    "mins": 10,
    "need": "Recent incidents, audit findings, deadlines",
    "intro": "These come from the workshop scope. Please confirm or re-order them for us.",
    "src": "Workshop",
    "qs": [
      {
        "id": "g.outcome",
        "type": "text",
        "text": "What is the main security outcome you want from limiting personal-device access?",
        "help": "This becomes the success measure for the roadmap.",
        "where": "",
        "src": "Workshop",
        "ph": "e.g. Stop downloads of customer data to unmanaged laptops while keeping web access for field staff"
      },
      {
        "id": "g.p1",
        "type": "single",
        "text": "Priority: restrict Microsoft 365 access from personal devices",
        "help": "",
        "where": "",
        "src": "Workshop",
        "opts": [
          "Critical",
          "High",
          "Medium",
          "Low"
        ]
      },
      {
        "id": "g.p2",
        "type": "single",
        "text": "Priority: keep access working for approved third parties",
        "help": "",
        "where": "",
        "src": "Workshop",
        "opts": [
          "Critical",
          "High",
          "Medium",
          "Low"
        ]
      },
      {
        "id": "g.p3",
        "type": "single",
        "text": "Priority: strengthen authentication (MFA)",
        "help": "",
        "where": "",
        "src": "Workshop",
        "opts": [
          "Critical",
          "High",
          "Medium",
          "Low"
        ]
      },
      {
        "id": "g.p4",
        "type": "single",
        "text": "Priority: find wider identity security gaps",
        "help": "",
        "where": "",
        "src": "Workshop",
        "opts": [
          "Critical",
          "High",
          "Medium",
          "Low"
        ]
      },
      {
        "id": "g.drivers",
        "type": "text",
        "text": "Which security gaps, incidents, audit findings or advisories are driving these changes?",
        "help": "Please describe at a high level. Don't include sensitive incident details or indicators.",
        "where": "",
        "src": "Workshop"
      },
      {
        "id": "g.deadline",
        "type": "short",
        "text": "Are there deadlines (audit, contract, regulatory) we should plan around?",
        "help": "",
        "where": "",
        "src": "Workshop",
        "ph": "e.g. Q2 2027 audit"
      }
    ]
  },
  {
    "id": "ca",
    "title": "Conditional Access and device access",
    "who": "Entra / identity administrator",
    "mins": 15,
    "need": "Access to the Entra admin center (read-only is enough)",
    "intro": "How access decisions are made today. If you can, export the Conditional Access policy list. It saves a lot of time in the workshop.",
    "src": "Workshop",
    "qs": [
      {
        "id": "ca.count",
        "type": "single",
        "text": "How many Conditional Access policies exist today?",
        "help": "",
        "where": "Entra admin center › Entra ID › Conditional Access › Policies",
        "src": "Identity",
        "opts": [
          "None",
          "1–10",
          "11–30",
          "More than 30",
          "Don't know"
        ],
        "ref": "https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-conditional-access-grant"
      },
      {
        "id": "ca.state",
        "type": "single",
        "text": "How are most of them enforced?",
        "help": "Report-only mode lets you see the impact of a policy before you turn it on.",
        "where": "",
        "src": "Workshop",
        "opts": [
          "Mostly On",
          "Mix of On and Report-only",
          "Mostly Report-only",
          "Security defaults only (no CA)",
          "Don't know"
        ],
        "ref": "https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-conditional-access-report-only"
      },
      {
        "id": "ca.export",
        "type": "single",
        "text": "Can you share an export or screenshot list of the policies (names, assignments, state)?",
        "help": "",
        "where": "",
        "src": "Workshop",
        "opts": [
          "Yes – attached / will send",
          "Yes, after approval",
          "No",
          "Don't know"
        ]
      },
      {
        "id": "ca.mdm",
        "type": "single",
        "text": "How are corporate devices managed?",
        "help": "",
        "where": "Intune admin center › Devices",
        "src": "Workshop",
        "opts": [
          "Microsoft Intune",
          "Another MDM",
          "Combination of Intune and another tool",
          "Not centrally managed",
          "Don't know"
        ]
      },
      {
        "id": "ca.compliance",
        "type": "single",
        "text": "Are device compliance policies defined for each platform you support?",
        "help": "",
        "where": "",
        "src": "Workshop",
        "opts": [
          "Windows, macOS, iOS and Android",
          "Some platforms",
          "None",
          "Don't know"
        ],
        "ref": "https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-all-users-device-compliance",
        "showIf": {
          "q": "ca.mdm",
          "not": [
            "Not centrally managed"
          ]
        }
      },
      {
        "id": "ca.reqdev",
        "type": "single",
        "text": "Is a compliant or hybrid-joined device required to reach Microsoft 365 today?",
        "help": "Note: hybrid joined and compliant are different signals.",
        "where": "",
        "src": "Workshop",
        "opts": [
          "Yes, for all users and apps",
          "Yes, for some users or apps",
          "No",
          "Don't know"
        ],
        "ref": "https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-all-users-device-compliance"
      },
      {
        "id": "ca.clients",
        "type": "single",
        "text": "Are browser, desktop app and mobile app access governed the same way?",
        "help": "",
        "where": "",
        "src": "Workshop",
        "opts": [
          "Yes",
          "Partially",
          "No",
          "Don't know"
        ]
      },
      {
        "id": "ca.byod",
        "type": "single",
        "text": "What is your current policy on personal devices (BYOD)?",
        "help": "",
        "where": "",
        "src": "Workshop",
        "opts": [
          "Not allowed",
          "Allowed with restrictions",
          "Allowed without restrictions",
          "No formal policy",
          "Don't know"
        ]
      },
      {
        "id": "ca.excl",
        "type": "text",
        "text": "Which users, groups or apps are currently excluded from Conditional Access, and why?",
        "help": "Exclusions are often where access gaps hide.",
        "where": "",
        "src": "Identity"
      },
      {
        "id": "ca.whatif",
        "type": "single",
        "text": "Do you test policy changes with What If and the sign-in logs before turning them on?",
        "help": "",
        "where": "",
        "src": "Workshop",
        "opts": [
          "Always",
          "Sometimes",
          "Never",
          "Don't know"
        ],
        "ref": "https://learn.microsoft.com/en-us/entra/identity/conditional-access/what-if-tool"
      }
    ]
  },
  {
    "id": "data",
    "title": "Unmanaged devices and data",
    "who": "SharePoint / Microsoft 365 administrator",
    "mins": 8,
    "need": "SharePoint admin center access",
    "intro": "What a user on a personal laptop can do with company data.",
    "src": "Workshop",
    "qs": [
      {
        "id": "d.spo",
        "type": "single",
        "text": "What is the SharePoint/OneDrive setting for unmanaged devices?",
        "help": "",
        "where": "SharePoint admin center › Policies › Access control › Unmanaged devices",
        "src": "Workshop",
        "opts": [
          "Allow full access",
          "Allow limited, web-only access",
          "Block access",
          "Don't know"
        ],
        "ref": "https://learn.microsoft.com/en-us/sharepoint/control-access-from-unmanaged-devices"
      },
      {
        "id": "d.actions",
        "type": "multi",
        "text": "On a personal device, which of these can a user do today? (select all that apply)",
        "help": "",
        "where": "",
        "src": "Workshop",
        "opts": [
          "Download files",
          "Print",
          "Sync with the OneDrive client",
          "Use Office desktop apps",
          "Use Teams / Outlook mobile apps",
          "Don't know"
        ],
        "ref": "https://learn.microsoft.com/en-us/sharepoint/control-access-from-unmanaged-devices"
      },
      {
        "id": "d.labels",
        "type": "single",
        "text": "Are sensitivity labels applied to documents and email?",
        "help": "",
        "where": "",
        "src": "WAF SE:03",
        "opts": [
          "Yes, broadly, with automatic labeling",
          "Yes, manually by users",
          "Pilot only",
          "No",
          "Don't know"
        ]
      },
      {
        "id": "d.dlp",
        "type": "single",
        "text": "Are data loss prevention (DLP) policies in place for Microsoft 365?",
        "help": "",
        "where": "",
        "src": "Maturity L5",
        "opts": [
          "Yes",
          "Partially",
          "No",
          "Don't know"
        ]
      },
      {
        "id": "d.crown",
        "type": "text",
        "text": "What data would be most damaging if it left on an unmanaged device?",
        "help": "",
        "where": "",
        "src": "Workshop",
        "ph": "e.g. customer PII, financial reports"
      }
    ]
  },
  {
    "id": "ext",
    "title": "Third-party and external access",
    "who": "Identity administrator + vendor / partner manager",
    "mins": 10,
    "need": "List of key partners and how they connect",
    "intro": "How approved partners get in, and how exceptions are controlled.",
    "src": "Workshop",
    "qs": [
      {
        "id": "x.model",
        "type": "multi",
        "text": "How are external people represented in your tenant? (select all that apply)",
        "help": "",
        "where": "",
        "src": "Workshop",
        "opts": [
          "B2B guest accounts",
          "Internal member accounts created for them",
          "Cross-tenant / multitenant organization",
          "Shared accounts",
          "Don't know"
        ],
        "ref": "https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-guests-mfa-strength"
      },
      {
        "id": "x.partners",
        "type": "text",
        "text": "Which partners need Microsoft 365 access from devices you don't manage, and for what?",
        "help": "",
        "where": "",
        "src": "Workshop",
        "ph": "Partner – business purpose – apps/sites"
      },
      {
        "id": "x.trust",
        "type": "single",
        "text": "Do you trust MFA or device claims from partners' home tenants (cross-tenant access settings)?",
        "help": "",
        "where": "Entra ID › External Identities › Cross-tenant access settings",
        "src": "Workshop",
        "opts": [
          "Yes, MFA and device claims",
          "MFA only",
          "No – partners do MFA in our tenant",
          "Don't know"
        ],
        "ref": "https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-guests-mfa-strength"
      },
      {
        "id": "x.mfa",
        "type": "single",
        "text": "Is MFA required for all external users?",
        "help": "",
        "where": "",
        "src": "Workshop",
        "opts": [
          "Yes",
          "Partially",
          "No",
          "Don't know"
        ],
        "ref": "https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-guests-mfa-strength"
      },
      {
        "id": "x.sponsor",
        "type": "single",
        "text": "Does every external account have a named sponsor and an expiry or review date?",
        "help": "",
        "where": "",
        "src": "Identity",
        "opts": [
          "Yes",
          "Partially",
          "No",
          "Don't know"
        ]
      },
      {
        "id": "x.reviews",
        "type": "single",
        "text": "Do you run recurring access reviews for guests?",
        "help": "",
        "where": "",
        "src": "Identity",
        "opts": [
          "Yes, automated",
          "Manual reviews",
          "No",
          "Don't know"
        ],
        "ref": "https://learn.microsoft.com/en-us/entra/id-governance/access-reviews-overview"
      },
      {
        "id": "x.approve",
        "type": "short",
        "text": "Who approves exceptions for third-party access today?",
        "help": "",
        "where": "",
        "src": "Workshop",
        "ph": "Role or team"
      }
    ]
  },
  {
    "id": "auth",
    "title": "Authentication and MFA",
    "who": "Identity administrator",
    "mins": 12,
    "need": "Authentication methods policy; MFA registration report",
    "intro": "Which sign-in methods are allowed and how strong they are.",
    "src": "Workshop",
    "qs": [
      {
        "id": "a.methods",
        "type": "multi",
        "text": "Which authentication methods are enabled? (select all that apply)",
        "help": "",
        "where": "Entra ID › Authentication methods › Policies",
        "src": "Workshop",
        "opts": [
          "Microsoft Authenticator push",
          "Passkeys (FIDO2) / security keys",
          "Windows Hello for Business",
          "Certificate-based authentication",
          "SMS / voice",
          "OATH tokens",
          "Email one-time passcode",
          "Don't know"
        ],
        "ref": "https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-admin-phish-resistant-mfa"
      },
      {
        "id": "a.emp",
        "type": "single",
        "text": "Share of employees registered for and required to use MFA",
        "help": "",
        "where": "",
        "src": "Workshop",
        "opts": [
          "100%",
          "75–99%",
          "50–74%",
          "< 50%",
          "Don't know"
        ]
      },
      {
        "id": "a.how",
        "type": "single",
        "text": "How is MFA enforced?",
        "help": "",
        "where": "",
        "src": "Workshop",
        "opts": [
          "Conditional Access policies",
          "Security defaults",
          "Per-user MFA",
          "Mixture",
          "Don't know"
        ],
        "ref": "https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-conditional-access-grant"
      },
      {
        "id": "a.strength",
        "type": "single",
        "text": "Do you use authentication strengths in Conditional Access?",
        "help": "",
        "where": "",
        "src": "Workshop",
        "opts": [
          "Yes, including phishing-resistant for sensitive access",
          "Yes, basic",
          "No",
          "Don't know"
        ],
        "ref": "https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-admin-phish-resistant-mfa"
      },
      {
        "id": "a.legacy",
        "type": "single",
        "text": "Is legacy authentication (basic auth) blocked?",
        "help": "",
        "where": "Entra ID › Monitoring & health › Sign-in logs (filter Client app)",
        "src": "Workshop",
        "opts": [
          "Blocked for everyone",
          "Blocked with exceptions",
          "Not blocked",
          "Don't know"
        ],
        "ref": "https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-block-legacy-authentication"
      },
      {
        "id": "a.risk",
        "type": "single",
        "text": "Are sign-in risk or user risk policies (Microsoft Entra ID Protection) in use?",
        "help": "",
        "where": "",
        "src": "Identity",
        "opts": [
          "Yes, enforced",
          "Report-only",
          "No",
          "Don't know"
        ]
      },
      {
        "id": "a.sspr",
        "type": "single",
        "text": "Is self-service password reset enabled with strong verification?",
        "help": "",
        "where": "",
        "src": "Identity",
        "opts": [
          "Yes",
          "Partially",
          "No",
          "Don't know"
        ]
      },
      {
        "id": "a.pain",
        "type": "text",
        "text": "Where do users struggle with sign-in today?",
        "help": "Helps us pick a rollout that people will accept.",
        "where": "",
        "src": "Workshop"
      }
    ]
  },
  {
    "id": "priv",
    "title": "Privileged access",
    "who": "Global / Privileged Role administrator",
    "mins": 10,
    "need": "List of admin role assignments",
    "intro": "Admin accounts are the most valuable target. This section checks how they are protected.",
    "src": "Identity",
    "qs": [
      {
        "id": "pa.ga",
        "type": "single",
        "text": "How many accounts hold the Global Administrator role permanently?",
        "help": "",
        "where": "Entra ID › Roles & admins › Global Administrator",
        "src": "Identity",
        "opts": [
          "1",
          "2–4",
          "5–10",
          "More than 10",
          "Don't know"
        ]
      },
      {
        "id": "pa.pim",
        "type": "single",
        "text": "Is Privileged Identity Management (just-in-time activation) in use?",
        "help": "",
        "where": "",
        "src": "Maturity L2",
        "opts": [
          "Yes, for Entra and Azure roles",
          "Entra roles only",
          "No",
          "Don't know"
        ],
        "ref": "https://learn.microsoft.com/en-us/entra/id-governance/privileged-identity-management/pim-configure"
      },
      {
        "id": "pa.sep",
        "type": "single",
        "text": "Do administrators use separate, cloud-only admin accounts?",
        "help": "",
        "where": "",
        "src": "Identity",
        "opts": [
          "Yes",
          "Partially",
          "No",
          "Don't know"
        ]
      },
      {
        "id": "pa.prmfa",
        "type": "single",
        "text": "Is phishing-resistant MFA required for administrators?",
        "help": "",
        "where": "",
        "src": "Workshop",
        "opts": [
          "Yes",
          "Partially",
          "No",
          "Don't know"
        ],
        "ref": "https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-admin-phish-resistant-mfa"
      },
      {
        "id": "pa.bg",
        "type": "single",
        "text": "Do you have at least two cloud-only emergency access (break-glass) accounts?",
        "help": "",
        "where": "",
        "src": "Workshop",
        "opts": [
          "Yes",
          "Partially",
          "No",
          "Don't know"
        ],
        "ref": "https://learn.microsoft.com/en-us/entra/identity/role-based-access-control/security-emergency-access"
      },
      {
        "id": "pa.bgcfg",
        "type": "multi",
        "text": "For emergency access accounts, which are in place? (select all that apply)",
        "help": "",
        "where": "",
        "src": "Workshop",
        "opts": [
          "Excluded from blocking Conditional Access policies",
          "Phishing-resistant method (FIDO2 / CBA)",
          "Alert on every sign-in",
          "Sign-in tested at least every 90 days",
          "Credentials stored securely in separate locations"
        ],
        "ref": "https://learn.microsoft.com/en-us/entra/identity/role-based-access-control/security-emergency-access",
        "showIf": {
          "q": "pa.bg",
          "in": [
            "Yes",
            "Partially"
          ]
        }
      },
      {
        "id": "pa.reviews",
        "type": "single",
        "text": "Are admin role assignments reviewed on a schedule?",
        "help": "",
        "where": "",
        "src": "Identity",
        "opts": [
          "Yes, with access reviews",
          "Manually",
          "No",
          "Don't know"
        ],
        "ref": "https://learn.microsoft.com/en-us/entra/id-governance/access-reviews-overview"
      },
      {
        "id": "pa.paw",
        "type": "single",
        "text": "Do admins use dedicated or secured workstations for privileged tasks?",
        "help": "",
        "where": "",
        "src": "Identity",
        "opts": [
          "Yes",
          "Partially",
          "No",
          "Don't know"
        ]
      }
    ]
  },
  {
    "id": "life",
    "title": "Identity lifecycle and governance",
    "who": "Identity / HR systems owner",
    "mins": 8,
    "need": "Description of joiner-mover-leaver process",
    "intro": "How identities are created, changed and removed.",
    "src": "Identity",
    "qs": [
      {
        "id": "l.source",
        "type": "single",
        "text": "Where do employee identities come from?",
        "help": "",
        "where": "",
        "src": "Identity",
        "opts": [
          "On-premises AD synced with Entra Connect Sync",
          "On-premises AD synced with Entra Cloud Sync",
          "Cloud-only",
          "HR-driven provisioning",
          "Mixture",
          "Don't know"
        ]
      },
      {
        "id": "l.jml",
        "type": "single",
        "text": "Are joiner, mover and leaver changes automated?",
        "help": "",
        "where": "",
        "src": "Identity",
        "opts": [
          "Fully automated",
          "Partly automated",
          "Manual",
          "Don't know"
        ]
      },
      {
        "id": "l.leaver",
        "type": "single",
        "text": "How quickly is access removed when someone leaves?",
        "help": "",
        "where": "",
        "src": "Identity",
        "opts": [
          "Same day",
          "Within a week",
          "Longer",
          "Don't know"
        ]
      },
      {
        "id": "l.stale",
        "type": "single",
        "text": "Do you regularly find and disable inactive accounts?",
        "help": "",
        "where": "",
        "src": "Maturity L2",
        "opts": [
          "Yes",
          "Partially",
          "No",
          "Don't know"
        ]
      },
      {
        "id": "l.sso",
        "type": "single",
        "text": "Roughly what share of business apps use Microsoft Entra single sign-on?",
        "help": "",
        "where": "",
        "src": "Identity",
        "opts": [
          "Most (> 75%)",
          "Some (25–75%)",
          "Few (< 25%)",
          "Don't know"
        ]
      },
      {
        "id": "l.consent",
        "type": "single",
        "text": "Can users consent to third-party apps on their own?",
        "help": "",
        "where": "Entra ID › Enterprise apps › Consent and permissions",
        "src": "Identity",
        "opts": [
          "No – admin approval required",
          "Only low-risk / verified publishers",
          "Yes",
          "Don't know"
        ]
      }
    ]
  },
  {
    "id": "wl",
    "title": "Workload identities and secrets",
    "who": "Cloud / application platform owner",
    "mins": 8,
    "need": "Inventory of service accounts and app registrations",
    "intro": "Non-human identities: apps, scripts, automation and integrations.",
    "src": "WAF",
    "qs": [
      {
        "id": "w.mi",
        "type": "single",
        "text": "Do apps and automation use managed identities instead of stored credentials where they can?",
        "help": "",
        "where": "",
        "src": "Maturity L1",
        "opts": [
          "Mostly",
          "Sometimes",
          "Rarely",
          "Don't know"
        ]
      },
      {
        "id": "w.svc",
        "type": "single",
        "text": "Are service accounts used in scripts or integrations with user-style passwords?",
        "help": "",
        "where": "",
        "src": "WAF SE:05",
        "opts": [
          "No",
          "A few",
          "Many",
          "Don't know"
        ],
        "ref": "https://learn.microsoft.com/en-us/entra/identity/conditional-access/policy-block-legacy-authentication"
      },
      {
        "id": "w.secrets",
        "type": "single",
        "text": "Where are application secrets, keys and certificates stored?",
        "help": "",
        "where": "",
        "src": "WAF SE:09",
        "opts": [
          "Azure Key Vault or equivalent vault",
          "Mix of vault and config files",
          "Config files / code",
          "Don't know"
        ]
      },
      {
        "id": "w.rotate",
        "type": "single",
        "text": "Are secrets and certificates rotated on a schedule, with an emergency process?",
        "help": "",
        "where": "",
        "src": "WAF SE:09",
        "opts": [
          "Yes",
          "Partially",
          "No",
          "Don't know"
        ]
      },
      {
        "id": "w.owners",
        "type": "single",
        "text": "Does every app registration / service principal have a named owner?",
        "help": "",
        "where": "",
        "src": "Identity",
        "opts": [
          "Yes",
          "Partially",
          "No",
          "Don't know"
        ]
      }
    ]
  },
  {
    "id": "mon",
    "title": "Monitoring and incident response",
    "who": "Security operations",
    "mins": 8,
    "need": "SIEM / logging setup; incident response plan",
    "intro": "Seeing identity attacks and responding to them.",
    "src": "WAF",
    "qs": [
      {
        "id": "m.logs",
        "type": "single",
        "text": "Are Entra sign-in and audit logs sent to a log platform or SIEM?",
        "help": "",
        "where": "",
        "src": "WAF SE:10",
        "opts": [
          "Microsoft Sentinel",
          "Log Analytics only",
          "Another SIEM",
          "Not exported",
          "Don't know"
        ]
      },
      {
        "id": "m.alerts",
        "type": "multi",
        "text": "Which identity events raise alerts today? (select all that apply)",
        "help": "",
        "where": "",
        "src": "WAF SE:10",
        "opts": [
          "Emergency access account sign-in",
          "Privileged role assignment changes",
          "Risky sign-ins / users",
          "Conditional Access policy changes",
          "Mass downloads",
          "Don't know"
        ],
        "ref": "https://learn.microsoft.com/en-us/entra/identity/role-based-access-control/security-emergency-access"
      },
      {
        "id": "m.score",
        "type": "single",
        "text": "Does someone review Microsoft Secure Score or identity recommendations regularly?",
        "help": "",
        "where": "",
        "src": "Identity",
        "opts": [
          "Monthly or more",
          "Occasionally",
          "No",
          "Don't know"
        ]
      },
      {
        "id": "m.ir",
        "type": "single",
        "text": "Is there a documented playbook for a compromised account or admin?",
        "help": "",
        "where": "",
        "src": "WAF SE:12",
        "opts": [
          "Yes, tested",
          "Yes, not tested",
          "No",
          "Don't know"
        ]
      },
      {
        "id": "m.owner",
        "type": "short",
        "text": "Who owns identity incident response (team or role)?",
        "help": "",
        "where": "",
        "src": "WAF SE:12"
      }
    ]
  },
  {
    "id": "waf",
    "title": "Well-Architected security review",
    "who": "Cloud architect + security lead",
    "mins": 15,
    "need": "Knowledge of your Azure and Microsoft 365 security practices",
    "intro": "The 12 recommendations from the Azure Well-Architected Framework security checklist. Rate how well each one describes your environment today.",
    "src": "WAF",
    "qs": [
      {
        "id": "waf.SE01",
        "type": "scale",
        "text": "SE:01 · Security baseline",
        "help": "A security baseline aligned to compliance requirements, industry standards and platform recommendations, measured regularly.",
        "where": "",
        "src": "WAF SE:01",
        "opts": [
          "Not started",
          "Planned",
          "Partially in place",
          "In place",
          "In place and measured",
          "Not applicable",
          "Don't know"
        ],
        "ref": "https://learn.microsoft.com/en-us/azure/well-architected/security/checklist"
      },
      {
        "id": "waf.SE02",
        "type": "scale",
        "text": "SE:02 · Secure development lifecycle",
        "help": "Secure development practices built into the software development lifecycle.",
        "where": "",
        "src": "WAF SE:02",
        "opts": [
          "Not started",
          "Planned",
          "Partially in place",
          "In place",
          "In place and measured",
          "Not applicable",
          "Don't know"
        ],
        "ref": "https://learn.microsoft.com/en-us/azure/well-architected/security/checklist"
      },
      {
        "id": "waf.SE03",
        "type": "scale",
        "text": "SE:03 · Data classification",
        "help": "Sensitivity labels applied consistently to data and systems, and used to set priorities.",
        "where": "",
        "src": "WAF SE:03",
        "opts": [
          "Not started",
          "Planned",
          "Partially in place",
          "In place",
          "In place and measured",
          "Not applicable",
          "Don't know"
        ],
        "ref": "https://learn.microsoft.com/en-us/azure/well-architected/security/checklist"
      },
      {
        "id": "waf.SE04",
        "type": "scale",
        "text": "SE:04 · Segmentation",
        "help": "Deliberate segmentation across networks, roles, workload identities and resource organization.",
        "where": "",
        "src": "WAF SE:04",
        "opts": [
          "Not started",
          "Planned",
          "Partially in place",
          "In place",
          "In place and measured",
          "Not applicable",
          "Don't know"
        ],
        "ref": "https://learn.microsoft.com/en-us/azure/well-architected/security/checklist"
      },
      {
        "id": "waf.SE05",
        "type": "scale",
        "text": "SE:05 · Identity and access management",
        "help": "Strict, conditional and auditable access for users, team members and system components, limited to what is needed.",
        "where": "",
        "src": "WAF SE:05",
        "opts": [
          "Not started",
          "Planned",
          "Partially in place",
          "In place",
          "In place and measured",
          "Not applicable",
          "Don't know"
        ],
        "ref": "https://learn.microsoft.com/en-us/azure/well-architected/security/checklist"
      },
      {
        "id": "waf.SE06",
        "type": "scale",
        "text": "SE:06 · Network controls",
        "help": "Ingress and egress traffic isolated, filtered and controlled at every network boundary.",
        "where": "",
        "src": "WAF SE:06",
        "opts": [
          "Not started",
          "Planned",
          "Partially in place",
          "In place",
          "In place and measured",
          "Not applicable",
          "Don't know"
        ],
        "ref": "https://learn.microsoft.com/en-us/azure/well-architected/security/checklist"
      },
      {
        "id": "waf.SE07",
        "type": "scale",
        "text": "SE:07 · Encryption",
        "help": "Modern encryption for data at rest and in transit, scoped to data classification.",
        "where": "",
        "src": "WAF SE:07",
        "opts": [
          "Not started",
          "Planned",
          "Partially in place",
          "In place",
          "In place and measured",
          "Not applicable",
          "Don't know"
        ],
        "ref": "https://learn.microsoft.com/en-us/azure/well-architected/security/checklist"
      },
      {
        "id": "waf.SE08",
        "type": "scale",
        "text": "SE:08 · Hardening",
        "help": "Unneeded attack surface removed and configurations tightened.",
        "where": "",
        "src": "WAF SE:08",
        "opts": [
          "Not started",
          "Planned",
          "Partially in place",
          "In place",
          "In place and measured",
          "Not applicable",
          "Don't know"
        ],
        "ref": "https://learn.microsoft.com/en-us/azure/well-architected/security/checklist"
      },
      {
        "id": "waf.SE09",
        "type": "scale",
        "text": "SE:09 · Application secrets",
        "help": "Secrets stored securely, access restricted and audited, with regular and emergency rotation.",
        "where": "",
        "src": "WAF SE:09",
        "opts": [
          "Not started",
          "Planned",
          "Partially in place",
          "In place",
          "In place and measured",
          "Not applicable",
          "Don't know"
        ],
        "ref": "https://learn.microsoft.com/en-us/azure/well-architected/security/checklist"
      },
      {
        "id": "waf.SE10",
        "type": "scale",
        "text": "SE:10 · Monitoring and threat detection",
        "help": "Modern threat detection integrated with the platform, feeding alerts into security operations.",
        "where": "",
        "src": "WAF SE:10",
        "opts": [
          "Not started",
          "Planned",
          "Partially in place",
          "In place",
          "In place and measured",
          "Not applicable",
          "Don't know"
        ],
        "ref": "https://learn.microsoft.com/en-us/azure/well-architected/security/checklist"
      },
      {
        "id": "waf.SE11",
        "type": "scale",
        "text": "SE:11 · Security testing",
        "help": "Testing that prevents issues, validates protections and exercises threat detection.",
        "where": "",
        "src": "WAF SE:11",
        "opts": [
          "Not started",
          "Planned",
          "Partially in place",
          "In place",
          "In place and measured",
          "Not applicable",
          "Don't know"
        ],
        "ref": "https://learn.microsoft.com/en-us/azure/well-architected/security/checklist"
      },
      {
        "id": "waf.SE12",
        "type": "scale",
        "text": "SE:12 · Incident response",
        "help": "Tested incident response procedures with a named owner for each procedure.",
        "where": "",
        "src": "WAF SE:12",
        "opts": [
          "Not started",
          "Planned",
          "Partially in place",
          "In place",
          "In place and measured",
          "Not applicable",
          "Don't know"
        ],
        "ref": "https://learn.microsoft.com/en-us/azure/well-architected/security/checklist"
      }
    ]
  },
  {
    "id": "mm",
    "title": "Security maturity self-assessment",
    "who": "Security lead",
    "mins": 10,
    "need": "Overview of your security program",
    "intro": "Based on the five levels of the Well-Architected security maturity model. Tick what is genuinely in place, and we work out an indicative level from that.",
    "src": "Maturity",
    "qs": [
      {
        "id": "mm.L1",
        "type": "multi",
        "text": "Level 1 · Core security: which of these are in place?",
        "help": "",
        "where": "",
        "src": "Maturity L1",
        "noneOption": "None of these controls are implemented",
        "opts": [
          "Security built into development (code reviews, automated scans)",
          "Identity managed by an identity provider such as Microsoft Entra",
          "Access patterns of key identities observed; just-in-time for sensitive human access",
          "Data encrypted at rest",
          "Data encrypted in transit (TLS 1.2 or later)",
          "Application secrets protected in a vault"
        ],
        "ref": "https://learn.microsoft.com/en-us/azure/well-architected/security/maturity-model"
      },
      {
        "id": "mm.L2",
        "type": "multi",
        "text": "Level 2 · Threat prevention: which of these are in place?",
        "help": "",
        "where": "",
        "src": "Maturity L2",
        "noneOption": "None of these controls are implemented",
        "opts": [
          "All changes deployed through standard pipelines",
          "Maintenance and patching plan, including emergency fixes",
          "Data classified by sensitivity",
          "Role-based access and Conditional Access applied with least privilege",
          "Network ingress secured (firewall / WAF)",
          "Attack surface hardened; unused components and accounts removed"
        ],
        "ref": "https://learn.microsoft.com/en-us/azure/well-architected/security/maturity-model"
      },
      {
        "id": "mm.L3",
        "type": "multi",
        "text": "Level 3 · Risk assessment: which of these are in place?",
        "help": "",
        "where": "",
        "src": "Maturity L3",
        "noneOption": "None of these controls are implemented",
        "opts": [
          "Threat modeling in the development lifecycle",
          "Network traffic flows classified",
          "Advanced encryption where required (for example, customer-managed keys)",
          "System auditing of changes and configuration",
          "Incident response plan with named owners"
        ],
        "ref": "https://learn.microsoft.com/en-us/azure/well-architected/security/maturity-model"
      },
      {
        "id": "mm.L4",
        "type": "multi",
        "text": "Level 4 · System hardening: which of these are in place?",
        "help": "",
        "where": "",
        "src": "Maturity L4",
        "noneOption": "None of these controls are implemented",
        "opts": [
          "Security baseline reviewed and refined continuously",
          "Monitoring tuned using production data",
          "Microsegmentation and private networking at the edge",
          "Identity and access configurations regularly audited, including managed identities",
          "Incident response plan refined from real incidents"
        ],
        "ref": "https://learn.microsoft.com/en-us/azure/well-architected/security/maturity-model"
      },
      {
        "id": "mm.L5",
        "type": "multi",
        "text": "Level 5 · Advanced defense: which of these are in place?",
        "help": "",
        "where": "",
        "src": "Maturity L5",
        "noneOption": "None of these controls are implemented",
        "opts": [
          "Specialized protection evaluated (DDoS, automated DLP, confidential computing)",
          "SIEM and SOAR in use (for example, Microsoft Sentinel)",
          "Advanced testing such as penetration tests or attack simulations"
        ],
        "ref": "https://learn.microsoft.com/en-us/azure/well-architected/security/maturity-model"
      },
      {
        "id": "mm.self",
        "type": "single",
        "text": "Overall, which level best describes you today?",
        "help": "",
        "where": "",
        "src": "Maturity",
        "opts": [
          "Level 1 · Core security",
          "Level 2 · Threat prevention",
          "Level 3 · Risk assessment",
          "Level 4 · System hardening",
          "Level 5 · Advanced defense",
          "Below Level 1",
          "Don't know"
        ],
        "ref": "https://learn.microsoft.com/en-us/azure/well-architected/security/maturity-model"
      },
      {
        "id": "mm.target",
        "type": "single",
        "text": "Which level are you aiming for in the next 12 months?",
        "help": "",
        "where": "",
        "src": "Maturity",
        "opts": [
          "Level 1 · Core security",
          "Level 2 · Threat prevention",
          "Level 3 · Risk assessment",
          "Level 4 · System hardening",
          "Level 5 · Advanced defense"
        ],
        "ref": "https://learn.microsoft.com/en-us/azure/well-architected/security/maturity-model"
      }
    ]
  }
], { legacy: true });
