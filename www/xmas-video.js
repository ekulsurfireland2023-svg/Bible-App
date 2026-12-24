/* The Reason for Christmas: a 5-minute narrated film, shown under the Christmas card through the Christmas season. Streams from the website. */
(function(){
const BASE="https://ekulsurfireland2023-svg.github.io/Bible-App/media/";
const V={src:BASE+"christmas-v1.mp4",poster:BASE+"christmas.jpg"};
function inSeason(d){d=d||new Date();const m=d.getMonth()+1,day=d.getDate();return m===12||(m===1&&day<=6)}
function quiet(){try{if(window.hvPause)hvPause()}catch{}try{if(typeof stopSpeak==="function")stopSpeak()}catch{}try{if(typeof stopMusic==="function"&&window.HVAPP&&HVAPP.MUS&&HVAPP.MUS.on)stopMusic()}catch{}}
window.xvMount=function(){
  let box=document.getElementById("xvBox");
  if(!inSeason()){if(box)box.remove();return}
  const after=document.getElementById("xdCard")||document.getElementById("votd");if(!after)return;
  if(!box){box=document.createElement("div");box.id="xvBox";
    box.innerHTML=`<small>Christmas film · 5 minutes</small><div class="player"><video controls playsinline preload="none" poster="${V.poster}" title="The Reason for Christmas"></video></div><p class="xvcap">The Reason for Christmas: why Jesus was born, from the promise in Eden to the manger, the cross and the empty tomb. Narrated, with the scriptures on screen.</p>`;
    const v=box.querySelector("video");v.src=V.src;
    v.addEventListener("play",quiet);
    document.addEventListener("visibilitychange",()=>{if(document.hidden)v.pause()});
    window.xvPause=()=>v.pause();}
  if(after.nextElementSibling!==box)after.insertAdjacentElement("afterend",box);
};
})();
