const HISTORY_KEY = "iscAssessmentNavigation";

export function createAssessmentNavigation(browser, instrumentId, renderOverview) {
  const { history, location } = browser;

  function currentEntry() {
    const entry = history.state?.[HISTORY_KEY];
    return entry?.instrumentId === instrumentId && entry.href === location.href
      && typeof entry.hasPrevious === "boolean" ? entry : null;
  }

  function mark(hasPrevious, href = location.href) {
    const state = history.state;
    history.replaceState({
      ...(state && typeof state === "object" && !Array.isArray(state) ? state : {}),
      [HISTORY_KEY]: { instrumentId, href, hasPrevious },
    }, "", href);
  }

  if (!currentEntry()) mark(false);

  return {
    visit() {
      if (!currentEntry()) mark(true);
    },
    back() {
      if (currentEntry()?.hasPrevious) {
        history.back();
      } else {
        const overview = new URL(location.href);
        overview.hash = "";
        mark(false, overview.href);
        renderOverview();
      }
    },
  };
}
