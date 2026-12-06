import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
const dir = "dist";
function walk(p) {
  return fs
    .readdirSync(p, { withFileTypes: true })
    .flatMap((e) =>
      e.isDirectory() ? walk(path.join(p, e.name)) : [path.join(p, e.name)],
    );
}
const files = walk(dir).filter((f) => !f.endsWith("/sw.js"));
const hash = crypto.createHash("sha256");
for (const file of files) hash.update(fs.readFileSync(file));
const cache = "be-vui-go-" + hash.digest("hex").slice(0, 14);
const urls = files.map((f) => "/" + path.relative(dir, f));
fs.writeFileSync(
  path.join(dir, "sw.js"),
  `
const CACHE=${JSON.stringify(cache)}, FILES=${JSON.stringify(urls)};
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('be-vui-go-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const url=new URL(e.request.url);if(e.request.method!=='GET'||url.origin!==self.location.origin)return;
if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).catch(()=>caches.open(CACHE).then(c=>c.match('/index.html'))));return;}
if(FILES.includes(url.pathname))e.respondWith(caches.open(CACHE).then(c=>c.match(url.pathname)).then(r=>r||fetch(e.request)));});`,
);
