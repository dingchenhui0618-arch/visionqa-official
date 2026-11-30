import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const dist = path.join(root, "dist");
fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });
for (const file of ["index.html", "404.html", "og.html", "styles.css", "main.js", "og.png", "robots.txt", "sitemap.xml", "llms.txt", "site.webmanifest"]) {
  const src = path.join(root, file);
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(dist, file));
}
fs.cpSync(path.join(root, "assets"), path.join(dist, "assets"), { recursive: true });
const bytes = (dir) => fs.readdirSync(dir, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? bytes(path.join(dir, e.name)) : fs.statSync(path.join(dir, e.name)).size), 0);
console.log("built dist", (bytes(dist) / 1024 / 1024).toFixed(2) + " MB");
