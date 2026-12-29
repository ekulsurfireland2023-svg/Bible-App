/* The Life of Jesus anime film on the Today page, above John's vision of heaven. Starts muted when the app opens (phones only allow silent autoplay); tap the speaker in the player for sound. Pauses when you leave Today. */
(function(){
const ID="FbyAkS-I-ic";
const box=document.getElementById("jfBox");if(!box)return;
const org=encodeURIComponent(location.origin&&location.origin!=="null"?location.origin:"https://ekulsurfireland2023-svg.github.io");
box.innerHTML=`<small>The Life of Jesus · anime film, 3 hours</small><div class="player"><iframe id="jfFrame" src="https://www.youtube-nocookie.com/embed/${ID}?autoplay=1&mute=1&playsinline=1&rel=0&modestbranding=1&enablejsapi=1&origin=${org}" title="The Life of Jesus: The Holy Bible Anime" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe></div><p class="jfcap">Playing with the sound off. Tap the speaker in the player to turn it on.</p>`;
const fr=document.getElementById("jfFrame");
const cmd=f=>{try{fr.contentWindow.postMessage(JSON.stringify({event:"command",func:f,args:[]}),"*")}catch{}};
window.jfPause=()=>cmd("pauseVideo");
document.addEventListener("visibilitychange",()=>{if(document.hidden)cmd("pauseVideo")});
})();
