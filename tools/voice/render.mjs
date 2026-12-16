/* Records one share of the sentences in the natural voice (Kokoro, open source, no key).
   Usage: node render.mjs <todo.json> <shard> <shards> <voice> <minutes budget> <out folder> */
import { KokoroTTS } from "kokoro-js";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const [TODO, SH, NSH, VOICE, MIN, OUT] = process.argv.slice(2);
const T0 = Date.now(), BUDGET = +MIN * 60e3;
fs.mkdirSync(OUT, { recursive: true });
const mine = JSON.parse(fs.readFileSync(TODO, "utf8")).filter((_, i) => i % +NSH === +SH);
console.log(`shard ${SH}: ${mine.length} sentences`);
if (!mine.length) process.exit(0);

function wav(f32, sr) {
  const b = Buffer.alloc(44 + f32.length * 2);
  b.write("RIFF", 0); b.writeUInt32LE(36 + f32.length * 2, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(f32.length * 2, 40);
  for (let i = 0; i < f32.length; i++) { const s = Math.max(-1, Math.min(1, f32[i])); b.writeInt16LE(Math.round(s < 0 ? s * 32768 : s * 32767), 44 + i * 2) }
  return b;
}
/* very long sentences are spoken in pieces at commas/semicolons and joined */
function pieces(t, max = 280) {
  if (t.length <= max) return [t];
  const parts = t.split(/(?<=[,;:])\s+/); const out = []; let cur = "";
  for (const p of parts) { if (cur && (cur + " " + p).length > max) { out.push(cur); cur = p } else cur = cur ? cur + " " + p : p }
  if (cur) out.push(cur); return out;
}

const tts = await KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", { dtype: "fp32", device: "cpu" });
let n = 0, secs = 0;
for (const { t, k } of mine) {
  if (Date.now() - T0 > BUDGET) { console.log("time budget reached; the rest is done on the next run"); break }
  try {
    const bufs = []; let sr = 24000;
    for (const p of pieces(t)) { const a = await tts.generate(p, { voice: VOICE, speed: 1 }); sr = a.sampling_rate || 24000; bufs.push(a.audio, new Float32Array(Math.round(sr * 0.12))) }
    bufs.push(new Float32Array(Math.round(sr * 0.22))); /* natural breath after each sentence */
    const len = bufs.reduce((s, x) => s + x.length, 0), all = new Float32Array(len); let o = 0;
    for (const x of bufs) { all.set(x, o); o += x.length }
    const tmp = path.join(OUT, `_tmp${SH}.wav`); fs.writeFileSync(tmp, wav(all, sr));
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", tmp, "-ac", "1", "-ar", "24000", "-b:a", "48k", path.join(OUT, k + ".mp3")]);
    fs.unlinkSync(tmp); n++; secs += len / sr;
  } catch (e) { console.log("failed:", t.slice(0, 60), e.message) }
  if (n && n % 200 === 0) console.log(`${n}/${mine.length} recorded, ${(secs / 3600).toFixed(1)} h audio, ${((Date.now() - T0) / 60e3).toFixed(0)} min`);
}
console.log(`shard ${SH} done this run: ${n} sentences, ${(secs / 3600).toFixed(1)} h of audio`);
