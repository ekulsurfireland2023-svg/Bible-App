/* Visual layer: living sky, section artwork, book tiles, progress rings, chapter ornaments. Pure SVG so it stays sharp at any resolution. */
(function(){
const NS='xmlns="http://www.w3.org/2000/svg"';
let uid=0;const U=()=>"a"+(++uid);

/* ---------- progress ring ---------- */
window.artRing=function(frac,size,label){size=size||56;const r=size/2-5,c=2*Math.PI*r,f=Math.max(0,Math.min(1,frac||0)),g=U();
  return `<svg ${NS} viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3d79a"/><stop offset="1" stop-color="#c9973f"/></linearGradient></defs>
  <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="currentColor" stroke-opacity=".14" stroke-width="5"/>
  <circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="url(#${g})" stroke-width="5" stroke-linecap="round" stroke-dasharray="${(c*f).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 ${size/2} ${size/2})"/>
  ${label!=null?`<text x="50%" y="53%" text-anchor="middle" dominant-baseline="middle" font-family="Inter,system-ui,sans-serif" font-weight="700" font-size="${size*.24}" fill="currentColor">${label}</text>`:""}</svg>`};

/* ---------- section artwork (56x56 scenes) ---------- */
function tile(bg1,bg2,inner){const g=U();return `<svg ${NS} viewBox="0 0 56 56" width="56" height="56" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bg1}"/><stop offset="1" stop-color="${bg2}"/></linearGradient></defs><rect width="56" height="56" rx="14" fill="url(#${g})"/>${inner}<rect x=".5" y=".5" width="55" height="55" rx="13.5" fill="none" stroke="#fff" stroke-opacity=".12"/></svg>`}
const gold="#f3d38c",gold2="#e0a94a";
const ART={
  morning:()=>tile("#f7b977","#3a5f8f",`<circle cx="28" cy="34" r="10" fill="${gold}"/><circle cx="28" cy="34" r="15" fill="${gold}" opacity=".25"/><rect y="34" width="56" height="22" fill="#24466e"/><path d="M8 40h12M30 40h18M14 45h10M32 45h8M20 50h16" stroke="${gold}" stroke-opacity=".7" stroke-width="1.6" stroke-linecap="round"/>`),
  afternoon:()=>tile("#7cc3f0","#2f6fa8",`<circle cx="38" cy="17" r="7" fill="#fff4c8"/><circle cx="38" cy="17" r="11" fill="#fff4c8" opacity=".25"/><path d="M0 38c7 0 7-4 14-4s7 4 14 4 7-4 14-4 7 4 14 4v18H0z" fill="#1f5a8f"/><path d="M0 44c7 0 7-3 14-3s7 3 14 3 7-3 14-3 7 3 14 3" stroke="#bfe6ff" stroke-opacity=".6" stroke-width="1.4" fill="none"/>`),
  guide:()=>tile("#2b3d6b","#141d38",`<path d="M28 18c-4-3-10-4-16-3v24c6-1 12 0 16 3 4-3 10-4 16-3V15c-6-1-12 0-16 3z" fill="#f6ecd6"/><path d="M28 18v24" stroke="#c9a663" stroke-width="1.3"/><path d="M16 22h8M16 26h8M16 30h6M32 22h8M32 26h8M32 30h6" stroke="#b49a6a" stroke-width="1.2" stroke-linecap="round"/><circle cx="28" cy="12" r="3" fill="${gold}"/><path d="M28 5v3M21 9l2 2M35 9l-2 2" stroke="${gold}" stroke-width="1.4" stroke-linecap="round"/>`),
  xmas:()=>tile("#16224a","#0b1129",`<circle cx="10" cy="12" r=".9" fill="#fff"/><circle cx="46" cy="10" r=".9" fill="#fff"/><circle cx="40" cy="22" r=".7" fill="#fff"/><path d="M28 9l1.6 5 5.2.3-4 3.2 1.4 5-4.2-2.9-4.2 2.9 1.4-5-4-3.2 5.2-.3z" fill="${gold}"/><path d="M28 23v9" stroke="${gold}" stroke-opacity=".5" stroke-width="1"/><path d="M0 44c10-8 18-8 28-2s18 4 28-3v17H0z" fill="#22335f"/><path d="M22 44l6-6 6 6v6H22z" fill="#d9b46a"/><path d="M26 50v-4h4v4" fill="#16224a"/>`),
  talk:()=>tile("#2d5b6e","#153140",`<rect x="9" y="13" width="26" height="17" rx="8" fill="#e9f4f6"/><path d="M15 30l-2 6 7-6" fill="#e9f4f6"/><rect x="22" y="25" width="26" height="15" rx="7.5" fill="${gold}"/><path d="M42 40l2 5-7-5" fill="${gold}"/><path d="M15 21h14M15 25h9" stroke="#2d5b6e" stroke-width="1.6" stroke-linecap="round"/><path d="M28 32h13" stroke="#5a4416" stroke-width="1.6" stroke-linecap="round"/>`),
  sermon:()=>tile("#4a2f22","#1f140f",`<path d="M28 8v40" stroke="#000" stroke-opacity="0"/><g stroke="${gold}" stroke-opacity=".35" stroke-width="1.2"><path d="M28 22L10 6M28 22L46 6M28 22L4 22M28 22L52 22M28 22L28 4"/></g><path d="M28 10v24M21 17h14" stroke="${gold}" stroke-width="3" stroke-linecap="round"/><path d="M14 46h28l-3-10H17z" fill="#8a5a3a"/><path d="M14 46h28" stroke="${gold2}" stroke-width="1.5"/>`),
  week:()=>tile("#36264f","#17112a",`<rect x="9" y="12" width="38" height="26" rx="5" fill="#0e0a1a" stroke="${gold}" stroke-width="1.4"/><path d="M25 19l9 6-9 6z" fill="${gold}"/><path d="M20 44h16M28 38v6" stroke="${gold}" stroke-width="1.6" stroke-linecap="round"/>`),
  truth:()=>tile("#d8c6a2","#5f4a2e",`<g stroke="#fff8e6" stroke-opacity=".55" stroke-width="1.2"><path d="M28 10L14 52M28 10L22 52M28 10L34 52M28 10L42 52M28 10L6 40M28 10L50 40"/></g><circle cx="28" cy="10" r="6" fill="#fff8e6"/><ellipse cx="16" cy="14" rx="10" ry="4" fill="#f3e8d2" opacity=".85"/><ellipse cx="41" cy="16" rx="11" ry="4" fill="#f3e8d2" opacity=".85"/><path d="M0 48c12-4 22-3 34 0s16 2 22 0v8H0z" fill="#3a2c1b"/>`),
  gospel:()=>tile("#f0a35e","#6b3a5c",`<circle cx="28" cy="38" r="12" fill="#ffd79a" opacity=".6"/><path d="M0 44c9-6 19-8 28-8s19 2 28 8v12H0z" fill="#3b2240"/><path d="M28 14v24M21 21h14" stroke="#2a1630" stroke-width="3.2" stroke-linecap="round"/>`),
  plans:()=>tile("#355c4a","#17291f",`<path d="M16 12h20a4 4 0 0 1 4 4v28H20a4 4 0 0 1-4-4z" fill="#f1ead8"/><path d="M16 40a4 4 0 0 1 4-4h20" stroke="#b9a77c" stroke-width="1.3" fill="none"/><path d="M33 12v12l3-2 3 2V12" fill="#c9473d"/><path d="M21 19h9M21 23h9M21 27h13M21 31h11" stroke="#a49170" stroke-width="1.2" stroke-linecap="round"/>`),
  surf:()=>tile("#7fd0e6","#0f4f73",`<circle cx="42" cy="13" r="5" fill="#fff3c4"/><path d="M0 40c6-12 18-20 30-18 8 1 12 7 10 12-1-4-6-6-10-4-5 3-4 10 2 12H0z" fill="#e9fbff" opacity=".9"/><path d="M0 42c10-1 18-6 22-14 2 6 6 10 14 12s14 0 20-2v18H0z" fill="#136a95"/><path d="M4 50h14M24 48h20M10 53h18" stroke="#bfefff" stroke-opacity=".6" stroke-width="1.3" stroke-linecap="round"/>`),
  sleep:()=>tile("#1b2450","#070b1f",`<path d="M34 12a13 13 0 1 0 10 21 11 11 0 0 1-10-21z" fill="${gold}"/><circle cx="14" cy="14" r="1" fill="#fff"/><circle cx="20" cy="26" r=".8" fill="#fff"/><circle cx="46" cy="44" r="1" fill="#fff"/><circle cx="12" cy="40" r=".7" fill="#fff"/><path d="M16 46h4M18 44v4" stroke="#fff" stroke-opacity=".7" stroke-width="1"/>`),
  watch:()=>tile("#5a2a2a","#1f0e0e",`<rect x="8" y="14" width="40" height="28" rx="6" fill="#120808" stroke="${gold}" stroke-width="1.4"/><path d="M24 21l11 7-11 7z" fill="${gold}"/>`),
  morningSafe:null};
const MAP={mornCard:()=>new Date().getHours()<12?ART.morning():ART.afternoon(),guideCard:ART.guide,xmasCard:ART.xmas,talkCard:ART.talk,dsCard:ART.sermon,wsCard:ART.week,truthCard:ART.truth,gospelCard:ART.gospel,planCard:ART.plans,surfCard:ART.surf,sleepCard:ART.sleep,serCard:ART.watch};
window.artFor=function(id){const f=MAP[id];return f?f():null};
window.artDecorate=function(root){(root||document).querySelectorAll(".item[id]").forEach(el=>{if(el.classList.contains("has-art"))return;let svg=null;
  if(el.id==="yearCard"){let d=0;try{d=(JSON.parse(localStorage.getItem("bible.yearDone")||"[]")||[]).length}catch{}svg=artRing(d/365,56,d?Math.round(d/365*100)+"%":"365")}
  else svg=artFor(el.id);if(!svg)return;el.classList.add("has-art");el.insertAdjacentHTML("afterbegin",`<span class="art">${svg}</span>`)})};

/* ---------- book tiles ---------- */
const GEN=[[0,4,"Law","#c9973f","#7a5520"],[5,16,"History","#4f8fbf","#24496b"],[17,21,"Wisdom","#9a6fc4","#4f3270"],[22,26,"Major prophets","#cf6f55","#7a3222"],[27,38,"Minor prophets","#d0915a","#7b4b22"],[39,42,"Gospels","#e0b04a","#8a5f14"],[43,43,"Church","#4fb09a","#1f5e50"],[44,56,"Paul's letters","#5a8fe0","#28468a"],[57,64,"Letters","#6aa0b8","#2f5566"],[65,65,"Prophecy","#c4566e","#6e2234"]];
window.bookGenre=function(i){return GEN.find(g=>i>=g[0]&&i<=g[1])||GEN[0]};
window.bookTile=function(id,name,i,cur,frac){const g=bookGenre(i),ab=id.charAt(0)+id.slice(1).toLowerCase();
  return `<button data-b="${id}" class="btile${cur?" cur":""}" style="--g1:${g[3]};--g2:${g[4]}"><span class="bmono">${ab}</span><span class="bname"><b>${name}</b><small>${g[2]}</small></span>${frac>0?`<span class="bring">${artRing(frac,26)}</span>`:""}</button>`};

/* ---------- living sky ---------- */
function phase(h){return h<5?"night":h<8?"dawn":h<17?"day":h<20?"dusk":"night"}
const SKY={dawn:["#2b3566","#c97a6d","#f6c48a"],day:["#2f7fc4","#6fb6e6","#cfeaf7"],dusk:["#2a2350","#b0526a","#f39a5b"],night:["#04081c","#0b1638","#1a2a55"]};
const SEA={dawn:["#3d4a7a","#1d2850"],day:["#1f6fa6","#0d4a77"],dusk:["#4a2d55","#1f1838"],night:["#0b1736","#050b1f"]};
window.skyHTML=function(){const d=new Date(),h=d.getHours()+d.getMinutes()/60,p=phase(d.getHours()),s=SKY[p],w=SEA[p],g=U(),gw=U();
  const greet=h<12?"Good morning":h<17?"Good afternoon":h<21?"Good evening":"Peace to you tonight";
  let body="";
  if(p==="night"){let st="";for(let i=0;i<34;i++){const x=(i*73)%400,y=(i*37)%70+4,r=(i%3)*.4+.5;st+=`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" class="tw" style="animation-delay:${(i%7)*.6}s"/>`}
    body=st+`<g transform="translate(330 30)"><circle r="13" fill="#fff6dc"/><circle r="22" fill="#fff6dc" opacity=".12"/><circle cx="6" cy="-4" r="12" fill="${s[1]}" opacity=".0"/></g>`}
  else{const t=Math.max(0,Math.min(1,(h-5)/15)),x=235+t*135,y=92-Math.sin(t*Math.PI)*70;body=`<circle cx="${x}" cy="${y}" r="44" fill="#fff3c6" opacity=".16"/><circle cx="${x}" cy="${y}" r="16" fill="#fff3c6"/>`;
    if(p==="day")body+=`<g fill="#fff" opacity=".75" class="cl"><ellipse cx="300" cy="78" rx="30" ry="7"/><ellipse cx="316" cy="73" rx="17" ry="7"/></g><g fill="#fff" opacity=".55" class="cl2"><ellipse cx="150" cy="86" rx="26" ry="5"/><ellipse cx="162" cy="82" rx="13" ry="5"/></g>`}
  const wave=(o,yy,amp,col,cls)=>`<g class="${cls}"><path d="M0 ${yy} q25 ${-amp} 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 V140 H0z" fill="${col}" opacity="${o}" stroke="#fff" stroke-opacity="${cls==="wv3"?0:.22}" stroke-width=".9"/></g>`;
  return `<div class="sky" data-p="${p}"><svg ${NS} viewBox="0 0 400 140" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s[0]}"/><stop offset=".6" stop-color="${s[1]}"/><stop offset="1" stop-color="${s[2]}"/></linearGradient><linearGradient id="${gw}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${w[0]}"/><stop offset="1" stop-color="${w[1]}"/></linearGradient></defs>
  <rect width="400" height="140" fill="url(#${g})"/>${body}
  <path d="M0 98 L400 98 V140 H0z" fill="url(#${gw})"/>
  ${wave(.55,104,5,w[0],"wv1")}${wave(.8,114,6,w[1],"wv2")}${wave(1,126,5,w[1],"wv3")}
  <path d="M0 99h400" stroke="#fff" stroke-opacity=".25" stroke-width=".8"/></svg>
  <div class="skyt"><b>${greet}</b><span>${d.toLocaleDateString(undefined,{weekday:"long",day:"numeric",month:"long"})}</span></div></div>`};

/* ---------- chapter ornament ---------- */
window.ornament=`<div class="orn" aria-hidden="true"><svg ${NS} viewBox="0 0 160 14" width="160" height="14"><path d="M4 7h56M100 7h56" stroke="currentColor" stroke-width="1" stroke-linecap="round" opacity=".55"/><path d="M80 1l6 6-6 6-6-6z" fill="none" stroke="currentColor" stroke-width="1.2"/><circle cx="80" cy="7" r="1.6" fill="currentColor"/><circle cx="66" cy="7" r="1.2" fill="currentColor" opacity=".7"/><circle cx="94" cy="7" r="1.2" fill="currentColor" opacity=".7"/></svg></div>`;
})();
