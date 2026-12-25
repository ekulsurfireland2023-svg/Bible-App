/* John's Vision of Heaven: the card and player under the verse of the day, and the full section. Content and video address are in heaven.js. */
(function(){
const box=document.getElementById("heavenBox");if(!box||!window.HEAVENDEV||!window.HVAPP)return;const {ls,PAUSE,MUS}=HVAPP;
let hls=null;const V=window.HEAVENVID&&(window.HEAVENVID.yt||window.HEAVENVID.src)?window.HEAVENVID:null;
const native=!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());
let host=null,vid=null,fr=null,at=0,playing=false,resume=false,forcedMute=false;
const auto=()=>ls.get("hvAuto",true),sound=()=>ls.get("hvSound",true);
const yt=(f,a)=>{try{fr&&fr.contentWindow.postMessage(JSON.stringify({event:"command",func:f,args:a||[]}),"https://www.youtube-nocookie.com")}catch{}};
function paint(){document.querySelectorAll("[data-hv]").forEach(b=>{const on=b.dataset.hv==="auto"?auto():sound()&&!forcedMute;b.classList.toggle("on",on);b.setAttribute("aria-pressed",on);
  b.textContent=b.dataset.hv==="auto"?(on?"Plays on opening: on":"Plays on opening: off"):(on?"Sound: on":"Sound: off")})}
function ctl(){return V?`<div class="hvctl"><button class="lbtn" data-hv="sound"></button><button class="lbtn" data-hv="auto"></button></div>`:""}
function wire(root){root.querySelectorAll("[data-hv]").forEach(b=>b.onclick=()=>{
  if(b.dataset.hv==="auto")ls.set("hvAuto",!auto());
  else{const on=!(sound()&&!forcedMute);ls.set("hvSound",on);forcedMute=false;setMute(!on)}paint()});paint()}
function setMute(m){if(vid)vid.muted=m;yt(m?"mute":"unMute")}
function drop(){try{if(hls){hls.destroy();hls=null}}catch{}if(vid){at=vid.currentTime||at;vid.pause();vid.removeAttribute("src");vid.load()}vid=null;fr=null;if(host)host.innerHTML="";host=null}
function mount(h,go){if(!V||!h)return;if(host===h){if(go)play();return}drop();host=h;
  if(V.yt){const m=!sound()||(!native&&!(navigator.userActivation&&navigator.userActivation.hasBeenActive));if(go&&m&&sound())forcedMute=true;
    h.innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${V.yt}?enablejsapi=1&origin=${encodeURIComponent(location.origin)}&autoplay=${go?1:0}&mute=${go&&m?1:0}&start=${Math.floor(at)}&playsinline=1&rel=0" title="John's vision of heaven" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
    fr=h.firstChild;fr.onload=()=>{try{fr.contentWindow.postMessage('{"event":"listening"}',"https://www.youtube-nocookie.com")}catch{}};playing=!!go;paint();return}
  h.innerHTML=`<video controls playsinline preload="metadata"${V.poster?` poster="${V.poster}"`:""}></video>`;vid=h.firstChild;vid.muted=!sound();
  const t=at;vid.addEventListener("loadedmetadata",()=>{if(t>1&&t<vid.duration-2)vid.currentTime=t},{once:true});
  vid.addEventListener("play",()=>{playing=true;if(!vid.muted)quiet()});vid.addEventListener("pause",()=>{playing=false});
  vid.addEventListener("volumechange",()=>{if(!vid||forcedMute)return;if(sound()===vid.muted){ls.set("hvSound",!vid.muted);paint()}});
  setSrc(vid,go)}
/* HD streaming: the phone picks 1080p or 720p to suit its connection (HLS); the old single file is the fallback */
function loadHls(){return window.Hls?Promise.resolve():new Promise((ok,no)=>{const sc=document.createElement("script");sc.src="hls.light.min.js";sc.onload=ok;sc.onerror=no;document.head.appendChild(sc)})}
async function setSrc(v,go){try{if(hls){hls.destroy();hls=null}}catch{}
  if(V.hls){
    if(v.canPlayType("application/vnd.apple.mpegurl")&&!/Android/i.test(navigator.userAgent)){v.src=V.hls;if(go)play();return}
    try{await loadHls();if(v!==vid)return;if(window.Hls&&Hls.isSupported()){hls=new Hls({capLevelToPlayerSize:false,startLevel:-1,maxBufferLength:30});hls.loadSource(V.hls);hls.attachMedia(v);
      hls.on(Hls.Events.ERROR,(e,d)=>{if(d.fatal&&v===vid){try{hls.destroy()}catch{}hls=null;v.src=V.src;if(go)play()}});if(go)play();return}}catch{}
  }
  v.src=V.src;if(go)play()}
/* the video and the reading voice or music should never talk over each other */
function quiet(){try{if(HVAPP.speaking||PAUSE.on)stopSpeak();if(MUS.on)stopMusic()}catch{}}
async function play(){if(fr){yt("playVideo");playing=true;return}if(!vid)return;const v=vid;
  try{await v.play()}catch(e){if(e.name!=="NotAllowedError"||v!==vid)return;forcedMute=true;v.muted=true;try{await v.play()}catch{}paint()}}
window.hvPause=function(){resume=false;if(vid)vid.pause();yt("pauseVideo");playing=false};
addEventListener("message",e=>{if(e.origin!=="https://www.youtube-nocookie.com"||!fr||e.source!==fr.contentWindow)return;try{const i=JSON.parse(e.data).info;if(!i)return;if(i.currentTime)at=i.currentTime;if(i.playerState===1)playing=true;if(i.playerState===2||i.playerState===0)playing=false}catch{}});
/* browsers only allow silent autoplay: the first touch anywhere turns the sound on */
addEventListener("click",e=>{if(!forcedMute)return;if(e.target.closest&&e.target.closest("[data-hv=sound]"))return;forcedMute=false;setMute(!sound());paint()},true);
document.addEventListener("visibilitychange",()=>{if(document.hidden){const p=playing;hvPause();resume=p}else if(resume){resume=false;play()}});
/* called whenever a page of the app opens: play on Today and in the section, pause everywhere else */
window.hvSheet=function(id){if(!V)return;const sec=document.getElementById("hvSec");
  if(id==="homeSheet"){const p=playing||resume;if(host!==homeHost()){mount(homeHost(),p);resume=false}else if(resume){resume=false;play()}}
  else if(id==="daySheet"&&sec){/* the section mounts its own player */}
  else if(playing){hvPause();resume=true}};
const homeHost=()=>document.getElementById("hvHome");
window.showHeaven=function(go){const p=playing||resume;showDev(HEAVENDEV,"rays","heavenly","What Billy Graham preached about heaven",go);
  const d=document.getElementById("dyBody"),hero=d.querySelector(".sfhero");
  if(V)hero.insertAdjacentHTML("afterend",`<div class="player" id="hvSec"></div>${ctl()}`);
  d.querySelector("#sfAll").insertAdjacentHTML("afterend",`<button class="lbtn" id="hvAsk" style="margin:10px 0 0">Ask AI about John's vision</button>`);
  d.querySelector("#hvAsk").onclick=()=>openAI("Explain John's vision of heaven in Revelation chapters 4, 5, 7, 21 and 22: what did he see, and what does it mean for me today?");
  if(V){wire(d);mount(document.getElementById("hvSec"),p||auto())}};
box.innerHTML=`<small>John's vision of heaven</small>${V?`<div class="player" id="hvHome"></div>${ctl()}`:""}<button class="item" id="heavenCard"><b>${ic("star")}What John saw in heaven</b><p>The throne, the Lamb, the crowd no one could count and the holy city: what it all means, with the verses</p></button>`;
document.getElementById("heavenCard").onclick=()=>showHeaven();
try{artDecorate(box)}catch{}
if(V){wire(box);mount(homeHost(),auto()&&document.getElementById("homeSheet").classList.contains("open"))}
})();
