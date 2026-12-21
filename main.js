// astralytics start-up: first-time setup, working out the sky, then the app
const LS='astralytics',LSK='astralytics-sky',DAY=864e5;
const esc0=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const keyNow=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const loadS=()=>{try{return JSON.parse(localStorage.getItem(LS))||{}}catch{return{}}};
const plain=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function setupForm(p,inApp){p=p||{};return`<div class="setup two">
 <div class="stack">${inApp?'<h2>your details</h2><p>change anything and your sky is worked out again. your goals and to-dos stay.</p>':'<h1>astralytics</h1><p class="ld">your personal cosmic intelligence.</p><p>a daily plan built from your birth chart and your numbers. it opens every time you open a new tab.</p>'}<p class="sm">everything stays in this browser. nothing is sent anywhere.</p></div>
 <form id="setup" class="stack" autocomplete="off" novalidate>
  <label class="field"><span>what should we call you?</span><input type="text" id="su-first" value="${esc0(p.first)}" maxlength="40"></label>
  <label class="field"><span>full name at birth, for your numbers</span><input type="text" id="su-full" value="${esc0(p.full)}" maxlength="120"></label>
  <div class="row2"><label class="field"><span>date of birth</span><input type="date" id="su-date" value="${esc0(p.date)}" min="1900-01-01" max="${keyNow()}"></label><label class="field"><span>time of birth</span><input type="time" id="su-time" value="${esc0(p.time)}" ${p.date&&!p.time?'disabled':''}></label></div>
  <label class="bz"><input type="checkbox" id="su-notime" ${p.date&&!p.time?'checked':''}><span>i don't know my birth time</span></label>
  <label class="field"><span>where you were born</span><input type="text" id="su-city" value="${esc0(p.city)}" placeholder="start typing a city" role="combobox" aria-controls="su-list" aria-expanded="false"></label><div id="su-list" class="clist" role="listbox"></div>   <label class="bz"><input type="checkbox" id="su-biz" ${p.biz?'checked':''}><span>i run a business or a project <span class="sm">(adds a business tab with launch and posting dates)</span></span></label>
  
  <div class="row"><button class="btn f">${inApp?'save and update my sky':'create my sky'}</button>${inApp?'<button type="button" class="lk" id="su-reset">delete all my data</button>':''}</div><p class="sm su-err" id="su-err" role="alert"></p>
 </form></div>`}
function wireSetup(inApp){const f=document.getElementById('setup');if(!f)return;const p=loadS().profile||{},$$=id=>document.getElementById(id);
 let pick=p.lat!=null?{label:p.city,lat:p.lat,lng:p.lng,tz:p.tz}:null;
 const list=$$('su-list'),city=$$('su-city');
 const show=()=>{const v=plain(city.value.trim());list.innerHTML='';if(v.length<2){city.setAttribute('aria-expanded','false');return}
  const a=[],b=[];for(const c of window.CITIES){const n=plain(c[0]);if(n.startsWith(v))a.push(c);else if(n.includes(v)||plain(c[0]+' '+c[2]).startsWith(v))b.push(c);if(a.length>=8)break}
  const L=[...a,...b].slice(0,8);list.innerHTML=L.map((c,i)=>`<button type="button" role="option" data-ci="${window.CITIES.indexOf(c)}">${esc0(c[0])}<span>${esc0([c[1],c[2]].filter(Boolean).join(', '))}</span></button>`).join('')||'<p class="sm">no match. try the nearest bigger city.</p>';city.setAttribute('aria-expanded','true')};
 city.addEventListener('input',()=>{pick=null;show()});
 list.addEventListener('click',e=>{const b=e.target.closest('[data-ci]');if(!b)return;const c=window.CITIES[+b.dataset.ci];pick={label:c[0]+', '+c[2],lat:c[3],lng:c[4],tz:c[5]};city.value=pick.label;list.innerHTML='';city.setAttribute('aria-expanded','false')});
 $$('su-notime').addEventListener('change',e=>{$$('su-time').disabled=e.target.checked;if(e.target.checked)$$('su-time').value=''});
 $$('su-reset')?.addEventListener('click',()=>{if(confirm('delete your birth details, goals and to-dos from this browser? this can\'t be undone.')){localStorage.removeItem(LS);localStorage.removeItem(LSK);location.hash='';location.reload()}});
 f.addEventListener('submit',e=>{e.preventDefault();e.stopPropagation();const err=$$('su-err'),date=$$('su-date').value,nt=$$('su-notime').checked,time=nt?'':$$('su-time').value;
  if(!date){err.textContent='add your date of birth.';return}if(!nt&&!time){err.textContent='add your birth time, or tick "i don\'t know my birth time".';return}if(!pick){err.textContent='pick your birth city from the list.';return}
  const S=loadS();S.profile={...(S.profile||{}),first:$$('su-first').value.trim(),full:$$('su-full').value.trim(),date,time,city:pick.label,lat:pick.lat,lng:pick.lng,tz:pick.tz,mayan:false,biz:$$('su-biz').checked};
  try{localStorage.setItem(LS,JSON.stringify(S));localStorage.removeItem(LSK)}catch{err.textContent='this browser won\'t let the extension save. check your settings.';return}
  location.hash='';location.reload()})}
function showSetup(p){document.documentElement.classList.add('first');document.getElementById('m').innerHTML=`<section class="band"><div class="in">${setupForm(p,0)}</div></section>`;wireSetup(0)}
function run(){const S=loadS(),P=S.profile;if(!P||!P.date||P.lat==null){showSetup(P);return}
 const b={date:P.date,time:P.time||'',lat:P.lat,lng:P.lng,tz:P.tz},sig=JSON.stringify(b),tk=keyNow();let C=null;try{C=JSON.parse(localStorage.getItem(LSK))}catch{}
 const age=C&&C.K?(Date.parse(tk)-Date.parse(C.K.start))/DAY:99;
 if(!C||C.sig!=sig||C.v!==1||age>25||age<0){const nr=ASTRO.natal(b),st=new Date(Date.now()-10*DAY).toISOString().slice(0,10);C={v:1,sig,nr,K:ASTRO.sky(nr.N,st,430)};try{localStorage.setItem(LSK,JSON.stringify(C))}catch{}}
 window.SKY=C.K;window.W=INTERP.build(JSON.parse(JSON.stringify(window.WB)),P,C.nr,C.K,tk);startApp()}
document.getElementById('m').innerHTML='<section class="band"><div class="in"><p class="sm" style="text-align:center;padding:30vh 0">working out your sky…</p></div></section>';
setTimeout(run,20);
