# Assessments

This repo houses all the assessments that I've authored.

## Library

The root [microsite](./index.html) lists published assessments with search, topic,
and platform filters. It follows the device appearance by default, falls back to
light when unavailable, and remembers an explicit light or dark choice.

- [Identity & security check-in](./identity-security-compliance/microsoft/20261216-a/index.html):
  Microsoft Entra, Microsoft 365, device access, authentication, and security maturity.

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

## Adding an assessment

1. Add the assessment files under the appropriate topic and platform folder.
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
  "href": "identity-security-and-compliance/microsoft/access-review/index.html",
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
and theme detection, fallback, persistence, and device changes.