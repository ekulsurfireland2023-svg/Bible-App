/* Surf report for Inch and Ballybrannigan, using the same rules as the Surf Report app
   (scoring out of 10, GO / MAYBE / NO-GO, size wording, local-knowledge height corrections). */
(function(){
const BEACH={
  inch:{name:"Inch",lat:51.794,lon:-8.181,offshoreMin:350,offshoreMax:80},
  ballybrannigan:{name:"Ballybrannigan",lat:51.80556,lon:-8.12646,offshoreMin:292.5,offshoreMax:22.5,onshoreMin:112.5,onshoreMax:202.5}};
const norm=d=>((d%360)+360)%360;
function isOff(deg,L){if(deg==null||isNaN(deg))return false;deg=norm(deg);return L.offshoreMin>L.offshoreMax?(deg>=L.offshoreMin||deg<=L.offshoreMax):(deg>=L.offshoreMin&&deg<=L.offshoreMax)}
function isOn(deg,L){if(deg==null||isNaN(deg))return false;deg=norm(deg);const a=L.onshoreMin!=null?L.onshoreMin:(L.offshoreMin+180)%360,b=L.onshoreMax!=null?L.onshoreMax:(L.offshoreMax+180)%360;return a>b?(deg>=a||deg<=b):(deg>=a&&deg<=b)}
function swellQ(deg,key){if(deg==null||isNaN(deg))return null;deg=norm(deg);
  if(key==="ballybrannigan"){if(deg>=67.5&&deg<202.5)return"Good";if(deg>=202.5&&deg<247.5)return"Average";if(deg>=247.5&&deg<292.5)return"Weak";if(deg>=292.5&&deg<337.5)return"Very Poor";return null}
  if(deg>=67.5&&deg<112.5)return"Very Poor";if(deg>=112.5&&deg<202.5)return"Very Good";if(deg>=202.5&&deg<247.5)return"Good";if(deg>=247.5&&deg<292.5)return"Fair";if(deg>=292.5&&deg<337.5)return"Poor";return null}
function adjH(h,dir,key){if(h==null)return h;if(key==="inch"&&dir!=null){const d=norm(dir);if(d>=180&&d<250)return h*(1-(d-180)/70*.2);if(d>=250&&d<292.5)return h*.8}
  if(key==="ballybrannigan"&&dir!=null){const d=norm(dir);if(d>=157.5&&d<292.5)return Math.max(0,h-.1);if(d>=67.5&&d<157.5)return h+.02}return h}
function score(p){const L=BEACH[p.key];const h=p.h,per=p.per==null?0:p.per,ws=p.ws==null?10:p.ws,gu=(p.gu!=null&&p.gu>ws)?p.gu:ws;
  const size=h<.3?0:h<.6?.5+(h-.3)/.3:h<1?1.5+(h-.6)/.4*1.5:h<=2.5?3+(h-1)/1.5*.5:Math.max(1,3.5-(h-2.5)*1.2);
  const period=per<5?0:per<7?.7:per<9?1.4:per<12?2.1:2.5;const off=isOff(p.wd,L),on=isOn(p.wd,L);let wind;
  if(ws<=5)wind=3;else if(off)wind=ws<=15?3:ws<=25?2.4:ws<=35?1.4:.6;else if(on)wind=ws<=8?1.6:ws<=15?.8:ws<=25?.2:0;else wind=ws<=10?2.2:ws<=20?1.3:ws<=30?.6:.2;
  const q=swellQ(p.sd,p.key);let dir=.3;if(!q)dir=p.sd==null?.3:.2;else if(/very good|excellent|prime/i.test(q))dir=.5;else if(/^good/i.test(q))dir=.45;else if(/fair|average/i.test(q))dir=.3;else if(/weak/i.test(q))dir=.15;else dir=.05;
  const tide=p.rising==null?.3:(p.rising?.5:.3);let t=size+period+wind+dir+tide;
  if(ws>=20&&!off)t-=1;if(ws<12&&gu<25)t+=1;if(off)t+=1;
  if(ws>=40)t=Math.min(t,2.5);else if(ws>=30)t=Math.min(t,4.5);else if(on&&ws>=20)t=Math.min(t,5.5);else if(ws>=25)t=Math.min(t,6.5);
  if(gu>25)t-=Math.min(2,(gu-25)/10*.7);if(gu>=45)t=Math.min(t,off?4:3);else if(gu>=38)t=Math.min(t,off?5:4.2);else if(gu>=32)t=Math.min(t,off?6:5.2);else if(gu>=28&&!off)t=Math.min(t,6.2);
  if(h<.3)t=Math.min(t,1.5);if(per<5)t=Math.min(t,4);
  const perfect=off&&ws<15&&gu<28&&per>8&&h>=1&&dir>=.3;t=perfect?10:Math.min(t,9.5);
  const kwp=.49*h*h*(per||0);if(kwp<1.5)t=Math.min(t,5.4);else if(kwp<3)t=Math.min(t,6.5);else if(kwp<6)t=Math.min(t,7.8);else if(kwp<10)t=Math.min(t,9);
  t=Math.max(0,Math.min(10,t));return{score:Math.round(t*10)/10,off,on,state:off?"offshore":on?"onshore":"cross-shore",h,per,ws,gu,q}}
function verdict(s,sc){const v=s>=6?{call:"GO",color:"#2ecc71"}:s>=4?{call:"MAYBE",color:"#f1c40f"}:{call:"NO-GO",color:"#ff5e5e"};
  if(s>=8.5){v.label="Firing";v.sentence="Everything lines up, drop what you're doing."}else if(s>=7){v.label="Good";v.sentence="Properly worth the trip."}
  else if(s>=6){v.label="Decent";v.sentence="Fun waves on offer if you can get out."}else if(s>=4){v.label="Marginal";v.sentence="Only if you're keen, it's not at its best."}
  else if(sc&&sc.on&&sc.ws>20){v.label="Blown out";v.sentence="Onshore wind is wrecking it. Give it a miss."}else if(sc&&sc.h<.3){v.label="Flat";v.sentence="Barely anything to ride right now."}
  else{v.label="Poor";v.sentence="Not worth the drive at the moment."}return v}
function sizeLabel(m){if(m==null)return"";if(m<.4)return"Ankle to knee high";if(m<.7)return"Knee high";if(m<.95)return"Waist high";if(m<1.15)return"Waist to chest high";if(m<1.4)return"Chest high";if(m<1.8)return"Shoulder to head high";if(m<2.4)return"Head high plus";return"Overhead"}
const compass=d=>d==null?"":["N","NNE","NE","ENE","E","ESE","SE","SSE","S","SSW","SW","WSW","W","WNW","NW","NNW"][Math.round(norm(d)/22.5)%16];
async function j(u){const r=await fetch(u);if(!r.ok)throw new Error(r.status);return r.json()}
async function beach(key){const L=BEACH[key];
  const m=(await j(`https://marine-api.open-meteo.com/v1/marine?latitude=${L.lat}&longitude=${L.lon}&hourly=wave_height,wave_period,wave_direction,sea_level_height_msl&forecast_days=2&timezone=Europe%2FDublin`)).hourly;
  const wr=await j(`https://api.open-meteo.com/v1/forecast?latitude=${L.lat}&longitude=${L.lon}&hourly=wind_speed_10m,wind_direction_10m,wind_gusts_10m&forecast_days=2&timezone=Europe%2FDublin&wind_speed_unit=kmh&daily=sunrise,sunset`);
  const w=wr.hourly,sun=wr.daily||{},hrs=[];const now=Date.now();
  m.time.forEach((t,i)=>{const wi=w.time.indexOf(t);if(wi<0||m.wave_height[i]==null||w.wind_speed_10m[wi]==null)return;const dk=t.slice(0,10),di=(sun.time||[]).indexOf(dk),ms=new Date(t).getTime();
    if(di>=0){if(ms<new Date(sun.sunrise[di]).getTime()-1800000||ms>new Date(sun.sunset[di]).getTime()+1800000)return}
    const h=adjH(m.wave_height[i],m.wave_direction[i],key);const sl=m.sea_level_height_msl;const rising=(sl&&i>0&&i<m.time.length-1&&sl[i+1]!=null&&sl[i-1]!=null)?sl[i+1]>sl[i-1]:null;
    const sc=score({key,h,per:m.wave_period[i],ws:w.wind_speed_10m[wi],gu:w.wind_gusts_10m?w.wind_gusts_10m[wi]:null,wd:w.wind_direction_10m[wi],sd:m.wave_direction[i],rising});
    hrs.push({t,ms,day:dk,sc,wd:w.wind_direction_10m[wi],sd:m.wave_direction[i]})});
  /* today if there's daylight left, otherwise tomorrow */
  const today=new Date().toLocaleDateString("en-CA",{timeZone:"Europe/Dublin"});let day=hrs.filter(x=>x.day===today&&x.ms>now-3600000);let when="Today";
  if(!day.length){day=hrs.filter(x=>x.day!==today);when="Tomorrow"}if(!day.length)throw new Error("nodata");
  const cur=day[0],best=day.reduce((a,b)=>b.sc.score>a.sc.score?b:a,day[0]);
  const pack=x=>({score:x.sc.score,v:verdict(x.sc.score,x.sc),size:sizeLabel(x.sc.h),h:x.sc.h,per:x.sc.per,ws:x.sc.ws,gu:x.sc.gu,state:x.sc.state,wind:compass(x.wd),swell:compass(x.sd),
    time:x.t.slice(11,16)});
  return{key,name:L.name,when,now:pack(cur),best:pack(best)}}
let CACHE=null,CT=0;
window.surfReport=async function(force){if(!force&&CACHE&&Date.now()-CT<20*60000)return CACHE;const r=await Promise.all([beach("inch"),beach("ballybrannigan")]);CACHE=r;CT=Date.now();try{localStorage.setItem("bible.surfLast",JSON.stringify({t:CT,r}))}catch{}return r};
window.surfMood=function(r){const b=r.reduce((a,x)=>x.best.score>a.best.score?x:a,r[0]).best;const n=r[0].now;
  if((n.ws>=35||n.gu>=45||(n.state==="onshore"&&n.ws>=25))&&n.h>=1.1)return"wild";if(b.h<.3)return"flat";if(b.score>=8.5)return"firing";if(b.score>=6)return"good";return"small"};
})();
