/* The Reason for Christmas: a 5-minute narrated film, shown inside the Christmas Eve / Christmas Day section. Streams from the website. */
(function(){
const BASE="https://ekulsurfireland2023-svg.github.io/Bible-App/media/";
const V={src:BASE+"christmas-v3.mp4",poster:BASE+"christmas.jpg"};
let cur=null;
function quiet(){try{if(window.hvPause)hvPause()}catch{}try{if(typeof stopSpeak==="function")stopSpeak()}catch{}try{if(typeof stopMusic==="function"&&window.HVAPP&&HVAPP.MUS&&HVAPP.MUS.on)stopMusic()}catch{}}
window.xvPause=function(){try{if(cur)cur.pause()}catch{}};
/* the film block for the Christmas section */
window.xvHTML=function(){return `<div id="xvBox"><small>Christmas film · 7 minutes</small><div class="player"><video controls playsinline preload="none" poster="${V.poster}" title="The Reason for Christmas"></video></div><p class="xvcap">The Reason for Christmas: why Jesus was born, from the promise in Eden to the manger, the cross and the empty tomb.</p></div>`};
window.xvWire=function(root){const v=root.querySelector("#xvBox video");if(!v)return;cur=v;v.src=V.src;v.addEventListener("play",quiet)};
document.addEventListener("visibilitychange",()=>{if(document.hidden)xvPause()});
/* the film no longer sits on the Today page */
window.xvMount=function(){const b=document.querySelector("#homeBody #xvBox, #homeSheet #xvBox");if(b)b.remove()};
})();
