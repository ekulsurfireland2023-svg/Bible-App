/* Writes the lookup files the app reads: <voice>/index/<first character>.json
   Usage: node index.mjs <audio branch folder> <voice> */
import fs from "node:fs";
import path from "node:path";
const [AUDIO, VOICE] = process.argv.slice(2);
const keys = new Set();
const listF = path.join(AUDIO, "have.txt");
if (fs.existsSync(listF)) for (const l of fs.readFileSync(listF, "utf8").split("\n")) { const m = l.match(/([^/]+)\.mp3$/); if (m) keys.add(m[1]) }
const vdir = path.join(AUDIO, VOICE);
if (fs.existsSync(vdir)) for (const f of fs.readdirSync(vdir)) if (f.endsWith(".mp3")) keys.add(f.slice(0, -4));
const shards = {};
for (const k of keys) (shards[k[0]] ||= []).push(k);
fs.mkdirSync(path.join(vdir, "index"), { recursive: true });
for (const c in shards) fs.writeFileSync(path.join(vdir, "index", c + ".json"), JSON.stringify(shards[c].sort()));
let total = 0; try { total = JSON.parse(fs.readFileSync(path.join(AUDIO, "all-keys.json"), "utf8")).length } catch { }
fs.writeFileSync(path.join(vdir, "status.json"), JSON.stringify({ voice: VOICE, recorded: keys.size, total, updated: new Date().toISOString() }));
console.log(`${keys.size} of ${total} sentences recorded`);
