const requiredFields = ["title", "description", "topic", "platform", "format", "href"];
const collator = new Intl.Collator("en", { sensitivity: "base", numeric: true });

function isSafeDestination(href) {
  if (/[\u0000-\u0020\\]/u.test(href) || href.startsWith("/")) {
    return false;
  }

  try {
    const base = new URL("https://catalog.invalid/");
    const destination = new URL(href, base);
    if (destination.protocol !== "https:" || destination.username || destination.password) {
      return false;
    }

    if (/^https:\/\//i.test(href)) {
      return true;
    }

    if (destination.origin !== base.origin || /^[?#]/u.test(href)) {
      return false;
    }

    const pathname = decodeURIComponent(href.split(/[?#]/u)[0]);
    return pathname.length > 0
      && !pathname.split("/").some((part) => part.startsWith(".") && part !== ".")
      && !/[:\\\u0000-\u001f]/u.test(pathname)
      && !pathname.startsWith("/");
  } catch {
    return false;
  }
}

export function validateCatalog(value) {
  if (!Array.isArray(value)) {
    throw new TypeError("The catalog must be an array.");
  }

  const destinations = new Set();
  return value.map((entry, index) => {
    const label = `Catalog entry ${index + 1}`;
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      throw new TypeError(`${label} must be an object.`);
    }

    for (const field of requiredFields) {
      if (typeof entry[field] !== "string" || !entry[field].trim()) {
        throw new TypeError(`${label} needs a non-empty ${field}.`);
      }
    }

    if (!isSafeDestination(entry.href)) {
      throw new TypeError(`${label} needs a repository-relative path or an HTTPS URL without credentials.`);
    }

    if (destinations.has(entry.href)) {
      throw new TypeError(`${label} repeats a destination: ${entry.href}`);
    }
    destinations.add(entry.href);

    if (entry.tags !== undefined
      && (!Array.isArray(entry.tags)
        || entry.tags.some((tag) => typeof tag !== "string" || !tag.trim()))) {
      throw new TypeError(`${label} tags must be an array of non-empty strings.`);
    }

    return { ...entry, tags: entry.tags ?? [] };
  });
}

export function filterCatalog(entries, { query = "", topic = "", platform = "" } = {}) {
  const terms = query.toLowerCase().trim().split(/\s+/u).filter(Boolean);

  return entries.filter((entry) => {
    if ((topic && entry.topic !== topic) || (platform && entry.platform !== platform)) {
      return false;
    }

    const searchable = [
      entry.title,
      entry.description,
      entry.topic,
      entry.platform,
      entry.format,
      ...entry.tags,
    ].join(" ").toLowerCase();
    return terms.every((term) => searchable.includes(term));
  }).sort((left, right) => collator.compare(left.title, right.title));
}

export function catalogFacets(entries, field) {
  return [...new Set(entries.map((entry) => entry[field]))].sort(collator.compare);
}
