import { catalogFacets, filterCatalog, validateCatalog } from "./catalog.js";

const form = document.getElementById("filters");
const search = document.getElementById("search");
const topic = document.getElementById("topic");
const platform = document.getElementById("platform");
const list = document.getElementById("assessment-list");
const count = document.getElementById("result-count");
const clear = document.getElementById("clear-filters");
const emptyCatalog = document.getElementById("empty-catalog");
const noMatches = document.getElementById("no-matches");
const errorPanel = document.getElementById("catalog-error");
const errorDetail = document.getElementById("catalog-error-detail");
const template = document.getElementById("assessment-card");
let catalog = [];

function populateFilter(control, field) {
  const options = catalogFacets(catalog, field).map((value) => new Option(value, value));
  control.replaceChildren(control.firstElementChild, ...options);
}

function createCard(entry) {
  const card = template.content.cloneNode(true);
  card.querySelector(".card-topic").textContent = entry.topic;
  card.querySelector(".card-title").textContent = entry.title;
  card.querySelector(".card-description").textContent = entry.description;
  card.querySelector(".card-platform").textContent = entry.platform;
  card.querySelector(".card-format").textContent = entry.format;
  card.querySelector(".assessment-link").setAttribute("href", entry.href);
  return card;
}

function render() {
  const results = filterCatalog(catalog, {
    query: search.value,
    topic: topic.value,
    platform: platform.value,
  });

  list.replaceChildren(...results.map(createCard));
  count.textContent = catalog.length
    ? `${results.length} of ${catalog.length} ${catalog.length === 1 ? "assessment" : "assessments"}`
    : "";
  clear.hidden = !search.value && !topic.value && !platform.value;
  emptyCatalog.hidden = catalog.length !== 0;
  noMatches.hidden = catalog.length === 0 || results.length !== 0;
}

async function loadCatalog() {
  form.hidden = true;
  errorPanel.hidden = true;
  emptyCatalog.hidden = true;
  noMatches.hidden = true;
  clear.hidden = true;
  list.replaceChildren();
  count.textContent = "Loading catalog...";

  try {
    const response = await fetch("./assessments.json", { cache: "no-cache" });
    if (!response.ok) {
      throw new Error(`Catalog request failed with HTTP ${response.status}.`);
    }

    catalog = validateCatalog(await response.json());
    populateFilter(topic, "topic");
    populateFilter(platform, "platform");
    form.hidden = catalog.length === 0;
    render();
  } catch (error) {
    console.error("Could not load the assessment catalog.", error);
    count.textContent = "";
    errorDetail.textContent = window.location.protocol === "file:"
      ? "Use a static web server to open this site. Local preview instructions are in the repository README."
      : "Try loading it again. If the problem continues, check assessments.json in the repository.";
    errorPanel.hidden = false;
  }
}

form.addEventListener("submit", (event) => event.preventDefault());
search.addEventListener("input", render);
topic.addEventListener("change", render);
platform.addEventListener("change", render);
clear.addEventListener("click", () => {
  form.reset();
  render();
  search.focus();
});
document.getElementById("retry").addEventListener("click", loadCatalog);

loadCatalog();
