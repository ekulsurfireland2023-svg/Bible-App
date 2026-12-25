/* Share any paragraph, or a whole section (a heading and everything under it), from the reading sheets. */
(function(){
try{ICP.share='<path d="M12 3v12"/><path d="M7.5 7.5 12 3l4.5 4.5"/><path d="M5 12v6.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V12"/>'}catch{}
const LINK="https://ekulsurfireland2023-svg.github.io/Bible-App/";
const HOSTS=["pnBody","dyBody","serBody","hpBody","aiBody","bkBody","sleepBody"];
const SKIP="button,.shp,#xvBox,.player,.hvctl,.lbtn,input,textarea,select,.chips,nav";
function clean(el){const c=el.cloneNode(true);c.querySelectorAll(".shp,button,svg,.player,video").forEach(x=>x.remove());return (c.innerText||c.textContent||"").replace(/\s+\n/g,"\n").replace(/[ \t]+/g," ").trim()}
function titleFor(el){const sh=el.closest(".sheet,[id$='Sheet']");const t=sh&&sh.querySelector("#pnTitle,h2,.t,.title");const s=t?clean(t):"";return s&&s.length<90?s:""}
function send(text,el){const t=titleFor(el);const out=text+(t?`\n\n— ${t}`:"")+`\n\nShared from The Surfer's Bible\n${LINK}`;try{shareText(out)}catch{try{navigator.clipboard.writeText(out);toast("Copied")}catch{}}}
function btn(label){const b=document.createElement("button");b.type="button";b.className="shp";b.setAttribute("aria-label",label);b.title=label;b.innerHTML=ic("share",15);return b}
function sectionText(h){const lvl=+h.tagName[1]||4;const parts=[clean(h)];let n=h.nextElementSibling;
  while(n){if(/^H[1-6]$/.test(n.tagName)&&(+n.tagName[1])<=lvl)break;if(!n.matches(SKIP)){const t=clean(n);if(t)parts.push(t)}n=n.nextElementSibling}
  return parts.join("\n\n")}
function decorate(host){
  host.querySelectorAll("p,blockquote,li").forEach(el=>{
    if(el.dataset.shp||el.closest(SKIP)||el.querySelector("p,blockquote"))return;
    const t=clean(el);if(t.length<40)return;
    el.dataset.shp=1;const b=btn("Share this paragraph");b.onclick=e=>{e.stopPropagation();e.preventDefault();send(clean(el),el)};el.appendChild(b)});
  host.querySelectorAll("h3,h4").forEach(h=>{
    if(h.dataset.shp||h.closest(SKIP))return;if(sectionText(h)===clean(h))return;h.dataset.shp=1;
    const b=btn("Share this section");b.classList.add("shs");b.onclick=e=>{e.stopPropagation();e.preventDefault();send(sectionText(h),h)};h.appendChild(b)});
}
let tm=0;const queue=new Set();
function later(h){queue.add(h);clearTimeout(tm);tm=setTimeout(()=>{queue.forEach(x=>{try{decorate(x)}catch(e){console.warn(e)}});queue.clear()},120)}
function watch(){HOSTS.forEach(id=>{const h=document.getElementById(id);if(!h||h.__shp)return;h.__shp=1;new MutationObserver(()=>later(h)).observe(h,{childList:true,subtree:true});later(h)})}
const st=document.createElement("style");
st.textContent=`.shp{display:inline-flex;align-items:center;justify-content:center;vertical-align:middle;width:30px;height:26px;margin:-4px 0 -4px 4px;padding:0;border:0;background:none;color:var(--acc,#c9a45c);opacity:.5;cursor:pointer;border-radius:8px;-webkit-tap-highlight-color:transparent}.shp:active{opacity:1;background:color-mix(in srgb,currentColor 14%,transparent)}.shs{opacity:.65}h3 .shp,h4 .shp{margin-left:6px}`;
document.head.appendChild(st);
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",watch);else watch();
setTimeout(watch,1500);
})();
