/* Shared by the recorder and kept identical to the copies in www/index.html (preKey, sents). */
export function preKey(t) { let x = 0x811c9dc5; for (let i = 0; i < t.length; i++) { x ^= t.charCodeAt(i); x = Math.imul(x, 0x01000193) >>> 0 } return x.toString(36) + "-" + t.length.toString(36) }
export function sents(text) { const out = []; for (let u of String(text).split(/\s*\.\.\.\s*/)) { u = u.replace(/\s+/g, " ").trim(); if (!u) continue; for (let s of (u.match(/[^.!?]+(?:[.!?]+["”’')\]]*)?/g) || [])) { s = s.trim(); if (s) out.push(s) } } return out }
/* the app's own cleanup for AI and study text */
export function sayClean(t) { return t.replace(/```[\s\S]*?```/g, "").replace(/^#+\s*(.*)$/gm, "$1.").replace(/\*+|_{2,}|`/g, "").replace(/^\s*[-•]\s+/gm, "").replace(/^\s*\d+\.\s+/gm, "").replace(/\[(.*?)\]\(.*?\)/g, "$1").replace(/\n{2,}/g, " ... ").replace(/\n/g, " ").replace(/\.\.\s*$/, ".") }
export const stripTags = t => t.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&rsquo;/g, "’").replace(/&lsquo;/g, "‘").replace(/&ldquo;/g, "“").replace(/&rdquo;/g, "”").replace(/&mdash;/g, "—").replace(/&ndash;/g, "–");
