import { createServer } from "node:http";
import { readFile, realpath, stat } from "node:fs/promises";
import { extname, isAbsolute, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = await realpath(fileURLToPath(new URL("../", import.meta.url)));
const port = Number(process.env.PORT ?? 8080);
const contentTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".pdf": "application/pdf",
  ".md": "text/plain; charset=utf-8",
};

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535.");
}

function isInsideRoot(path) {
  const remainder = relative(root, path);
  return remainder !== ".." && !remainder.startsWith(`..${sep}`) && !isAbsolute(remainder);
}

const server = createServer(async (request, response) => {
  const reply = (status, message) => {
    response.writeHead(status, { "Content-Type": "text/plain; charset=utf-8" });
    response.end(request.method === "HEAD" ? undefined : message);
  };

  if (request.method !== "GET" && request.method !== "HEAD") {
    response.setHeader("Allow", "GET, HEAD");
    reply(405, "Method not allowed.");
    return;
  }

  let pathname;
  let requestUrl;
  try {
    requestUrl = new URL(request.url, "http://localhost");
    pathname = decodeURIComponent(requestUrl.pathname);
  } catch (error) {
    console.warn("Invalid preview request URL.", error.message);
    reply(400, "Invalid URL.");
    return;
  }

  if (pathname.split("/").some((part) => part.startsWith("."))
    || /[\\:\u0000-\u001f]/u.test(pathname)) {
    reply(403, "This path is not available.");
    return;
  }

  try {
    let path = resolve(root, `.${pathname}`);
    if (!isInsideRoot(path)) {
      reply(403, "This path is not available.");
      return;
    }
    if ((await stat(path)).isDirectory()) {
      if (!requestUrl.pathname.endsWith("/")) {
        response.writeHead(308, {
          Location: `${requestUrl.pathname.replace(/^\/+/u, "/")}/${requestUrl.search}`,
        });
        response.end();
        return;
      }
      path = resolve(path, "index.html");
    }
    path = await realpath(path);
    if (!isInsideRoot(path)) {
      reply(403, "This path is not available.");
      return;
    }
    const content = await readFile(path);
    response.writeHead(200, {
      "Content-Type": contentTypes[extname(path).toLowerCase()] ?? "application/octet-stream",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    });
    response.end(request.method === "HEAD" ? undefined : content);
  } catch (error) {
    if (error.code === "ENOENT" || error.code === "ENOTDIR") {
      reply(404, "File not found.");
      return;
    }
    console.error("Could not serve the preview request.", error);
    reply(500, "Could not read the requested file.");
  }
});

server.on("error", (error) => {
  console.error("Could not start the preview server.", error);
  process.exitCode = 1;
});

server.listen(port, "127.0.0.1", () => {
  console.info(`Assessment library: http://127.0.0.1:${port}`);
  console.info("Local preview only. Press Ctrl+C to stop.");
});
