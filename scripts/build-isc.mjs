import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { assessments, TOPIC, VENDOR, LEGACY_INSTRUMENT_ID } from "../assets/isc/registry.js";
import { validateDefinition } from "../assets/isc/definition.js";

const root = fileURLToPath(new URL("../", import.meta.url));
const template = (await readFile(new URL("../assets/isc/page.html", import.meta.url), "utf8")).replaceAll("\r\n", "\n");
const license = (await readFile(new URL("../LICENSE", import.meta.url), "utf8")).replaceAll("\r\n", "\n");
const notice = (await readFile(new URL("../NOTICE", import.meta.url), "utf8")).replaceAll("\r\n", "\n");
const copyright = license.match(/^Copyright \(c\) (.+)$/mu)?.[1];
if (!copyright) throw new Error("LICENSE must include a copyright notice.");
const check = process.argv.includes("--check");
const output = [];
const escape = (text) => String(text).replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const pathFor = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const relativeUrl = (from, to) => relative(dirname(from), to).split(sep).join("/");

async function page(path, settings) {
  const target = pathFor(path);
  const relativeRoot = relativeUrl(target, root);
  const prefix = relativeRoot ? `${relativeRoot}/` : "./";
  const values = {
    ROOT: prefix, TITLE: settings.title, DESCRIPTION: settings.description,
    INSTRUMENT_ID: settings.instrumentId ?? "",
    PAGE_KIND: settings.kind ?? (settings.redirect ? "redirect" : settings.instrumentId ? "assessment" : "hub"),
    COPYRIGHT: copyright,
    APP_SCRIPT: settings.kind === "legal" ? ""
      : `<script defer src="${escape(prefix)}assets/isc/${settings.redirect ? "redirect.js" : "boot.js"}"></script>`,
    MAIN_CONTENT: settings.content ?? '<p>Loading assessment...</p>\n      <noscript><p>JavaScript is required for the questionnaire. Shared details and saved responses use this browser\'s storage.</p></noscript>',
    REDIRECT: settings.redirect ? relativeUrl(target, pathFor(settings.redirect)) : "",
    IDENTITY: settings.identity ? relativeUrl(target, pathFor(settings.identity)) : "",
  };
  let html = template;
  if (!values.APP_SCRIPT) html = html.replace(/^[ \t]*\{\{APP_SCRIPT\}\}\n/mu, "");
  for (const [key, value] of Object.entries(values)) {
    html = html.replaceAll(`{{${key}}}`, ["APP_SCRIPT", "MAIN_CONTENT"].includes(key) ? value : escape(value));
  }
  if (/\{\{[A-Z_]+\}\}/u.test(html)) throw new Error(`Unresolved page template value: ${path}`);
  if (check) {
    const existing = await readFile(target, "utf8");
    if (existing.replaceAll("\r\n", "\n") !== html) throw new Error(`Generated page is stale: ${path}. Run npm run build:isc.`);
  } else {
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, html, "utf8");
  }
  output.push(path);
}

const hub = `${TOPIC}/${VENDOR}/index.html`;
await page("legal.html", {
  title: "Notices and license",
  description: "Unofficial-project disclaimer, Microsoft trademark attribution, and the MIT License.",
  kind: "legal",
  content: `<article class="legal-document">
        <div class="page-heading">
          <p class="eyebrow">Project information</p>
          <h1>Notices and license</h1>
          <p class="lede">Unofficial assessment tools for Microsoft technologies.</p>
        </div>
        <section aria-labelledby="notice-title">
          <h2 id="notice-title">Project notice</h2>
          <pre class="notice-text">${escape(notice)}</pre>
          <p><a href="https://www.microsoft.com/en-us/legal/intellectualproperty/trademarks">Microsoft Trademark and Brand Guidelines</a></p>
        </section>
        <section id="license" aria-labelledby="license-title">
          <h2 id="license-title">License terms</h2>
          <pre class="license-text">${escape(license)}</pre>
          <nav class="footer-links" aria-label="Download legal text">
            <a href="./LICENSE" download="LICENSE">License text</a>
            <a href="./NOTICE" download="NOTICE">Notice text</a>
          </nav>
        </section>
      </article>`,
});
await page(hub, {
  title: "Identity, security & compliance",
  description: "Choose a Microsoft assessment, record shared details once, and keep each review's responses separate.",
});
for (const entry of assessments) {
  if (!/^v[1-9]\d*$/u.test(entry.revision)) throw new Error(`Invalid numbered version: ${entry.revision}`);
  const location = `${TOPIC}/${VENDOR}/${entry.subtopic}/${entry.revision}`;
  const definition = validateDefinition((await import(new URL(`../${location}/assets/definition.js`, import.meta.url))).default);
  if (definition.id !== entry.id) throw new Error(`Definition revision mismatch: ${location}`);
  await page(`${location}/index.html`, { title: definition.title, description: definition.description, instrumentId: definition.id });
  for (const alias of entry.revisionAliases) {
    if (!/^\d{4}(0[1-9]|1[0-2])-[a-z]+$/u.test(alias)) throw new Error(`Invalid legacy revision alias: ${alias}`);
    await page(`${TOPIC}/${VENDOR}/${entry.subtopic}/${alias}/index.html`, {
      title: definition.title, description: `This assessment now uses version ${entry.revision}.`,
      redirect: `${location}/index.html`, identity: `${location}/index.html`,
    });
  }
}
const original = assessments.find((entry) => entry.id === LEGACY_INSTRUMENT_ID);
await page(`${TOPIC}/${VENDOR}/20261216-a/index.html`, {
  title: "Identity, security & compliance", description: "This assessment has moved into the Microsoft collection.",
  redirect: hub, identity: `${TOPIC}/${VENDOR}/${original.subtopic}/${original.revision}/index.html`,
});
await page(`${TOPIC}/index.html`, {
  title: "Identity, security & compliance", description: "Open the Microsoft assessment collection.", redirect: hub,
});
console.info(`${check ? "Verified" : "Generated"} ${output.length} site entry pages.`);
