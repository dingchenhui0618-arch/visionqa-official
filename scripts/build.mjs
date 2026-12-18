import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const root = path.resolve(import.meta.dirname, "..");
const dist = path.join(root, "dist");
fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });
for (const file of ["index.html", "404.html", "og.html", "styles.css", "main.js", "og.png", "robots.txt", "sitemap.xml", "llms.txt", "site.webmanifest", "44e921ef38ca13d5a3292f230bda8c67.txt", "google3a2a13981e4e8e40.html"]) {
  const src = path.join(root, file);
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(dist, file));
}
fs.cpSync(path.join(root, "assets"), path.join(dist, "assets"), { recursive: true });

// 二级页面：pages/x.html -> /x/index.html（目录式 URL，nginx 的 $uri/ + index 直接命中）
for (const [src2, out] of [["pages/docs.html", "docs/index.html"], ["pages/survey.html", "survey/index.html"], ["pages/compliance.html", "compliance/index.html"]]) {
  const from = path.join(root, src2);
  if (!fs.existsSync(from)) continue;
  fs.mkdirSync(path.dirname(path.join(dist, out)), { recursive: true });
  fs.copyFileSync(from, path.join(dist, out));
}

// nginx 给静态资源发的是 30 天 immutable 缓存，改完样式/脚本必须换 URL，
// 否则用户浏览器会一直跑旧 bundle（旧的联系表会劫持滚轮，页面就卡在第二屏）。
const version = (file) =>
  crypto.createHash("sha256").update(fs.readFileSync(path.join(dist, file))).digest("hex").slice(0, 10);
const assets = {
  "/styles.css": version("styles.css"),
  "/main.js": version("main.js"),
  "/assets/contact-sheet.js": version("assets/contact-sheet.js"),
  "/assets/about-morph.js": version("assets/about-morph.js"),
};
// The workbench is split by scene. Invalidate browser caches independently.
for (const group of ["studio", "origin"]) {
  for (const file of fs.readdirSync(path.join(dist, "assets", group))) {
    if (!/\.(css|js)$/.test(file)) continue;
    const url = "assets/" + group + "/" + file;
    assets["/" + url] = version(url);
  }
}
for (const page of ["index.html", "404.html", "og.html", "docs/index.html", "survey/index.html", "compliance/index.html"]) {
  const file = path.join(dist, page);
  if (!fs.existsSync(file)) continue;
  let html = fs.readFileSync(file, "utf8");
  for (const [url, hash] of Object.entries(assets)) {
    html = html.split(url + '"').join(url + "?v=" + hash + '"');
  }
  fs.writeFileSync(file, html);
}
console.log("asset versions", JSON.stringify(assets));

const bytes = (dir) => fs.readdirSync(dir, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? bytes(path.join(dir, e.name)) : fs.statSync(path.join(dir, e.name)).size), 0);
console.log("built dist", (bytes(dist) / 1024 / 1024).toFixed(2) + " MB");
