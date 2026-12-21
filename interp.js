// astralytics readings: turns a birth chart and a year of sky into the text the app shows.
(function(G){
const SG='aries taurus gemini cancer leo virgo libra scorpio sagittarius capricorn aquarius pisces'.split(' ');
const RULER=['mars','venus','mercury','moon','sun','mercury','venus','mars','jupiter','saturn','saturn','jupiter'];
const D=864e5,T=s=>Date.parse(s),p2=n=>String(n).padStart(2,'0');
const an=n=>[8,11,18].includes(n)?'an ':'a ',ord=n=>n+(n%10==1&&n%100!=11?'st':n%10==2&&n%100!=12?'nd':n%10==3&&n%100!=13?'rd':'th');
const key=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate()),fromKey=k=>{const[a,b,c]=k.split('-');return new Date(+a,b-1,+c,12)};
const fmt=(t,o)=>new Date(t).toLocaleDateString('en-GB',o).toLowerCase().replace(',','').replace(/\bsept\b/,'sep'),dm=t=>fmt(t,{day:'numeric',month:'short'});
const mname=t=>fmt(t,{month:'short'});
// numerology
const LV=c=>{const i='abcdefghijklmnopqrstuvwxyz'.indexOf(c);return i<0?0:i%9+1};
const red=(n,m)=>{while(n>9&&!(m&&(n==11||n==22||n==33)))n=String(n).split('').reduce((a,b)=>a+ +b,0);return n};
function numbers(full,date,year){
  const s=(full||'').toLowerCase().normalize('NFD').replace(/[^a-z]/g,''),V='aeiou';
  const sum=f=>[...s].filter(f).reduce((a,c)=>a+LV(c),0);
  const[y,m,d]=date.split('-').map(Number);
  const lp=red(date.replace(/-/g,'').split('').reduce((a,b)=>a+ +b,0),1);
  const ex=s?red(sum(()=>1),1):0,so=s?red(sum(c=>V.includes(c)),1):0,pe=s?red(sum(c=>!V.includes(c)),1):0;
  const py=red(red(d)+red(m)+red(year));
  const present=new Set([...s].map(LV)),missing=s?[1,2,3,4,5,6,7,8,9].filter(n=>!present.has(n)):[];
  const cnt={};[...s].forEach(c=>cnt[LV(c)]=(cnt[LV(c)]||0)+1);const most=s?+Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0][0]:0;
  return{lp,ex,so,pe,bd:d,bdr:red(d,1),py,year,missing,most,clean:s}}
// dreamspell kin: counts days from 21 dec 2012 (kin 207), skipping 29 february as that count does
function kin(date){const ref=Date.UTC(2012,11,21),[y,m,d]=date.split('-').map(Number),t=Date.UTC(y,m-1,d===29&&m===2?28:d);let diff=Math.round((t-ref)/D);
  const a=Math.min(ref,t),b=Math.max(ref,t);let leaps=0;for(let yy=new Date(a).getUTCFullYear();yy<=new Date(b).getUTCFullYear();yy++){if((yy%4==0&&yy%100!=0)||yy%400==0){const f=Date.UTC(yy,1,29);if(f>a&&f<=b)leaps++}}
  diff+=diff>=0?-leaps:leaps;return((206+diff)%260+260)%260+1}
const kinOf=k=>({seal:(k-1)%20,tone:(k-1)%13});
function oracle(k){const{seal,tone}=kinOf(k),t=tone+1,off=[1,6,11].includes(t)?0:[2,7,12].includes(t)?12:[3,8,13].includes(t)?4:[4,9].includes(t)?16:8,s1=seal+1;
  const md=x=>(x%20+20)%20;return{seal,tone,guide:md(seal+off),ally:md(19-s1-1),challenge:md(seal+10),hidden:md(21-s1-1),wave:(md((k-tone)-1))%20}}
function build(W,P,NR,K,today){
  const N={};for(const k in K.natal)N[k]=K.natal[k]/100;
  const AS=NR.noTime?Math.floor(N.sun/30):Math.floor(N.asc/30),hs=i=>((i-AS+12)%12)+1,H=W.houses,SI=W.signs;
  const sgn=p=>SG[Math.floor(N[p]/30)],hof=p=>hs(Math.floor(N[p]/30));
  const J0=T(K.start+'T00:00Z'),pos=(p,t)=>{const a=K.pos[p],x=Math.max(0,Math.min(a.length-1.001,(t-J0)/D)),i=Math.floor(x);let d=a[i+1]-a[i];d=((d+18000)%36000+36000)%36000-18000;return((a[i]+d*(x-i))/100+360)%360};
  const td=fromKey(today),m0=new Date(td.getFullYear(),td.getMonth(),1),MK=[...Array(13)].map((_,i)=>key(new Date(m0.getFullYear(),m0.getMonth()+i,1)).slice(0,7));
  const END=+new Date(m0.getFullYear(),m0.getMonth()+13,1),NOW=+td-7*D;
  W.monthKeys=MK;W.range=[key(new Date(NOW)),key(new Date(END-D))];
  const inR=t=>t>=NOW&&t<END;
  const rx=p=>{const o=[];let a=null;const S=K.st.filter(s=>s[1]==p);const first=S[0];if(first&&first[2]=='direct')o.push([J0,T(first[0])]);for(const s of S){if(s[2]=='rx')a=T(s[0]);else if(a){o.push([a,T(s[0])]);a=null}}if(a)o.push([a,J0+K.days*D]);return o};
  const RXM=rx('mercury'),RXA=rx('mars'),RXV=rx('venus'),ECL=K.ecl.map(e=>({t:T(e[0]),type:e[1],kind:e[2],h:hs(Math.floor(e[3]/3000)),lon:e[3]/100}));
  W.rx={mercury:RXM,mars:RXA};W.ecl=ECL.map(e=>e.t);W.hsAS=AS;
  const ev=[],big=[];
  const add=(t,title,act,score,mean,ready)=>{if(!inR(t))return;const e=[new Date(t).toISOString(),title,act,0];ev.push(e);if(score)big.push({e,score,mean,ready})};
  // birthday and the year it opens
  const[by,bmo,bd]=P.date.split('-').map(Number);let bt=null,age=null;
  for(const yy of[td.getFullYear(),td.getFullYear()+1]){const t=+new Date(yy,bmo-1,bmo==2&&bd==29?28:bd,12);if(t>=NOW&&t<END){bt=t;age=yy-by;break}}
  const prof=age!=null?age%12+1:null,profSign=prof?(AS+prof-1)%12:null,profRuler=prof?RULER[profSign]:null;
  if(bt){add(bt,'you turn '+age,'write down what you want from this year, in one sentence. this year is about '+H[prof-1].n+'.',10,
    'your birthday starts your personal new year. this one is '+an(prof)+ord(prof)+' house year, about '+H[prof-1].f+'. '+profRuler+' rules it, so watch what '+profRuler+' does this year.',
    'the week before, write what you want from age '+age+' in one sentence. spend the day with people, not work.')}
  // retrogrades
  const sd=s=>K.st.find(x=>x[1]==s[1]&&x[2]=='direct'&&x[0]>s[0]);
  for(const s of K.st){const t=T(s[0]);
    if(s[1]=='mercury'){if(s[2]=='rx'){const e=sd(s);add(t,'mercury retrograde','until '+(e?dm(T(e[0])):'it turns')+', don\'t sign or launch. reread, back up and confirm every meeting.')}else add(t,'mercury moves forward again','you can sign and launch again. start with what you fixed.')}
    else if(s[1]=='mars'){if(s[2]=='rx'){const e=sd(s);add(t,'mars turns retrograde','until '+(e?dm(T(e[0])):'it turns')+', improve what you have. don\'t start big new things.')}else add(t,'mars moves forward again','start the thing you\'ve been preparing. book the first step today.')}
    else if(s[1]=='venus'){if(s[2]=='rx'){const e=sd(s);add(t,'venus retrograde','until '+(e?dm(T(e[0])):'it turns')+', avoid big purchases and new relationships. revisit old ones.')}else add(t,'venus moves forward again','you can buy, rebrand and start new relationships again.')}}
  // planets changing house
  for(const i of K.ing){const t=T(i[0]),h=hs(i[2]),p=i[1],back=i[3];
    if(p=='jupiter')add(t,'jupiter enters your '+ord(h)+' house'+(back?' again':''),'for about a year, things grow through '+H[h-1].f+'. say yes there.',back?0:6+([1,4,7,10].includes(h)?1:0),'jupiter moves into your '+ord(h)+' house, starting about a year of growth in '+H[h-1].f+'.','decide what you want to grow there, and say yes to the first good opportunity.');
    else if(p=='saturn')add(t,'saturn enters your '+ord(h)+' house'+(back?' again':''),'for two to three years, build '+H[h-1].n+' slowly. set one rule and keep it.',back?0:6,'saturn moves into your '+ord(h)+' house for two to three years: '+H[h-1].f+' becomes a place to build slowly.','pick one habit or rule for that area and keep it.');
    else if(p=='mars')add(t,'mars enters your '+ord(h)+' house','for the next weeks, put your energy into '+H[h-1].f+'.');
    else if(p=='venus')add(t,'venus enters your '+ord(h)+' house','a good few weeks for '+H[h-1].f+': ask, attract and enjoy.')}
  // transits to the birth chart
  const PERS=['sun','moon','asc','mc','venus','mars','mercury'],seen=new Set();
  for(const[w,p,a,n]of K.asp){if(n=='node'||a=='sextile')continue;if(NR.noTime&&(n=='asc'||n=='mc'))continue;const t=T(w),k=p+a+n,hard=a=='square'||a=='opposite';
    const slow=['jupiter','saturn','uranus','neptune','pluto'].includes(p);
    if(p==n&&a=='conjunct'&&['mars','jupiter','saturn'].includes(p)){const R={mars:[6,'mars returns to its place in your chart and starts a new two year cycle of energy.','choose your main goal for the next two years before the day.'],jupiter:[9,'jupiter returns to where it was when you were born. a new twelve year cycle of growth begins.','write what you want the next twelve years to grow into.'],saturn:[10,'saturn returns to where it was when you were born. a big growing up moment: you rebuild your life on your own terms.','decide which commitments are truly yours, and drop the rest.']}[p];
      add(t,p+' returns to your '+p,p=='mars'?'your strongest day for action in two years. start something big.':'a new cycle begins. decide what it\'s for.',seen.has(k)?0:R[0],R[1],R[2]);seen.add(k);continue}
    if(slow&&PERS.includes(n)&&!(p=='jupiter'&&hard)){const sc=(['sun','moon','asc','mc'].includes(n)?1:.7)*({pluto:9,neptune:8,uranus:8,saturn:7,jupiter:a=='conjunct'?8:5}[p])*(a=='trine'?.6:1);
      add(t,p+' '+W.ta[a][0]+' your '+(n=='asc'?'rising sign':n=='mc'?'midheaven':n),W.outer[p][1],seen.has(k)?0:Math.round(sc),W.outer[p][0]+' '+W.aspv[a]+' '+W.pdesc[n]+'.'+(hard||a=='conjunct'?' this is one of the big moments of your year.':''),W.outer[p][1]);seen.add(k)}
    else if(p=='mars'&&['sun','moon','asc','mc'].includes(n)&&a!='trine')add(t,'mars '+W.ta[a][0]+' your '+(n=='asc'?'rising sign':n=='mc'?'midheaven':n),W.tip.mars[hard?1:0]);
    else if((p=='venus'||p=='sun')&&a=='conjunct'&&['sun','moon','asc','venus','mc'].includes(n))add(t,p+' on your '+(n=='asc'?'rising sign':n=='mc'?'midheaven':n),W.tip[p][0])}
  // eclipses
  for(const e of ECL){const near=PERS.filter(n=>!(NR.noTime&&(n=='asc'||n=='mc'))).find(n=>Math.abs(((e.lon-N[n])%360+540)%360-180)<5);
    add(e.t,e.kind+' '+e.type+' eclipse in your '+ord(e.h)+' house'+(near?', near your '+(n=>n=='asc'?'rising sign':n=='mc'?'midheaven':n)(near):''),'a reset for '+H[e.h-1].f+'. keep the week light and decide big things after.',(e.type=='solar'?6:4)+(near?3:0),(/^[aeiou]/.test(e.kind)?'an ':'a ')+e.kind+' '+e.type+' eclipse in your '+ord(e.h)+' house shakes up '+H[e.h-1].f+'. some things end, new ones start.','keep the week around it light. notice what changes, and decide big things a week later.')}
  // the new moon in the 12th house
  for(const ph of K.phase){if(ph[1]!='new')continue;const h=hs(Math.floor(ph[2]/3000));if(h==12){const t=T(ph[0]);if(inR(t))big.push({e:[new Date(t).toISOString(),'new moon in your 12th house','write down the one thing you most want, in one sentence. then do one small thing towards it.',0],score:6,mean:'the one new moon of the year in your 12th house, the house of manifesting. the best day of the year to start something privately.',ready:'keep that evening free and write down the one thing you most want.',ph:1})}}
  // life chapters (vimshottari)
  const LORD=['ketu','venus','sun','moon','mars','rahu','jupiter','saturn','mercury'],YRS=[7,20,6,10,7,18,16,19,17];
  const nk=N.moon/(360/27),li=Math.floor(nk)%9,birth=T(NR.when),per=[];let t0=birth-(nk%1)*YRS[li]*365.25*D;
  for(let k=0;k<20;k++){const L=(li+k)%9,t1=t0+YRS[L]*365.25*D;per.push({l:LORD[L],y:YRS[L],a:t0,b:t1});t0=t1}
  for(const p of per)if(p.a>=NOW&&p.a<END&&p.a>birth+D)add(p.a,an(p.y)+p.y+' year '+W.dasha[p.l][0]+' chapter begins',W.dasha[p.l][1],9,'a new '+p.y+' year chapter ruled by '+p.l+' begins, give or take a few days: '+W.dasha[p.l][1],'mark the day, and write what you want this chapter to be about.');
  ev.sort((a,b)=>a[0]<b[0]?-1:1);
  // pick the big dates: highest scores, at most two a month
  const pick=[],perM={};for(const b of big.sort((a,b)=>b.score-a.score)){const mm=b.e[0].slice(0,7);if((perM[mm]||0)>=2||pick.length>=8)continue;perM[mm]=(perM[mm]||0)+1;pick.push(b)}
  pick.sort((a,b)=>a.e[0]<b.e[0]?-1:1);W.big={};for(const b of pick){if(b.ph){ev.push(b.e)}b.e[3]=1;W.big[b.e[0].slice(0,10)]=[b.mean,b.ready]}
  ev.sort((a,b)=>a[0]<b[0]?-1:1);W.events=ev;
  // quiet days text
  W.windows={};let wi=0;K.moon.forEach(m=>{if(hs(m[1])==12)W.windows[m[0].slice(0,10)]=W.windowsList[wi++%W.windowsList.length]});
  // months
  const ov=(L,a,b)=>L.filter(([x,y])=>x<b&&y>a);
  W.months=MK.map(k=>{const a=+fromKey(k+'-01'),b=+new Date(+k.slice(0,4),+k.slice(5),1),mid=a+14*D,h=hs(Math.floor(pos('sun',mid)/30)),S=W.sunM[h];
    const mr=ov(RXM,a,b)[0],ar=ov(RXA,a,b)[0],ec=ECL.find(e=>e.t>=a&&e.t<b),bg=pick.find(x=>T(x.e[0])>=a&&T(x.e[0])<b);
    let r='the sun moves through your '+ord(h)+' house ('+H[h-1].n+') for most of the month, so '+S[1]+'.';
    if(mr)r+=' mercury is retrograde from '+dm(mr[0])+' to '+dm(mr[1])+', so wait to sign or launch.';
    if(ar)r+=' mars is retrograde until '+dm(ar[1])+', so improve what exists before you add more.';
    if(ec)r+=' an eclipse on '+dm(ec.t)+' shakes up your '+ord(ec.h)+' house.';
    if(bg)r+=' big date: '+bg.e[1]+' on '+dm(T(bg.e[0]))+'.';
    const w=mr?'signing or launching between '+dm(mr[0])+' and '+dm(mr[1])+'.':ec?'big decisions in the week of '+dm(ec.t)+'.':S[2]+'.';
    return{k,t:S[0],r,d:H[h-1].m.slice(0,3),w}});
  // business seasons
  const days=[];for(let t=+td;t<END;t+=D){const lab=RXM.some(([a,b])=>t>=a&&t<b)?'merc':ECL.some(e=>Math.abs(e.t-t)<=7*D)?'ecl':RXA.some(([a,b])=>t>=a&&t<b)?'mars':String(hs(Math.floor(pos('sun',t+D/2)/30)));days.push([t,lab])}
  let runs=[];for(const[t,l]of days){const r=runs.at(-1);if(r&&r.l==l)r.b=t;else runs.push({l,a:t,b:t})}
  for(let i=1;i<runs.length;i++)if((runs[i].b-runs[i].a)/D<4&&i<runs.length){runs[i-1].b=runs[i].b;runs.splice(i,1);i--}
  for(let i=1;i<runs.length;i++)if(runs[i].l==runs[i-1].l){runs[i-1].b=runs[i].b;runs.splice(i,1);i--}
  W.seasons=runs.map(r=>{const d=W.seasonDef[r.l];return[key(new Date(r.a)),key(new Date(r.b)),d[0],d[1],d[2],d[3]]});
  // the year at a glance tags
  const hrun=p=>{const o=[];for(let t=J0;t<END;t+=D){const h=hs(Math.floor(pos(p,t)/30)),r=o.at(-1);if(r&&r.h==h)r.b=t+D;else o.push({h,a:t,b:t+D})}const f=o.filter(r=>r.b-r.a>5*D&&r.b>NOW);if(f[0]&&f[0].a<=J0+D)f[0].a=J0-400*D;return f};
  const L=[];
  L.push({p:'jupiter',v:'grow',s:hrun('jupiter').map(r=>[r.a,r.b,H[r.h-1].n,'h','things grow through '+H[r.h-1].f+'. say yes there.'])});
  L.push({p:'saturn',v:'build slowly',s:hrun('saturn').map(r=>[r.a,r.b,H[r.h-1].n,'','build '+H[r.h-1].n+' slowly: '+H[r.h-1].f+'. keep one rule there.'])});
  const ms=[];for(const r of hrun('mars')){let a=r.a;const cuts=RXA.filter(([x,y])=>y>r.a&&x<r.b);if(!cuts.length){ms.push([r.a,r.b,H[r.h-1].n,'','put your energy into '+H[r.h-1].f+'.']);continue}for(const[x,y]of cuts){if(x>a)ms.push([a,x,H[r.h-1].n,'','put your energy into '+H[r.h-1].f+'.']);ms.push([Math.max(x,r.a),Math.min(y,r.b),'review','r','don\'t push. improve what you already have.']);a=Math.min(y,r.b)}if(a<r.b)ms.push([a,r.b,H[r.h-1].n,'','put your energy into '+H[r.h-1].f+'.'])}
  L.push({p:'mars',v:'act',s:ms.filter(x=>x[1]-x[0]>2*D)});
  L.push({p:'mercury retrograde',v:'edit',s:RXM.filter(([a,b])=>b>NOW&&a<END).map(([a,b])=>[a,b,'edit','h','reread, back up, rewrite. wait to sign or launch.'])});
  L.push({p:'your life',v:'chapter',q:1,s:per.filter(p=>p.b>NOW&&p.a<END).map(p=>[p.a,Math.min(p.b,END),W.dasha[p.l][0]+', year '+(Math.floor((Math.max(p.a,NOW)-p.a)/(365.25*D))+1)+' of '+p.y,p.a>NOW?'r':'',W.dasha[p.l][1]])});
  W.layers=L;
  // the year overview
  const jr=hrun('jupiter'),sr=hrun('saturn'),cl=r=>Math.min(r.b,END)-Math.max(r.a,NOW),jm=jr.slice().sort((a,b)=>cl(b)-cl(a))[0],sm=sr.slice().sort((a,b)=>cl(b)-cl(a))[0];
  const top=pick.filter(b=>/^(pluto|neptune|uranus|saturn|jupiter) /.test(b.e[1])&&!/enters/.test(b.e[1]))[0];
  W.y27={h:prof?'a year about '+H[prof-1].n:'your year ahead',
    lead:(age!=null?'you turn '+age+' on '+dm(bt)+', which opens '+an(prof)+ord(prof)+' house year: '+H[prof-1].f+'. ':'')+'jupiter, the planet of growth, spends most of the year in your '+ord(jm.h)+' house ('+H[jm.h-1].n+'), and saturn, the planet of effort, in your '+ord(sm.h)+' house ('+H[sm.h-1].n+').',
    all:[...(prof?[[an(prof)+ord(prof)+' house year','from your birthday','the year is about '+H[prof-1].f+'. '+profRuler+' rules it, so you get further by working with '+profRuler+': '+W.pdesc[profRuler]+'.']]:[]),
      ...(top?[[top.e[1],dm(T(top.e[0])),top.mean.replace(' this is one of the big moments of your year.','')+' '+top.ready]]:[]),
      ['jupiter in your '+ord(jm.h)+' house',(jm.a<+td?'until ':dm(jm.a)+' to ')+dm(jm.b),'growth comes through '+H[jm.h-1].f+'. say yes to chances there.'],
      ['saturn in your '+ord(sm.h)+' house',(sm.a<+td?'until ':dm(sm.a)+' to ')+dm(sm.b),'build '+H[sm.h-1].n+' slowly: one rule, kept every week.']].slice(0,3),
    chapters:(()=>{const cut=new Set([+td]);[...jr,...sr].forEach(r=>{if(r.a>+td+20*D&&r.a<END-20*D)cut.add(r.a)});let c=[...cut].sort((a,b)=>a-b);c=c.filter((x,i)=>i==0||x-c[i-1]>40*D);if(c.length<2){c=[0,1,2,3].map(i=>+new Date(m0.getFullYear(),m0.getMonth()+i*3,1))}c=c.slice(0,4);
      let pj=0;return c.map((a,i)=>{const b=i<c.length-1?c[i+1]:END,mid=(a+b)/2,jh=hs(Math.floor(pos('jupiter',mid)/30)),sh=hs(Math.floor(pos('saturn',mid)/30)),eh=hs(Math.floor(pos('mars',mid)/30)),R=RXA.some(([x,y])=>x<b&&y>a);
        const ttl=jh==pj?'build '+H[sh-1].n+' slowly':'grow '+H[jh-1].n;pj=jh;return[mname(a)+' to '+mname(b-D),ttl,'jupiter in your '+ord(jh)+' house grows '+H[jh-1].f+'. saturn in your '+ord(sh)+' house asks for patience with '+H[sh-1].n+'. '+(R?'mars is retrograde for part of it, so review before you push.':'mars puts your energy into '+H[eh-1].n+'.')]})})()};
  // the person
  const sun=SI[sgn('sun')],mo=SI[sgn('moon')],ri=SI[SG[AS]],ma=SI[sgn('mars')];
  const nu=numbers(P.full,P.date,new Date(+td+182*D).getFullYear()),NM=W.nums;
  const cr=(p,lab)=>[lab||sgn(p)+' '+(p=='asc'?'rising':p),W.roles[p],SI[p=='asc'?SG[AS]:sgn(p)].style+'.'+(p=='asc'||p=='sun'?' your gift: '+SI[p=='asc'?SG[AS]:sgn(p)].gift+'.':'')+(p=='asc'?'':' it shows up most in '+H[hof(p)-1].f+' ('+ord(hof(p))+' house).')];
  W.me={purpose:'you\'re here '+sun.purpose,
    essence:'your '+sgn('sun')+' sun in the '+ord(hof('sun'))+' house points this at '+H[hof('sun')-1].f+'. your '+sgn('moon')+' moon needs '+mo.need+(NR.noTime?'.':', and your '+SG[AS]+' rising meets the world as someone '+ri.style+'.'),
    chart:[...(NR.noTime?[]:[cr('asc',SG[AS]+' rising')]),cr('sun'),cr('moon'),cr('mercury'),cr('venus'),cr('mars'),...(NR.noTime?[cr('jupiter'),cr('saturn')]:[cr('saturn')])],
    nums:[...(nu.lp?[[nu.lp,'life path','your path: '+NM[nu.lp].core+'. you learn by '+NM[nu.lp].learn+'.']]:[]),...(nu.ex?[[nu.ex,'expression','what you\'re built to do: '+NM[nu.ex].does+'.'],[nu.so,'soul urge','what you secretly want: '+NM[nu.so].wants+'.'],[nu.pe,'personality','what people meet first: '+NM[nu.pe].seen+'.']]:[]),[nu.bd,'birthday','a gift you were born with: '+NM[nu.bdr].gift+'.'],[nu.py,nu.year+', your personal year',NM[nu.py].year+'.']],
    how:'pythagorean numerology'+(nu.clean?', using the full name you gave: '+P.full.toLowerCase():'')+'. life path adds every digit of your birth date. expression adds every letter of your name, soul urge the vowels, personality the consonants. 11, 22 and 33 are kept as master numbers. personal year adds your birth day and month to the year.',
    drift:[['you '+sun.shadow,'your '+sgn('sun')+' side is running on empty',sun.practice],['you stop giving yourself '+mo.need,'your '+sgn('moon')+' moon needs refilling','book time for '+mo.need+' this week.'],...(nu.lp?[[NM[nu.lp].drift[0],'it\'s the old habit of life path '+nu.lp,NM[nu.lp].drift[1]+'.']]:[]),...(NR.noTime?[]:[['you '+ri.shadow,'your '+SG[AS]+' rising is on autopilot',ri.practice]])].slice(0,4),
    remind:W.remind,nu};
  if(false){ // the mayan sign is only in emi's own appconst k=kin(P.date),o=oracle(k),S=W.seals,SD=W.sealDo,TN=W.tones,sl=i=>S[i];
    const next=[];{const ref=kin(today);let d=(k-ref+260)%260;let t=+td+d*D;for(let i=0;i<3&&t<END;i++){next.push(t);t+=260*D}}
    W.me.kin={k,name:S[o.seal].split(' ')[0]+' '+TN[o.tone][0]+' '+S[o.seal].split(' ')[1],next,list:[
      ['your seal: '+sl(o.seal),'you '+SD[o.seal]+'.'],['your tone: '+TN[o.tone][0]+', '+(o.tone+1),TN[o.tone][1]],['your guide: '+sl(o.guide),'when you\'re unsure, '+SD[o.guide]+'.'],['your ally: '+sl(o.ally),'easy energy for you: '+SD[o.ally]+'.'],['your challenge: '+sl(o.challenge),'your growth edge: learn to '+SD[o.challenge]+'.'],['your hidden gift: '+sl(o.hidden),'a strength you don\'t always see: you '+SD[o.hidden]+'.'],['your wavespell: '+sl(o.wave),'your long term lesson: '+SD[o.wave]+'.']]}}
  else W.me.kin=null;
  W.her=[...(NR.noTime?[]:[[SG[AS]+' rising','your presence','at your best you arrive '+ri.style+'.',ri.practice]]),[sgn('sun')+' sun','your identity','at your best you '+sun.purpose.replace(/^to /,'')+'.',sun.practice],[sgn('moon')+' moon','your heart','you give yourself '+mo.need+', so you have more to give.','book time for '+mo.need+' this week.'],[sgn('mars')+' mars','your action','you act '+ma.act+'.',ma.practice]];
  // higher self: a declaration and habits from this person's chart. the 12th house (the part of the chart you keep private) leads.
  const HS_SUN={aries:"i go first. i don't wait to be picked.",taurus:"i build slowly and i don't apologise for my pace.",gemini:"i say what i think, and i'm allowed to change my mind.",cancer:"i protect what matters to me, starting with myself.",leo:"i let myself be seen without shrinking.",virgo:"i finish things. done is better than perfect.",libra:"i choose peace that doesn't cost me myself.",scorpio:"i go deep and i don't fake it.",sagittarius:"i follow what feels true, even when it's far away.",capricorn:"i don't trade my future for quick approval.",aquarius:"i don't need to fit in to belong.",pisces:"i trust what i feel before i can explain it."};
  const HS_MOON={aries:"i can feel it fast and still choose what i do.",taurus:"i give myself comfort without guilt.",gemini:"i say how i feel in simple words.",cancer:"i can be sensitive and strong at the same time.",leo:"i don't need applause to know i matter.",virgo:"i'm allowed to rest before everything is fixed.",libra:"i can keep the peace and keep my opinion.",scorpio:"i let people in without handing over my life.",sagittarius:"i give myself room to breathe.",capricorn:"i let people help me.",aquarius:"i can be close to people and still be free.",pisces:"i hold my boundaries, softly and firmly."};
  const HS_MARS={aries:"i act on it today, not someday.",taurus:"i keep going after everyone else stops.",gemini:"i start with a conversation, then i move.",cancer:"i fight for what i love without apologising.",leo:"i take the lead out loud.",virgo:"i act before it's perfect, then i fix it.",libra:"i can disagree and still be kind.",scorpio:"i commit fully or not at all.",sagittarius:"i take the risk and learn on the way.",capricorn:"i do the work even when nobody is watching.",aquarius:"i break the rules that don't fit me.",pisces:"i act on my intuition instead of waiting for proof."};
  const HS_ASC={aries:"i walk in like i belong there.",taurus:"i take my time. silence doesn't scare me.",gemini:"i'm curious out loud.",cancer:"i lead with warmth, not with walls.",leo:"i take up the space i'm given.",virgo:"i show up prepared and stay calm.",libra:"i'm gracious, and i still say no.",scorpio:"i don't need to explain myself to everyone.",sagittarius:"i bring the honesty and the joke.",capricorn:"i'm taken seriously because i take myself seriously.",aquarius:"i'm not here to be like everyone else.",pisces:"i stay soft without being a pushover."};
  const HS_12={aries:"i stop hiding my anger. it shows me where my limits are.",taurus:"i let myself want things, out loud.",gemini:"i say the thing i was going to keep to myself.",cancer:"i let myself need people.",leo:"i let myself be proud of my work in public.",virgo:"i stop criticising myself in private.",libra:"i stop keeping the peace at my own expense.",scorpio:"i let my power show.",sagittarius:"i believe in my own big plans.",capricorn:"i let myself be ambitious without guilt.",aquarius:"i let my unusual ideas out.",pisces:"i trust the quiet voice. it's usually right."};
  const HS_P12={sun:"i stop working in the background. i put my name on it.",moon:"i tell people what i need instead of hoping they'll guess.",mercury:"i write it down and i say it out loud.",venus:"i let myself be loved where people can see it.",mars:"i stop fighting myself.",jupiter:"i trust that i'm looked after, so i take the chance.",saturn:"i'm allowed to rest without earning it."};
  const HS_PAT={aries:['reacting straight away','pausing, then acting'],taurus:["staying where it's comfortable",'taking the next step'],gemini:['scattering your attention','finishing one thing'],cancer:['looking after everyone else first','looking after yourself first'],leo:['waiting to be noticed','putting yourself forward'],virgo:['overthinking',"acting before it's perfect"],libra:['keeping the peace','saying the boundary'],scorpio:['keeping it all inside','saying what you really feel'],sagittarius:['starting too many things','committing to one'],capricorn:['looking for validation','trusting your decision'],aquarius:['holding people at a distance','letting people in'],pisces:['waiting for permission','taking initiative']};
  const tw=SG[(AS+11)%12],p12=['sun','moon','mercury','venus','mars','jupiter','saturn'].filter(p=>hof(p)==12);
  const dl=['i trust myself.',HS_SUN[sgn('sun')],HS_12[tw],...(p12.length?[HS_P12[p12[0]]]:[]),...(NR.noTime?[]:[HS_ASC[SG[AS]]]),HS_MARS[sgn('mars')],HS_MOON[sgn('moon')]];
  W.decl=[...new Set(dl)].slice(0,7).concat('my actions match the life i say i want.').join('\n');
  W.hsDesc='your higher self is you on your best day. it lives in your 12th house, the part of your chart you keep private'+(NR.noTime?'':', and yours is in '+tw)+'. it starts with what you stop hiding.';
  {const seen=new Set(),pp=[];[tw,sgn('sun'),sgn('mars'),sgn('moon'),...(NR.noTime?[]:[SG[AS]]),sgn('saturn'),sgn('mercury'),sgn('venus')].forEach(z=>{if(!seen.has(z)&&pp.length<6){seen.add(z);pp.push(HS_PAT[z])}});
   ['capricorn','pisces','virgo','libra','leo','scorpio'].forEach(z=>{if(!seen.has(z)&&pp.length<6){seen.add(z);pp.push(HS_PAT[z])}});W.patterns=pp}
  W.lesson=(nu.missing.length?nu.missing.slice(0,2):[nu.py]).map(n=>{const Ls=W.lessons[n]||W.lessons[red(n)];return{n:String(n),t:Ls.t,r:[['why',nu.missing.length?'no letter in your name carries a '+n+', so life keeps teaching it.':'it\'s your personal year number.'],['avoiding it',Ls.av],['practise',Ls.pr],['learned when',Ls.ln]]}});
  W.lessonIntro=nu.missing.length?'your name has no letters worth '+nu.missing.slice(0,2).join(' or ')+', so these are the lessons that keep coming back. this year, practise them on purpose.':'your name carries every number from 1 to 9, so your lesson this year is your personal year number.';
  W.about={born:P.date+(NR.noTime?', time unknown':', '+P.time)+', '+P.city,noTime:NR.noTime};
  return W}
G.INTERP={build,numbers,kin,oracle};
})(typeof window!='undefined'?window:globalThis);
