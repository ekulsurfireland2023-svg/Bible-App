/* Works out every sentence the app can read aloud, in priority order, and lists the ones not yet recorded.
   Usage: node prepare.mjs <audio branch folder> <voice> <out todo.json> */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { preKey, sents, sayClean, stripTags } from "./common.mjs";

const [AUDIO, VOICE, OUTF] = process.argv.slice(2);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../..");
const WWW = path.join(ROOT, "www");
const order = [], seen = new Set();
const add = t => { for (const s of sents(t)) { if (s.length > 700 || !/[A-Za-z]/.test(s)) continue; const k = preKey(s); if (!seen.has(k)) { seen.add(k); order.push({ t: s, k }) } } };
const addText = t => { if (typeof t !== "string" || t.length < 12 || !/\s/.test(t) || /^https?:/.test(t)) return; const c = stripTags(t); add(c); add(sayClean(c)) };
const walk = (v, d = 0) => { if (d > 12 || v == null) return; if (typeof v === "string") return addText(v); if (Array.isArray(v)) return v.forEach(x => walk(x, d + 1)); if (typeof v === "object") for (const k in v) walk(v[k], d + 1) };
function loadFiles(files) {
  const win = {}; const ctx = vm.createContext({ window: win, console, document: { addEventListener() { } }, navigator: { userAgent: "" }, localStorage: { getItem() { return null }, setItem() { } } });
  for (const f of files) { try { vm.runInContext(fs.readFileSync(f, "utf8"), ctx, { filename: f, timeout: 5000 }) } catch (e) { console.log("skipped", path.basename(f), e.message) } }
  return Object.assign({}, win, Object.fromEntries(Object.keys(ctx).filter(k => !["window", "console", "document", "navigator", "localStorage"].includes(k)).map(k => [k, ctx[k]])));
}

/* 1. sleep stories (paragraphs exactly as the sleep player reads them) */
const storyFiles = fs.readdirSync(WWW).filter(f => /^stories\d+\.js$/.test(f)).sort().map(f => path.join(WWW, f));
for (const s of loadFiles(storyFiles).STORIES || []) { add(s.t); for (const p of s.p) add(p.replace(/^~/, "")) }
const nStories = order.length;
/* 2. everything else written into the app: studies, sermons, morning/afternoon, guides, help, notes */
const other = fs.readdirSync(WWW).filter(f => f.endsWith(".js") && f !== "sw.js" && !/^stories\d+\.js$/.test(f)).map(f => path.join(WWW, f))
  .concat(fs.readdirSync(path.join(WWW, "study")).filter(f => f.endsWith(".js")).map(f => path.join(WWW, "study", f)));
walk(loadFiles(other));
const html = fs.readFileSync(path.join(WWW, "index.html"), "utf8");
for (const m of html.matchAll(/"([^"\\]{30,}?)"/g)) if (/[a-z]{3,} [a-z]{3,}/.test(m[1]) && !/[{}<>=;]|https?:/.test(m[1])) addText(m[1]);
const nContent = order.length;
/* 3. the Bible (World English Bible, the app's default), favourite books first */
const B = JSON.parse(html.match(/const B=(\[\[[\s\S]*?\]\]);/)[1]);
const first = ["PSA", "JHN", "MAT", "MRK", "LUK", "PRO", "ROM", "GEN", "ISA", "EPH", "PHP", "ACT", "1CO", "HEB", "JAS", "1JN", "REV"];
const books = [...first.map(c => B.find(b => b[0] === c)).filter(Boolean), ...B.filter(b => !first.includes(b[0]))];
const cacheF = path.join(AUDIO, "bible", "web.json");
const bible = fs.existsSync(cacheF) ? JSON.parse(fs.readFileSync(cacheF, "utf8")) : {};
let fetched = 0;
for (const [code, , n] of books) for (let c = 1; c <= n; c++) {
  const key = code + "." + c;
  if (!bible[key]) {
    for (let t = 0; t < 6; t++) {
      try { const r = await fetch(`https://bible-api.com/data/web/${code}/${c}`); if (r.status === 429) { await new Promise(z => setTimeout(z, 15000)); continue } if (!r.ok) break; const j = await r.json(); bible[key] = (j.verses || []).map(x => x.text.replace(/\s+/g, " ").trim()); break }
      catch { await new Promise(z => setTimeout(z, 5000)) }
    }
    fetched++; await new Promise(z => setTimeout(z, 2100));
  }
  if (bible[key]) add(bible[key].join(" "));
}
fs.mkdirSync(path.dirname(cacheF), { recursive: true }); fs.writeFileSync(cacheF, JSON.stringify(bible));
/* what is already recorded */
const have = new Set();
const vdir = path.join(AUDIO, VOICE);
const listF = path.join(AUDIO, "have.txt");
if (fs.existsSync(listF)) for (const l of fs.readFileSync(listF, "utf8").split("\n")) { const m = l.match(/([^/]+)\.mp3$/); if (m) have.add(m[1]) }
const todo = order.filter(x => !have.has(x.k));
fs.writeFileSync(OUTF, JSON.stringify(todo));
fs.writeFileSync(path.join(AUDIO, "all-keys.json"), JSON.stringify(order.map(x => x.k)));
console.log(`sentences: ${nStories} stories, ${nContent - nStories} other content, ${order.length - nContent} Bible (${fetched} chapters downloaded). Already recorded ${order.length - todo.length}, to do ${todo.length}`);
