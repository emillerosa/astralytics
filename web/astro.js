// astralytics sky engine: sidereal (lahiri) whole sign chart and a rolling year of transits, computed in the browser.
// needs astronomy-engine (window.Astronomy). produces the same shape the app reads: {start, natal, pos, moon, phase, ing, st, asp, ecl}
(function(G){
const A=G.Astronomy;
const BODIES=['sun','moon','mercury','venus','mars','jupiter','saturn','uranus','neptune','pluto'];
const BN={sun:'Sun',moon:'Moon',mercury:'Mercury',venus:'Venus',mars:'Mars',jupiter:'Jupiter',saturn:'Saturn',uranus:'Uranus',neptune:'Neptune',pluto:'Pluto'};
const wrap=x=>((x+180)%360+360)%360-180, norm=x=>(x%360+360)%360;
const ut=d=>A.MakeTime(d);
function ayan(t){return 23.85308+(t.tt/365.25)*50.2876/3600}
function trop(p,t){
  if(p=='moon')return A.EclipticGeoMoon(t).lon;
  if(p=='sun')return A.SunPosition(t).elon;
  if(p=='node'){const T=t.tt/36525;return norm(125.04452-1934.136261*T+.0020708*T*T+T*T*T/450000)}
  return A.Ecliptic(A.GeoVector(BN[p],t,true)).elon}
const lon=(p,t)=>norm(trop(p,t)-ayan(t));
// local wall time at a place, as UTC, using the browser's time zone rules for that date
function toUTC(y,m,d,h,mi,tz){
  const guess=Date.UTC(y,m-1,d,h,mi);
  const off=at=>{const f=new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}).formatToParts(new Date(at));const v=k=>+f.find(x=>x.type==k).value;return Date.UTC(v('year'),v('month')-1,v('day'),v('hour')%24,v('minute'))-at};
  let t=guess-off(guess);t=guess-off(t);return new Date(t)}
function natal(b){ // b: {date:'yyyy-mm-dd', time:'hh:mm'|'' , lat, lng, tz}
  const[y,m,d]=b.date.split('-').map(Number),[h,mi]=(b.time||'12:00').split(':').map(Number);
  const when=toUTC(y,m,d,h,mi,b.tz),t=ut(when),N={};
  for(const p of BODIES)N[p]=lon(p,t);N.node=lon('node',t);
  const T=t.tt/36525,eps=(23.4392911-.0130042*T)*Math.PI/180,ramc=norm(A.SiderealTime(t)*15+b.lng)*Math.PI/180,la=b.lat*Math.PI/180;
  const asc=norm(Math.atan2(Math.cos(ramc),-(Math.sin(ramc)*Math.cos(eps)+Math.tan(la)*Math.sin(eps)))*180/Math.PI);
  const mc=norm(Math.atan2(Math.sin(ramc),Math.cos(ramc)*Math.cos(eps))*180/Math.PI);
  N.asc=norm(asc-ayan(t));N.mc=norm(mc-ayan(t));
  return{N,when:when.toISOString(),noTime:!b.time}}
const iso=d=>new Date(d).toISOString().slice(0,16)+'Z';
function bisect(f,a,b,n){let fa=f(a);for(let i=0;i<(n||40);i++){const m=(a+b)/2,fm=f(m);if(fa*fm<=0)b=m;else{a=m;fa=fm}}return(a+b)/2}
function sky(N,startKey,days){
  days=days||420;const D=864e5,s0=Date.UTC(+startKey.slice(0,4),+startKey.slice(5,7)-1,+startKey.slice(8,10)),T=x=>ut(new Date(s0+x*D));
  const L=(p,x)=>lon(p,T(x));
  const pos={},raw={};
  for(const p of [...BODIES.filter(p=>p!='moon'),'node','moon']){raw[p]=[];pos[p]=[];for(let i=0;i<=days;i++){const v=L(p,i);raw[p].push(v);pos[p].push(Math.round(v*100))}}
  // moon sign changes, every 3 hours then refined
  const moon=[];let pv=Math.floor(L('moon',0)/30);moon.push([iso(s0),pv]);
  for(let x=.125;x<=days;x+=.125){const v=Math.floor(L('moon',x)/30);if(v!=pv){const r=bisect(z=>wrap(L('moon',z)-v*30),x-.125,x,24);moon.push([iso(s0+r*D),v]);pv=v}}
  // phases
  const phase=[];const NM=['new','first quarter','full','last quarter'];let q=A.SearchMoonQuarter(T(0));
  while(q.time.date.getTime()<s0+days*D){const x=(q.time.date.getTime()-s0)/D;phase.push([iso(q.time.date),NM[q.quarter],Math.round(L('moon',x)*100)]);q=A.NextMoonQuarter(q)}
  // sign ingresses and stations
  const ing=[],st=[];
  for(const p of ['sun','mercury','venus','mars','jupiter','saturn','uranus','neptune','pluto','node']){const r=raw[p];
    for(let i=1;i<=days;i++){const a=Math.floor(r[i-1]/30),b=Math.floor(r[i]/30);if(a!=b){const fwd=wrap(r[i]-r[i-1])>0,into=fwd?b:a,edge=fwd?b*30:a*30;const x=bisect(z=>wrap(L(p,z)-edge),i-1,i,30);ing.push([iso(s0+x*D),p,fwd?b:b,!fwd?1:0])}}
    if(p=='sun'||p=='node')continue;
    for(let i=2;i<=days;i++){const d1=wrap(r[i-1]-r[i-2]),d2=wrap(r[i]-r[i-1]);if(d1*d2<0){const x=bisect(z=>wrap(L(p,z+.05)-L(p,z-.05)),i-2,i,25);st.push([iso(s0+x*D),p,d2<0?'rx':'direct',Math.round(L(p,x)*100)])}}}
  ing.sort((a,b)=>a[0]<b[0]?-1:1);st.sort((a,b)=>a[0]<b[0]?-1:1);
  // transits to the birth chart
  const asp=[],AS=[[0,'conjunct'],[60,'sextile'],[90,'square'],[120,'trine'],[180,'opposite']];
  for(const p of ['sun','mercury','venus','mars','jupiter','saturn','uranus','neptune','pluto'])for(const n in N)for(const[ang,nm]of AS)for(const sg of(ang==0||ang==180?[1]:[1,-1])){
    const r=raw[p],f=i=>wrap(r[i]-N[n]-sg*ang);let prev=f(0);
    for(let i=1;i<=days;i++){const c=f(i);if(prev*c<=0&&Math.abs(prev-c)<90){const x=bisect(z=>wrap(L(p,z)-N[n]-sg*ang),i-1,i,30);asp.push([iso(s0+x*D),p,nm,n])}prev=c}}
  asp.sort((a,b)=>a[0]<b[0]?-1:1);
  // eclipses
  const ecl=[];let e=A.SearchGlobalSolarEclipse(T(0));while(e.peak.date.getTime()<s0+days*D){ecl.push([iso(e.peak.date),'solar',e.kind,Math.round(lon('sun',e.peak)*100)]);e=A.NextGlobalSolarEclipse(e.peak)}
  e=A.SearchLunarEclipse(T(0));while(e.peak.date.getTime()<s0+days*D){ecl.push([iso(e.peak.date),'lunar',e.kind,Math.round(lon('moon',e.peak)*100)]);e=A.NextLunarEclipse(e.peak)}
  ecl.sort((a,b)=>a[0]<b[0]?-1:1);
  const natal={};for(const k in N)natal[k]=Math.round(N[k]*100);
  return{start:startKey,days,natal,pos,moon,phase,ing,st,asp,ecl}}
// the moment the sun returns to its birth place in a year, for the birthday event
function solarReturn(N,startKey,days){const D=864e5,s0=Date.parse(startKey+'T00:00Z');for(let i=1;i<=days;i++){const a=wrap(lon('sun',ut(new Date(s0+(i-1)*D)))-N.sun),b=wrap(lon('sun',ut(new Date(s0+i*D)))-N.sun);if(a*b<=0&&Math.abs(a-b)<90)return iso(s0+bisect(z=>wrap(lon('sun',ut(new Date(s0+z*D)))-N.sun),i-1,i,30)*D)}return null}
G.ASTRO={natal,sky,solarReturn,lon:(p,d)=>lon(p,ut(d)),toUTC};
})(typeof window!='undefined'?window:globalThis);
