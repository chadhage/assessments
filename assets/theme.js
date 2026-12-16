(() => {
  const param = new URLSearchParams(window.location.search).get("clawpilotTheme");
  const storageKey = "assessments-theme";
  const validThemes = ["system", "light", "dark"];
  let savedTheme = null;
  let storageUnavailable = false;
  let deviceTheme = null;

  try {
    savedTheme = window.localStorage.getItem(storageKey);
  } catch (error) {
    storageUnavailable = true;
    console.warn("The saved theme could not be read.", error);
  }

  try {
    if (typeof window.matchMedia === "function") {
      deviceTheme = window.matchMedia("(prefers-color-scheme: dark)");
    }
  } catch (error) {
    console.warn("The device theme could not be read; using light appearance.", error);
  }

  let preference = validThemes.includes(param)
    ? param
    : validThemes.includes(savedTheme) ? savedTheme : "system";

  function applyTheme() {
    const theme = preference === "system"
      ? deviceTheme?.matches ? "dark" : "light"
      : preference;
    document.documentElement.setAttribute("data-theme", theme);
  }

  applyTheme();

  if (deviceTheme?.addEventListener) {
    deviceTheme.addEventListener("change", applyTheme);
  } else if (deviceTheme?.addListener) {
    deviceTheme.addListener(applyTheme);
  }

  document.addEventListener("DOMContentLoaded", () => {
    const control = document.getElementById("theme");
    const notice = document.getElementById("theme-notice");
    control.value = preference;
    control.disabled = false;

    function showStorageNotice() {
      notice.textContent = "Your theme could not be saved. It will apply to this visit only.";
      notice.hidden = false;
    }

    if (storageUnavailable) {
      showStorageNotice();
    }

    control.addEventListener("change", () => {
      preference = control.value;
      applyTheme();

      try {
        window.localStorage.setItem(storageKey, preference);
        notice.hidden = true;
      } catch (error) {
        console.warn("The theme preference could not be saved.", error);
        showStorageNotice();
      }
    });
  });
})();
