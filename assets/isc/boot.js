(() => {
  const source = document.currentScript.src;
  const main = document.getElementById("isc-main");
  if (!["http:", "https:"].includes(location.protocol)) {
    const heading = document.createElement("h1");
    heading.textContent = "Open through a web server";
    const instructions = document.createElement("p");
    instructions.textContent = "Shared details need the same HTTP(S) address across assessments. Run npm start from the repository folder.";
    const link = document.createElement("a");
    link.href = "http://127.0.0.1:8080/";
    link.textContent = "Open the local preview";
    main.replaceChildren(heading, instructions, link);
    return;
  }
  import(new URL("./runtime.js", source).href).catch((error) => {
    console.error("The assessment application could not be loaded.", error);
    const heading = document.createElement("h1");
    heading.textContent = "The assessment could not be loaded";
    const message = document.createElement("p");
    message.textContent = "Reload the page. If the problem continues, check that the shared application files are available.";
    main.replaceChildren(heading, message);
  });
})();
