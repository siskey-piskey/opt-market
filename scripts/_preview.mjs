// ВРЕМЕННЫЙ локальный сервер прод-сборки: отдаёт out/ под префиксом /opt-market
// (basePath из next.config.mjs), как на GitHub Pages. Удаляется по команде «стоп».
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "out");
const BASE = "/opt-market";
const PORT = Number(process.env.PORT || 3000);

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
};

async function isFile(p) {
  try {
    return (await stat(p)).isFile();
  } catch {
    return false;
  }
}

function send(res, status, type, body) {
  res.writeHead(status, { "Content-Type": type });
  res.end(body);
}

const server = createServer(async (req, res) => {
  const raw = decodeURIComponent((req.url || "/").split("?")[0]);

  if (raw === "/") {
    res.writeHead(302, { Location: BASE + "/" });
    return res.end();
  }
  if (!raw.startsWith(BASE)) {
    return send(res, 404, "text/plain; charset=utf-8", "404");
  }

  const safe = path.normalize(raw.slice(BASE.length)).replace(/^[/\\]+/, "");
  if (safe.split(/[/\\]/).includes("..")) {
    return send(res, 403, "text/plain; charset=utf-8", "403");
  }

  let file = safe === "" ? path.join(OUT, "index.html") : path.join(OUT, safe);
  if (safe.endsWith("/")) file = path.join(file, "index.html");

  let found = (await isFile(file)) ? file : null;
  if (!found && !path.extname(file)) {
    const withHtml = file + ".html";
    if (await isFile(withHtml)) found = withHtml;
  }
  if (!found) {
    const idx = path.join(file, "index.html");
    if (await isFile(idx)) found = idx;
  }
  if (!found) {
    const notFound = path.join(OUT, "404.html");
    if (await isFile(notFound)) {
      return send(res, 404, TYPES[".html"], await readFile(notFound));
    }
    return send(res, 404, "text/plain; charset=utf-8", "404");
  }

  send(res, 200, TYPES[path.extname(found)] || "application/octet-stream", await readFile(found));
});

server.listen(PORT, () => {
  console.log(`ОПТ-МАРКЕТ (prod preview): http://localhost:${PORT}${BASE}/`);
});
