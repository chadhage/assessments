# Assessments

This repo houses all the assessments that I've authored.

These are unofficial assessments for Microsoft technologies, not an official
Microsoft assessment program. Product references do not imply Microsoft
sponsorship, endorsement, or certification. Results are informational and do not
establish compliance or guarantee security.

## Library

The root [microsite](./index.html) lists published assessments with search, topic,
and platform filters. It follows the device appearance by default, falls back to
light when unavailable, and remembers an explicit light or dark choice.

- [Microsoft identity, security & compliance](./identity-security-compliance/microsoft/index.html):
  an instructional gateway to focused reviews, with one shared respondent profile.

## Local preview

With Node.js 22 or later:

```powershell
npm start
```

Open <http://127.0.0.1:8080>. No package installation or build is needed.
Stop the preview with Ctrl+C. To use another port:

```powershell
$env:PORT = "8081"; npm start
```

The preview server binds only to this computer. For hosting, publish the repository
as static files, keeping the directory structure intact. Root and subdirectory
hosting are supported. Open the site through HTTP(S), not directly as a local file.

## GitHub Pages

Published site: <https://chadhage.github.io/assessments/>.

GitHub Pages publishes the repository root from `main`. Updates pushed to that
branch deploy automatically. The [.nojekyll](./.nojekyll) marker disables Jekyll
processing.

## Microsoft ISC collection

The collection opens with instructions, then asks for name, work email,
organization, and an optional business unit. These details are stored once per
browser/site and reused by every assessment in the collection. They can be edited
from the shared header. Optional environment notes are also shared.

Each assessment has its own answers, progress, notes, flags, evidence references,
and exports. Sections provides direct navigation within a review. **Back** returns
to the screen you actually visited previously, including the overview or review
page, rather than the previous numbered question. On a direct question or review
link with no earlier in-app step, Back returns to the assessment overview.
**Continue** and **Skip** still move forward through the questions in order.
Response completion, capability state, and evidence confidence are reported
separately. Nothing scans an environment or sends responses automatically.

The five maturity checklists include a mutually exclusive **None of these controls
are implemented** choice. It records a complete response without adding an
implemented control or changing the existing maturity thresholds.

Use GitHub Pages or the local HTTP preview. Direct `file://` entry pages show
preview instructions: separate local files cannot reliably share browser storage.
Using another browser, device, hostname, or port creates a separate storage area.
This profile is not an authenticated account or an access-control boundary.

The directory convention is:

```text
identity-security-compliance\
  microsoft\
    index.html
    <literal-subtopic>\
      v1\
        index.html
        assets\
          definition.js
```

For example, `ai-discovery-governance\v1` is the first version of that assessment.
Use `v2` for its next revision, then `v3`, and so on. Version numbers are positive
integers, advance per subtopic, and do not reset when the month or year changes.
Instrument IDs and exported revision metadata use the same numbered version.

Earlier date-based URLs remain compatibility redirects to their numbered version,
including question/review fragments. Only the numbered routes appear on the
gateway. Explicit `revisionAliases` in the registry identify these renames; they
are not permission to import responses across different assessment versions.

The earlier `microsoft\20261216-a\index.html` URL remains a compatibility entry:
it opens the collection, or preserves a question/review fragment by forwarding it
to the migrated identity assessment. Existing browser responses under the earlier
generic identity key are copied without deleting the original record.
Saved schema-2 responses under a renamed date-based version are also copied to
the numbered version without removing the source. Existing numbered-version
responses, including an intentional reset, are never replaced by that copy.
Reload older assessment tabs before continuing so they use the new routes.

### Content and shared application

- [Registry](./assets/isc/registry.js): instrument IDs, literal subtopics, revisions,
  card metadata, and current/archived entries.
- [Definition helpers](./assets/isc/definition.js): supported question and field
  shapes. Every revision pins its full instrument ID.
- Each assessment's `assets\definition.js`: sections, questions, branching, and
  requirement mappings.
- [Requirement registry](./coverage/isc-requirements.js): the 13 topics and 51
  baseline criteria, with explicit owning instruments and question IDs.
- [Shared runtime](./assets/isc/runtime.js) and
  [response helpers](./assets/isc/common.js): profile reuse, isolated response
  storage, structured answers, reporting, and exchange.

Entry pages and the public [notices and license page](./legal.html) are generated
from [one template](./assets/isc/page.html) and committed as static HTML. After
changing the registry, page template, revision metadata, [LICENSE](./LICENSE), or
[NOTICE](./NOTICE):

```powershell
npm run build:isc
npm test
```

No dependency installation is required. Previewing committed pages requires no
build. `npm run build:isc -- --check` detects missing or stale generated pages.

Keep old revision entries registered with `archived: true` when superseded so
their URLs and definitions remain usable. Only current revisions appear on the
gateway. Do not silently reinterpret an existing question ID when its meaning
changes.

### Progress files and privacy

Response saves use browser Web Locks and version checks to prevent simultaneous
tabs from overwriting one another. Use a current browser on HTTPS or the local
HTTP preview. If another tab changes the same assessment, a stale save is rejected
and your local edits remain available in that tab. Download **full progress**,
reload, and import the file to merge your unsaved answers with the saved responses.
Resets and imports use the same protection.

Full and changed-response JSON downloads identify the instrument and revision.
Imports compare timestamp instants, including time-zone offsets, retain newer or
equally recent local answers, and report skipped legacy questions. Earlier
schema-1 files are supported in the identity assessment only. Schema-2 files must
match the assessment and numbered version, or an explicitly registered alias for
that same version. Exports always use the numbered version. Cross-version import
needs an explicit, reviewed migration rather than an assumed conversion.

Importing a file from another organization is rejected until the shared details
are reviewed. CSV expands structured inventories into readable field/record rows.
Share actions download files or copy a summary; no recipient is contacted
automatically, and respondent details are not put into navigation URLs.

Keep backups before clearing browser data. Do not commit respondent exports,
credentials, confidential case material, actual supplier reports, or sensitive
evidence. Use sanitized evidence references; browser storage is not a secure
document repository.

## Adding an assessment

1. Add the assessment files under `topic\vendor\subtopic\vN`, starting at `v1`.
2. Add an entry to [assessments.json](./assessments.json).
3. Run `npm test` and check the link in the local preview.

Entry structure (the path below is illustrative; create the destination first):

```json
{
  "title": "Privileged access review",
  "description": "Review role assignments and administrative access boundaries.",
  "topic": "Identity",
  "platform": "Microsoft",
  "format": "Guide",
  "href": "identity-security-compliance/microsoft/privileged-access/v1/index.html",
  "tags": ["roles", "permissions"]
}
```

All fields except `tags` are required. Use a short description of what the
assessment checks. `format` tells readers what will open, such as a web app, guide,
script, or workbook. Keep scope, prerequisites, permissions, and any configuration
changes documented with the assessment itself.

Use a URL-encoded path relative to the repository root, without a leading slash,
or an absolute HTTPS URL. Local folder links need an `index.html`. Do not link
outside the repository with `..`. Each destination must be unique.

Topics and platforms populate automatically from the catalog. Entries sort by
title; search includes descriptions, topics, platforms, formats, and tags. An
invalid catalog displays an error rather than a partial or misleading list.

## Checks

```powershell
npm test
```

Tests cover combined search and filters, catalog validation, local destinations,
theme detection and persistence, shared-profile reuse, legacy migration, isolated
response storage, structured validation, JSON/CSV exchange, coverage mappings,
generated assessment routes, and public license/notice content.

## License and notices

Copyright (c) 2026 Microsoft Corporation. Original project code is licensed under the
[MIT License](./LICENSE).

[NOTICE](./NOTICE) contains the unofficial-project disclaimer and Microsoft
trademark attribution. Microsoft and other referenced product names remain the
property of their respective owners. The project license does not grant Microsoft
trademark rights; see the
[Microsoft Trademark and Brand Guidelines](https://www.microsoft.com/en-us/legal/intellectualproperty/trademarks).
