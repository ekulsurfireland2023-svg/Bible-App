/* Films on the Today page, above John's vision of heaven: Jesus of Nazareth, then The Chosen: The Last Supper.
   Both start playing when the app opens. Only one has sound at a time: Jesus of Nazareth gets it in the Android app,
   the web starts both muted (browsers only allow silent autoplay). Turning sound on for one mutes the other. Both pause when you leave Today. */
(function(){
const box=document.getElementById("jfBox");if(!box)return;
const nat=!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());
const org=encodeURIComponent(location.origin&&location.origin!=="null"?location.origin:"https://ekulsurfireland2023-svg.github.io");
const FILMS=[
  {id:"UTG8-EE-ItU",label:"Jesus of Nazareth · the film",title:"Jesus of Nazareth",muted:!nat,more:true},
  {id:"p0H8sXNW2BA",label:"The Chosen · The Last Supper",title:"The Chosen: The Last Supper",muted:true}
];
box.innerHTML=FILMS.map((f,i)=>`<div class="jfone"><small>${f.label}</small><div class="player"><iframe id="jfFrame${i}" src="https://www.youtube-nocookie.com/embed/${f.id}?autoplay=1&mute=${f.muted?1:0}&playsinline=1&rel=0&modestbranding=1&enablejsapi=1&origin=${org}" title="${f.title}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div><div class="jfctl"><button class="lbtn" id="jfSound${i}"></button>${f.more?`<button class="lbtn" id="jfMore">More Life of Jesus films ›</button>`:""}</div></div>`).join("");
const send=(i,func,args)=>{try{document.getElementById("jfFrame"+i).contentWindow.postMessage(JSON.stringify({event:"command",func,args:args||[]}),"*")}catch{}};
const paint=i=>{const b=document.getElementById("jfSound"+i),m=FILMS[i].muted;b.innerHTML=ic("spk")+(m?" Turn sound on":" Sound on · tap to mute");b.classList.toggle("on",!m)};
FILMS.forEach((f,i)=>{
  document.getElementById("jfSound"+i).onclick=()=>{f.muted=!f.muted;
    if(f.muted)send(i,"mute");
    else{send(i,"unMute");send(i,"setVolume",[100]);send(i,"playVideo");
      FILMS.forEach((g,k)=>{if(k!==i&&!g.muted){g.muted=true;send(k,"mute");paint(k)}})}
    paint(i)};
  document.getElementById("jfFrame"+i).addEventListener("load",()=>{try{document.getElementById("jfFrame"+i).contentWindow.postMessage(JSON.stringify({event:"listening",id:"jf"+i}),"*")}catch{}});
  paint(i)});
window.jfPause=()=>FILMS.forEach((f,i)=>send(i,"pauseVideo"));
const more=document.getElementById("jfMore");if(more)more.onclick=()=>{try{jfPause();serTab="jesus";showSermons()}catch{}};
document.addEventListener("visibilitychange",()=>{if(document.hidden)jfPause()});
})();
