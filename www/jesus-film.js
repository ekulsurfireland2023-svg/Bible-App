/* The Life of Jesus anime film on the Today page, above John's vision of heaven. Starts muted when the app opens (phones only allow silent autoplay); tap the speaker in the player for sound. Pauses when you leave Today. */
(function(){
const ID="FbyAkS-I-ic";
const box=document.getElementById("jfBox");if(!box)return;
const nat=!!(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform());   /* the Android app may start it with sound */
let muted=!nat;
const org=encodeURIComponent(location.origin&&location.origin!=="null"?location.origin:"https://ekulsurfireland2023-svg.github.io");
box.innerHTML=`<small>The Life of Jesus · anime film, 3 hours</small><div class="player"><iframe id="jfFrame" src="https://www.youtube-nocookie.com/embed/${ID}?autoplay=1&mute=${muted?1:0}&playsinline=1&rel=0&modestbranding=1&enablejsapi=1&origin=${org}" title="The Life of Jesus: The Holy Bible Anime" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div><div class="jfctl"><button class="lbtn" id="jfSound"></button></div>`;
const fr=document.getElementById("jfFrame");
const cmd=f=>{try{fr.contentWindow.postMessage(JSON.stringify({event:"command",func:f,args:[]}),"*")}catch{}};
window.jfPause=()=>cmd("pauseVideo");
const sb=document.getElementById("jfSound");
const paint=()=>{sb.innerHTML=(muted?ic("spk")+" Turn sound on":ic("spk")+" Sound on · tap to mute");sb.classList.toggle("on",!muted)};
sb.onclick=()=>{muted=!muted;if(muted)cmd("mute");else{cmd("unMute");try{fr.contentWindow.postMessage(JSON.stringify({event:"command",func:"setVolume",args:[100]}),"*")}catch{}cmd("playVideo")}paint()};
fr.addEventListener("load",()=>{try{fr.contentWindow.postMessage(JSON.stringify({event:"listening",id:"jf"}),"*")}catch{}});
paint();
document.addEventListener("visibilitychange",()=>{if(document.hidden)cmd("pauseVideo")});
})();
