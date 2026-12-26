// Serves public/ on a free port for the browser checks.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";
const root = resolve("public");
const types = {
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".html": "text/html",
  ".css": "text/css",
  ".json": "application/json",
  ".png": "image/png",
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
};
export const server = createServer(async (req, res) => {
  const path = resolve(root, "." + (req.url === "/" ? "/index.html" : req.url));
  try {
    if (!path.startsWith(root + sep)) throw Error();
    const body = await readFile(path);
    res
      .writeHead(200, { "content-type": types[extname(path)] || "text/plain" })
      .end(body);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((done) => server.listen(0, "127.0.0.1", done));
