(() => {
  const main = document.getElementById("isc-main");
  if (!["http:", "https:"].includes(location.protocol)) {
    const heading = document.createElement("h1");
    heading.textContent = "Open through a web server";
    const instructions = document.createElement("p");
    instructions.textContent = "Run npm start from the repository folder, then open http://127.0.0.1:8080/. Shared details need the same HTTP(S) address across assessments.";
    main.replaceChildren(heading, instructions);
    if (document.body.dataset.identity) {
      const backup = document.createElement("button");
      backup.type = "button";
      backup.className = "button";
      backup.textContent = "Download earlier browser progress";
      const feedback = document.createElement("p");
      feedback.setAttribute("role", "status");
      backup.addEventListener("click", () => {
        try {
          const raw = localStorage.getItem("msft-identity-assessment-v1");
          if (!raw) {
            feedback.textContent = "No earlier responses were found for this local file. Use the browser and site address where you completed the review.";
            return;
          }
          const saved = JSON.parse(raw);
          if (!saved || typeof saved.answers !== "object" || Array.isArray(saved.answers)) throw new Error("The earlier responses are not in a recognized format.");
          const pack = {
            app: "Microsoft Identity & Security Assessment", schema: 1, assessmentId: saved.id,
            kind: "full", exportedAt: new Date().toISOString(), exportedBy: saved.me,
            owners: saved.owners, answers: saved.answers,
          };
          const url = URL.createObjectURL(new Blob([JSON.stringify(pack, null, 2)], { type: "application/json" }));
          const link = document.createElement("a");
          link.href = url;
          link.download = "identity-legacy-progress.json";
          document.body.append(link);
          link.click();
          link.remove();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
          feedback.textContent = "Progress downloaded. Import this file into Identity & access on the HTTP(S) site. The original browser record was retained.";
        } catch (error) {
          console.error("Earlier local progress could not be exported.", error);
          feedback.textContent = `Progress could not be exported: ${error.message}`;
        }
      });
      main.append(backup, feedback);
    }
    return;
  }
  const path = location.hash && document.body.dataset.identity
    ? document.body.dataset.identity : document.body.dataset.redirect;
  if (!path) {
    main.textContent = "The destination is missing. Return to the assessment library.";
    console.error("The assessment redirect has no destination.");
    return;
  }
  const target = new URL(path, location.href);
  if (target.origin !== location.origin) {
    main.textContent = "The assessment destination must be on this site.";
    console.error("The assessment redirect rejected a different origin.");
    return;
  }
  if (location.hash && document.body.dataset.identity) target.hash = location.hash;
  location.replace(target.href);
})();
