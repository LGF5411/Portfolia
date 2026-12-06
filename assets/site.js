/* Lobby site: one script for every page.
   Home: the evening goes by as you scroll (the call window rises to the centre, the sun sets, the city lights up).
   Other pages: the night after it (stars, the city at the bottom of the page).
   And the working parts: the latest release, the version list, the bug report form, the call server status,
   and buttons that suit the visitor's system. Built from site/src/site.js by site/src/build.py (it fills in the icons). */
(function(){
'use strict';
var D=document,root=D.documentElement,CFG=window.LOBBY_CONFIG||{},RU=root.lang==='ru',SITE='https://lobby-voice.online';
function $(s,c){return (c||D).querySelector(s)}
function $$(s,c){return [].slice.call((c||D).querySelectorAll(s))}
function clamp(v,a,b){return v<a?a:v>b?b:v}
function sstep(a,b,v){var t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)}
function rng(s){return function(){s|=0;s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
var ICO={phone:'<svg class="i" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" ><path d="M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384" /></svg>',msg:'<svg class="i" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" ><path d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719" /></svg>',music:'<svg class="i" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" ><path d="M21 16V3a1 1 0 0 0-1.28-.96l-10 2.917a1 1 0 0 0-.72.96V19" /><circle cx="18" cy="16" r="3" /><circle cx="6" cy="19" r="3" /></svg>',link:'<svg class="i" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" ><path d="m11 6 1.5-1.5a5 5 0 0 1 8.415 3.51A5 5 0 0 1 19.5 11.5L18 13" /><path d="m13 18-1.5 1.5a5 5 0 0 1-8.415-3.51A5 5 0 0 1 4.5 12.5L6 11" /><path d="m9 15 6-6" /></svg>',clutch:'<svg class="i" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" ><circle cx="12" cy="12" r="10" /><line x1="22" x2="18" y1="12" y2="12" /><line x1="6" x2="2" y1="12" y2="12" /><line x1="12" x2="12" y1="6" y2="2" /><line x1="12" x2="12" y1="22" y2="18" /></svg>',check:'<svg class="i" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" ><path d="M20 6 9 17l-5-5" /></svg>',play:'<svg class="i" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" ><path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" /></svg>',pause:'<svg class="i" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" ><rect x="14" y="3" width="5" height="18" rx="1" /><rect x="5" y="3" width="5" height="18" rx="1" /></svg>'};
var T=RU?{
  copied:'Ссылка скопирована',play:'Включить анимации',pause:'Остановить анимации',nick:'Твой ник',download:'Скачать',
  online:'Работает',offline:'Не отвечает',mb:' МБ',share:'Lobby — бесплатный голосовой чат для Windows',
  mon:['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'],
  ph:{day:'День',sunset:'Золотой час',dusk:'Сумерки',night:'Ночь'},
  cut:'(Текст сокращён, чтобы письмо открылось. Если нужно, допиши остальное здесь.)',attach:'Если есть скриншот, приложи его к письму.',
  story:['<b>Kristjan</b> начал звонок','<b>Den</b> иду, дай две минуты','<b>Kristjan</b> включил «Night Drift»','<b>Lisa</b> зашла по ссылке','<b>Lisa</b> трек огонь','<b>Den</b> нажал «Клатч»','<b>Maria</b> ещё катку?']
}:{
  copied:'Link copied',play:'Play animations',pause:'Pause animations',nick:'Your nickname',download:'Download',
  online:'Online',offline:'Not answering',mb:' MB',share:'Lobby, free voice chat for Windows',
  mon:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
  ph:{day:'Afternoon',sunset:'Golden hour',dusk:'Dusk',night:'Night'},
  cut:'(The text was shortened so the email opens. Add the rest here if needed.)',attach:'If you have a screenshot, attach it to this email.',
  story:['<b>Kristjan</b> started a call','<b>Den</b> coming, give me two minutes','<b>Kristjan</b> played “Night Drift”','<b>Lisa</b> joined by link','<b>Lisa</b> this track is fire','<b>Den</b> pressed Clutch','<b>Maria</b> one more round?']
};

/* motion: on by default; boot.js has already applied the visitor's own switch (footer button or ?motion=reduce) */
var soft=root.classList.contains('motion-soft');
root.classList.add('motion-ready');

/* buttons that suit the system: Windows downloads; elsewhere the browser version comes first */
var isWin=root.classList.contains('os-win'),WEB=/^https:\/\//.test(CFG.webApp||'')?CFG.webApp:'';
$$('[data-web-app]').forEach(function(a){if(WEB)a.href=WEB;else a.hidden=true});
if(!isWin){
  $$('[data-not-windows]').forEach(function(n){n.hidden=false});
  if(WEB)$$('.cta').forEach(function(c){var w=$('[data-k=win]',c),b=$('[data-k=web]',c);if(!w||!b)return;b.className='btn';w.hidden=true;c.insertBefore(b,c.firstChild)});
}
if(!CFG.accounts)$$('[data-account-link]').forEach(function(a){a.hidden=true});
$$('[data-share]').forEach(function(b){b.addEventListener('click',function(){var url=SITE+(RU?'/ru/download':'/download'),lab=$('span',b),old=lab.textContent;function done(t){lab.textContent=t;setTimeout(function(){lab.textContent=old},2200)}
  if(navigator.share)navigator.share({title:'Lobby',text:T.share,url:url}).catch(function(){});
  else if(navigator.clipboard)navigator.clipboard.writeText(url).then(function(){done(T.copied)},function(){done(url)});
  else done(url);})});

/* the latest release from GitHub: installer link, version, size, date. The page already holds working values,
   so if GitHub is down or rate-limited nothing changes. Answers are kept for 10 minutes in the tab. */
var REL_HOME='https://github.com/LGF5411/lobby-releases/',REL_API='https://api.github.com/repos/LGF5411/lobby-releases/releases';
function fmtSize(b){var s=(b/1048576).toFixed(1);return(RU?s.replace('.',','):s)+T.mb}
function fmtDate(t){return t.getUTCDate()+' '+T.mon[t.getUTCMonth()]+' '+t.getUTCFullYear()}
function getJSON(url,key){var c=null;try{c=JSON.parse(sessionStorage.getItem(key))}catch(e){}
  if(c&&c.t&&Date.now()-c.t<6e5&&c.d)return Promise.resolve(c.d);
  if(!window.fetch)return Promise.resolve(null);
  return fetch(url,{headers:{Accept:'application/vnd.github+json'}}).then(function(r){return r.ok?r.json():null}).then(function(d){if(d)try{sessionStorage.setItem(key,JSON.stringify({t:Date.now(),d:d}))}catch(e){}return d}).catch(function(){return null})}
function readRelease(d){
  var a=(d&&d.assets||[]).filter(function(x){return/-setup\.exe$/i.test(x.name||'')})[0];
  if(!a||typeof a.browser_download_url!=='string'||a.browser_download_url.indexOf(REL_HOME)!==0)return null;
  var r={url:a.browser_download_url,file:a.name},v=/(\d+\.\d+\.\d+[\w.-]*)$/.exec(d.tag_name||''),t=new Date(d.published_at);
  if(a.size>0)r.size=fmtSize(a.size);if(v)r.version=v[1];if(!isNaN(t)){r.date=fmtDate(t);r.iso=t.toISOString().slice(0,10)}
  return r;
}
function showRelease(r){
  if(!r)return;
  $$('[data-installer]').forEach(function(a){a.href=r.url});
  if(r.size)$$('[data-rel-size]').forEach(function(e){e.textContent=r.size});
  if(r.version)$$('[data-rel-version]').forEach(function(e){e.textContent=r.version});
  if(r.file)$$('[data-rel-file]').forEach(function(e){e.textContent=r.file});
  if(r.date)$$('[data-rel-date]').forEach(function(e){e.textContent=r.date;if(r.iso)e.setAttribute('datetime',r.iso)});
}
if($('[data-installer],[data-rel-size],[data-rel-version],[data-rel-date],[data-rel-file]'))getJSON(REL_API+'/latest','lobby-rel-latest').then(function(d){showRelease(readRelease(d))});
/* every version, newest first (news page) */
$$('[data-releases]').forEach(function(list){
  var first=$('li',list);if(!first)return;var ic=$$('svg',first).map(function(s){return s.outerHTML});
  function esc(v){return String(v).replace(/[&<>"']/g,function(c){return'&#'+c.charCodeAt(0)+';'})}
  function num(v){return v.split('.').map(Number)}
  function newer(a,b){var x=num(a.v),y=num(b.v);for(var i=0;i<3;i++)if(x[i]!==y[i])return y[i]-x[i];return 0}
  getJSON(REL_API+'?per_page=50','lobby-rel-all').then(function(d){
    var rs=(Array.isArray(d)?d:[]).filter(function(x){return x&&!x.draft&&!x.prerelease}).map(function(x){
      var a=(x.assets||[]).filter(function(y){return/-setup\.exe$/i.test(y.name||'')})[0],v=/(\d+\.\d+\.\d+)$/.exec(x.tag_name||''),t=new Date(x.published_at);
      if(!a||!v||isNaN(t)||!(a.size>0)||typeof a.browser_download_url!=='string'||a.browser_download_url.indexOf(REL_HOME)!==0)return null;
      return{v:v[1],iso:t.toISOString().slice(0,10),date:fmtDate(t),size:fmtSize(a.size),url:a.browser_download_url}}).filter(Boolean).sort(newer);
    if(rs.length)list.innerHTML=rs.map(function(r){return'<li><span>'+ic[0]+'<b>'+esc(r.v)+'</b></span><span>'+ic[1]+'<time datetime="'+esc(r.iso)+'">'+esc(r.date)+'</time></span><span>'+ic[2]+esc(r.size)+'</span><a href="'+esc(r.url)+'">'+ic[3]+T.download+'</a></li>'}).join('');
  });
});

/* bug report: straight to us when the backend is on, otherwise a prefilled email */
var MAILTO_MAX=1900;
function reportMail(to,kind,version,reply,what){
  var enc=encodeURIComponent;
  function make(text,cut){return'mailto:'+to+'?subject='+enc('Lobby bug: '+kind)+'&body='+enc('Kind of problem: '+kind+'\nLobby version: '+(version||'not given')+'\nReply email: '+(reply||'not given')+'\n\nWhat happened:\n'+text+'\n'+(cut?'\n'+T.cut+'\n':'')+'\n'+T.attach+'\n').replace(/%0D%0A|%0A/g,'%0D%0A')}
  var url=make(what,false);if(url.length<=MAILTO_MAX)return url;
  var ch=Array.from(what),lo=0,hi=ch.length;
  while(lo<hi){var mid=Math.ceil((lo+hi)/2);if(make(ch.slice(0,mid).join('')+'…',true).length<=MAILTO_MAX)lo=mid;else hi=mid-1}
  var text=ch.slice(0,lo).join(''),sp=text.lastIndexOf(' ');if(sp>lo*.8)text=text.slice(0,sp);
  return make(text.trim()+'…',true);
}
$$('form[data-report]').forEach(function(f){
  var msg=$('.form-msg',f),again=$$('[data-mailto-again]',f),btn=$('button[type=submit]',f);
  function say(name){if(!msg)return;$$('[data-msg]',msg).forEach(function(el){el.hidden=el.dataset.msg!==name});msg.classList.add('show');msg.scrollIntoView({block:'nearest',behavior:soft?'auto':'smooth'})}
  var useApi=!!(CFG.reportApi&&CFG.supabaseUrl&&window.fetch&&window.FormData);
  $$('[data-api]',f.closest('main')||f).forEach(function(el){el.hidden=(el.dataset.api==='on')!==useApi});
  var file=$('input[type=file]',f),drop=file&&file.closest('.drop'),dropText=drop&&$('.drop-text',drop),dropIdle=dropText&&dropText.textContent;
  if(file)file.addEventListener('change',function(){dropText.textContent=file.files.length?file.files[0].name:dropIdle});
  function val(n){return(f.elements[n]&&f.elements[n].value||'').trim()}
  function mail(what){var url=reportMail(f.dataset.mailto,val('kind')||'Other',val('version'),val('reply'),what);again.forEach(function(l){l.href=url});return url}
  var busy=false;
  f.addEventListener('submit',function(e){
    e.preventDefault();if(busy)return;
    var what=val('what');
    if(!what){say('empty');f.elements.what.focus();return}
    if(!useApi){var url=mail(what);say('sent');location.href=url;return}
    if(file&&file.files[0]&&file.files[0].size>5*1024*1024){say('too_large');return}
    var fd=new FormData();
    fd.set('kind',val('kind')||'Other');fd.set('what',what);fd.set('version',val('version'));fd.set('reply',val('reply'));fd.set('lang',RU?'ru':'en');fd.set('website',val('website'));
    if(file&&file.files[0])fd.set('screenshot',file.files[0]);
    busy=true;btn.disabled=true;
    fetch(CFG.supabaseUrl.replace(/\/+$/,'')+'/functions/v1/report',{method:'POST',body:fd,headers:CFG.supabaseKey?{apikey:CFG.supabaseKey}:{}})
      .then(function(res){return res.json().catch(function(){return{ok:false,error:'server'}})})
      .then(function(d){if(d&&d.ok){f.reset();if(dropText)dropText.textContent=dropIdle;say('api-ok');return}
        var err=d&&d.error;if(err==='rate'||err==='too_large'||err==='bad_image'||err==='invalid'){say(err);return}mail(what);say('server')})
      .catch(function(){mail(what);say('server')})
      .then(function(){busy=false;btn.disabled=false});
  });
});

/* is the call server answering (support page) */
if(CFG.status&&CFG.supabaseUrl&&window.fetch)$$('[data-status]').forEach(function(el){
  fetch(CFG.supabaseUrl.replace(/\/+$/,'')+'/functions/v1/status',{headers:CFG.supabaseKey?{apikey:CFG.supabaseKey}:{}})
    .then(function(r){return r.ok?r.json():null})
    .then(function(d){if(!d||typeof d.online!=='boolean')return;$('[data-status-text]',el).textContent=d.online?T.online:T.offline;el.classList.toggle('status-off',!d.online);el.hidden=false})
    .catch(function(){});
});

/* colour of one evening, four keyframes mixed in OKLab */
function hx(h){var n=parseInt(h.slice(1),16);return[(n>>16)&255,(n>>8)&255,n&255]}
function lin(c){c/=255;return c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4)}
function gam(c){var v=c<=.0031308?12.92*c:1.055*Math.pow(c,1/2.4)-.055;return Math.round(clamp(v,0,1)*255)}
function toLab(h){var c=hx(h),r=lin(c[0]),g=lin(c[1]),b=lin(c[2]);var l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);return[.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s]}
function fromLab(a){var l=a[0]+.3963377774*a[1]+.2158037573*a[2],m=a[0]-.1055613458*a[1]-.0638541728*a[2],s=a[0]-.0894841775*a[1]-1.291485548*a[2];l*=l*l;m*=m*m;s*=s*s;return[gam(4.0767416621*l-3.3077115913*m+.2309699292*s),gam(-1.2684380046*l+2.6097574011*m-.3413193965*s),gam(-.0041960863*l-.7034186147*m+1.707614701*s)]}
function oklch(L,C,h){var r=h*Math.PI/180,c=fromLab([L,C*Math.cos(r),C*Math.sin(r)]);return'rgb('+c[0]+','+c[1]+','+c[2]+')'}
var KEY=[0,.45,.75,1];
var PAL={
 s0:['#86b9ec','#6c83d4','#2c3780','#0c1131'],s1:['#b1d6f3','#a990d6','#5a4e9c','#141944'],s2:['#dcedf2','#efa797','#ad6890','#29295f'],s3:['#f9ead0','#ffbd7d','#e48c78','#45377a'],
 far:['#aac3d8','#b98fb0','#56498a','#2a2c6a'],farHi:['#cddcea','#e4b2b6','#6f5a98','#3d4088'],
 mid:['#5f9b78','#59567a','#2c2f63','#151a47'],near:['#3f7b5b','#3d3a5f','#1f2353','#0c1036'],
 round:['#86bb73','#8a7470','#3f3b6c','#1c2051'],roundLo:['#6fa35f','#73615f','#343160','#161a45'],
 rim:['#b4e0a8','#ffb36e','#7e64a0','#4a58a6'],trunk:['#6b5443','#4f3f3f','#26244a','#0d1030'],
 gnd:['#8dc26f','#a08e62','#423f68','#151c42'],gnd2:['#7cb563','#8e7d58','#38365e','#11173b'],grass:['#679f53','#7a6a4c','#2e2c55','#0d1334'],
 path:['#dcc08f','#d2a274','#5f5070','#232446'],
 wood:['#9a6a45','#7a5040','#3a3352','#1a1a3c'],wood2:['#7f5537','#623f35','#2f2a47','#141533'],roof:['#b0563e','#8d4438','#3d2e4f','#171633'],door:['#5a3e2c','#4a3230','#1f1b38','#0d0f2a'],win:['#86a9c2','#d2a46f','#ffcd6b','#ffd47a'],
 cloud:['#ffffff','#ffe2d2','#7d6ea9','#33367a'],cloudLo:['#e3eef7','#f3b9ae','#5f5591','#272a68'],
 sun:['#fff8dc','#ffe2a3','#ff9d74','#ff9d74']
};
var LAB={},C={};Object.keys(PAL).forEach(function(k){LAB[k]=PAL[k].map(toLab)});
function seg(p){return p<=KEY[1]?0:p<=KEY[2]?1:2}
function palette(p){var i=seg(p),t=(p-KEY[i])/(KEY[i+1]-KEY[i]);for(var k in LAB){var a=LAB[k][i],b=LAB[k][i+1],c=fromLab([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]);C[k]='rgb('+c[0]+','+c[1]+','+c[2]+')'}}
var GLOW=[[255,246,214,.6],[255,186,120,.72],[236,120,120,.3],[90,70,160,0]];
function glowAt(p){var i=seg(p),t=(p-KEY[i])/(KEY[i+1]-KEY[i]),a=GLOW[i],b=GLOW[i+1];return'rgba('+Math.round(a[0]+(b[0]-a[0])*t)+','+Math.round(a[1]+(b[1]-a[1])*t)+','+Math.round(a[2]+(b[2]-a[2])*t)+','+(a[3]+(b[3]-a[3])*t).toFixed(3)+')'}
var FLC=['#ffe17a','#ffffff','#ff9fc2'];

/* pixel bugs: the same generator as in the app (web/src/lib/bugs.ts), so a nickname grows the same bug there and here */
var BUG=(function(){
  var BODIES={beetle:['...##','..###','..###','..###','..###','...##','.....'],lady:['...##','..###','.####','.####','..###','...##','.....'],
    ant:['...##','...##','....#','...##','..###','..###','...##'],moth:['...##','.####','#####','#####','.####','..#.#','....#'],
    firefly:['...##','..###','..###','..###','..LLL','..LLL','...LL'],stag:['..###','...##','..###','..###','..###','..###','...##']};
  var ANT={v:['..#..','...#.'],long:['.#...','..#..'],curl:['.##..','...#.'],up:['...#.','...#.'],pincer:['..##.','..#..']};
  var LEGS={beetle:[3,5,7],lady:[3,5,7],ant:[2,5,7],moth:[],firefly:[3,5,7],stag:[2,4,6]};
  var BK=Object.keys(BODIES),AK=Object.keys(ANT),MK=['split','spots','stripes','plain'];
  var COL=[['#277b4d','#6fd39a'],['#96600a','#f2c14e'],['#c4442d','#ff8e72'],['#c13d78','#f58bb8'],['#6a4fd0','#a894ff'],['#2c6fd0','#7db2ff'],['#0f7f89','#5fd0d6'],['#507810','#b6dd5c']];
  var CAST={LGF5411:{body:'firefly',ant:'v',leg:0,mark:'plain',color:0}}; /* the Lobby logo bug */
  function fnv(s){var h=0x811c9dc5,b=new TextEncoder().encode(s);for(var i=0;i<b.length;i++){h^=b[i];h=Math.imul(h,0x01000193)>>>0}return h>>>0}
  function parts(s){var h=fnv(s);return{body:BK[h%6],ant:AK[(h>>>3)%5],leg:(h>>>6)%3,mark:MK[(h>>>8)%4],color:(h>>>11)%8}}
  function variant(s,v){var base=CAST[s]||parts(s);if(!(v>0&&v<7))return base;var h=fnv(s+'#'+v);
    return{body:base.body,ant:AK[(AK.indexOf(base.ant)+1+(h%4))%5],leg:(h>>>6)%3,mark:MK[(h>>>8)%4],color:(base.color+v)%8}}
  function pick(seed,v){var s=(seed||'').trim()||'?';if(!(v>0))return CAST[s]||parts(s);var p=variant(s,v);if(CAST[s]){p.body=CAST[s].body;p.color=(CAST[s].color+v)%8}return p}
  function build(p){
    var half={},key=function(x,y){return y*9+x};
    ANT[p.ant].forEach(function(row,y){for(var x=0;x<5;x++)if(row[x]==='#')half[key(x,y)]='a'});
    BODIES[p.body].forEach(function(row,i){var y=i+2;for(var x=0;x<5;x++){if(row[x]==='#')half[key(x,y)]='b';if(row[x]==='L')half[key(x,y)]='l'}});
    function edge(y){for(var x=0;x<5;x++){var t=half[key(x,y)];if(t==='b'||t==='l')return x}return 5}
    var dy=[0,1,-1][p.leg]||0;
    LEGS[p.body].forEach(function(r){var e=edge(r);[[e-1,r],[e-2,r+dy]].forEach(function(q){var x=q[0],y=q[1];if(x>=0&&x<=4&&y>=0&&y<=8&&!(key(x,y) in half))half[key(x,y)]='g'})});
    var order=Object.keys(half).map(Number);
    order.forEach(function(k){if(half[k]!=='b'||Math.floor(k/9)<4)return;var x=k%9,y=Math.floor(k/9);
      if(p.mark==='split'&&x===4)half[k]='m';
      if(p.mark==='spots'){if(x===3&&(y===4||y===6)&&(key(2,y) in half))half[k]='m';if(x===2&&y===5&&half[key(1,y)]==='b')half[k]='m'}
      if(p.mark==='stripes'&&(y===5||y===7)&&x>=3)half[k]='m'});
    var cells=[];for(var i=0;i<81;i++)cells.push('');
    Object.keys(half).forEach(function(k){k=+k;var x=k%9,y=Math.floor(k/9);cells[key(x,y)]=half[k];cells[key(8-x,y)]=half[k]});
    var hl=-1;
    for(var y=3;y<=5&&hl<0;y++)for(var x=0;x<=3;x++){if(cells[key(x,y)]!=='b')continue;var l=x>0?cells[key(x-1,y)]:'';if((l==='b'||l===''||l==='g')&&cells[key(x,y-1)]!=='m'){hl=key(x,y);break}}
    if(hl>=0)cells[hl]='h';
    return cells;
  }
  function rgb(h){var n=parseInt(h.slice(1),16);return[(n>>16)&255,(n>>8)&255,n&255]}
  function pyr(x){var f=Math.floor(x),d=x-f;return d>.5?f+1:d<.5?f:f%2===0?f:f+1}
  function mix(a,b,t){var P=rgb(a),Q=rgb(b);return'#'+P.map(function(v,i){return('0'+pyr(Q[i]+(v-Q[i])*t).toString(16)).slice(-2)}).join('')}
  function ink(color,dark){var c=COL[color][dark?1:0];return{body:c,mark:mix(c,dark?'#0d0f14':'#101418',.62),lamp:dark?'#ffd66b':'#e2a21a',hi:mix(c,'#ffffff',dark?.5:.55)}}
  function draw(cv,seed,v,dark,sc){
    var p=pick(seed,v),cells=build(p),k=ink(p.color,dark),c=cv.getContext('2d');
    cv.width=9;cv.height=9;cv.style.width=9*sc+'px';cv.style.height=9*sc+'px';c.clearRect(0,0,9,9);
    for(var i=0;i<81;i++){var t=cells[i];if(!t)continue;c.fillStyle=t==='m'?k.mark:t==='l'?k.lamp:t==='h'?k.hi:k.body;c.fillRect(i%9,Math.floor(i/9),1,1)}
    return k;
  }
  return{draw:draw};
})();
/* the friends; LGF5411 is the Lobby logo bug */
var SPR={
 me:{p:{A:'#6b7a70',G:'#2f8a57',L:'#7fdba3',Y:'#f2b530',B:'#ffe793'},r:['A......A','.A....A.','..GLGG..','A.GGGG.A','.GLGGGG.','A.YBBY.A','..YBBY..','...YY...']},
 kristjan:{p:{A:'#6c55c4',P:'#7d5ad8',L:'#b9a3f3',D:'#4a3299'},r:['A.......A','.A.....A.','...PLP...','PPPPPPPPP','..PPDPP..','PPPPDPPPP','..PPDPP..','.PPPDPPP.','...P.P...']},
 den:{p:{A:'#2d63c6',B:'#3b7be0',L:'#a2c8ff',D:'#22489a'},r:['..A...A..','...BBB...','.BBLBBBB.','BB.BBB.BB','BBBBBBBBB','.BBDDDBB.','BBBBBBBBB','.B.BBB.B.','...B.B...']},
 maria:{p:{M:'#c53d78',L:'#f29cc2',D:'#8d2453'},r:['M.......M','M..M.M..M','.MMMLMMM.','MMMMMMMMM','.MM.M.MM.','MMMMMMMMM','..MDMDM..','.M.....M.']},
 lisa:{p:{A:'#a83c2d',R:'#e2583f',L:'#ffb4a0',D:'#a8392a'},r:['..A...A..','..A...A..','..RRLRR..','.RRRRRRR.','RR.RRR.RR','.RRRRRRR.','RRRDDDRRR','.RRRRRRR.','..R...R..']}
};
function drawSprite(cv,s,sc){var h=s.r.length,w=s.r[0].length;cv.width=w;cv.height=h;cv.style.width=w*sc+'px';cv.style.height=h*sc+'px';var c=cv.getContext('2d');c.clearRect(0,0,w,h);for(var y=0;y<h;y++)for(var x=0;x<w;x++){var ch=s.r[y][x];if(ch!=='.'){c.fillStyle=s.p[ch];c.fillRect(x,y,1,1)}}}
var IDS={LGF5411:'me',Kristjan:'kristjan',Den:'den',Maria:'maria',Lisa:'lisa'};
function drawPeers(){$$('.peer').forEach(function(e){var cv=$('.spr',e),s=SPR[e.dataset.id||IDS[e.dataset.bug]];if(cv&&s)drawSprite(cv,s,PX)})}

var CABIN=['.....RRRR.....','....RRRRRR....','...RRRRRRRR...','..RRRRRRRRRR..','.RRRRRRRRRRRR.','RRRRRRRRRRRRRR','.WWWWWWWWWWWW.','.wwwGGwwwwDDw.','.WWWGGWWWWDDW.','.wwwwwwwwwDDw.','.WWWWWWWWWDDW.'];
var CABK={R:'roof',W:'wood',w:'wood2',G:'win',D:'door'};
var GLY={L:['X..','X..','X..','X..','XXX'],O:['XXX','X.X','X.X','X.X','XXX'],B:['XX.','X.X','XX.','X.X','XX.'],Y:['X.X','X.X','.X.','.X.','.X.']};

/* elements: the hero exists only on the home page; stars and the city are on every page */
var hero=$('.hero'),nav=$('.nav'),meta=$('meta[name=theme-color]'),cvStars=$('.cv-stars'),cvCity=$('.cv-city');
var xStars=cvStars?cvStars.getContext('2d'):null,xCity=cvCity?cvCity.getContext('2d'):null;
var frame,rig,app,stage,copy,sky,glow,clockEl,cloudsEl,cvSun,cvFar,cvLand,cvNear,cvFly,xSun,xFar,xLand,xNear,xFly;
if(hero){frame=$('.frame');rig=$('.rig');app=$('.app');stage=$('.stage');copy=$('.copy');sky=$('.sky');glow=$('.glow');clockEl=$('.clock');cloudsEl=$('.clouds');
  cvSun=$('.cv-sun');cvFar=$('.cv-far');cvLand=$('.cv-land');cvNear=$('.cv-near');cvFly=$('.cv-fly');
  xSun=cvSun.getContext('2d');xFar=cvFar.getContext('2d');xLand=cvLand.getContext('2d');xNear=cvNear.getContext('2d');xFly=cvFly.getContext('2d')}
var PX=4,PXB=4,W=0,H=0,G=null,RISE=0;
/* below 1000 px the clouds move with the land, so sun, clouds, land and fireflies are drawn off screen and put
   together on one canvas: one picture layer instead of five, light enough for phones (the five layers made iPhones run out of memory) */
var MERGE=false,xOut=null,needComp=true,OFF=null;
function offsetIn(el,anc){var x=0,y=0;while(el&&el!==anc){x+=el.offsetLeft;y+=el.offsetTop;el=el.offsetParent}return{x:x,y:y}}

/* layout: on the home page the title sits on the first screen, the big call window peeks from below and rises to the centre */
function vw(){return D.documentElement.clientWidth||innerWidth}
var TOUCH=!!(window.matchMedia&&matchMedia('(pointer:coarse)').matches),lastVW=0,lastVH=0;
function layout(){
  var dpr=window.devicePixelRatio||1,iw=vw(),ph=iw<760,tab=iw<1000;
  PXB=ph?3:(iw<1600?4:5);lastVW=iw;lastVH=innerHeight;
  PX=Math.max(1,Math.round(PXB*dpr))/dpr;
  if(hero){
    var nh=nav.offsetHeight,fh=Math.min(frame.clientHeight,2400),fw=Math.min(frame.clientWidth,3840);
    MERGE=tab;root.classList.toggle('merge',MERGE);
    if(MERGE&&!OFF)OFF={sun:D.createElement('canvas'),far:D.createElement('canvas'),land:D.createElement('canvas'),near:D.createElement('canvas'),fly:D.createElement('canvas')};
    var pad=parseFloat(getComputedStyle(copy).left)||20;
    var w=ph?fw-40:(tab?fw-2*Math.max(40,fw*.06):Math.min(1180,fw-2*Math.max(20,Math.min(120,fw*.06))-fw*.04));
    var ratio=ph?.92:(tab?1.3:1.72),h=Math.round(Math.min(w/ratio,fh-nh-(ph?24:48)));
    var cy=Math.round(nh+(fh-nh-h)/2),cx=Math.round((fw-w)/2);
    rig.style.setProperty('--rx',cx+'px');rig.style.setProperty('--ry',cy+'px');rig.style.setProperty('--rw',Math.round(w)+'px');rig.style.setProperty('--rh',h+'px');
    var top0=nh+(ph?6:Math.round(clamp(fh*.05,12,60)));copy.style.top=top0+'px';
    var peek=top0+copy.offsetHeight+(ph?16:Math.max(24,Math.round(fh*.03)));
    RISE=Math.max(0,peek-cy);
    var so=offsetIn(stage,frame),sw=stage.offsetWidth,sh=stage.offsetHeight;
    var s={x0:so.x/PX,x1:(so.x+sw)/PX,y0:so.y/PX,y1:(so.y+sh)/PX};
    var gY=Math.round(s.y0+(s.y1-s.y0)*.72);
    W=Math.ceil(fw/PX)+1;H=Math.ceil(fh/PX)+1;
    var one=MERGE?[OFF.sun,OFF.land,OFF.fly,cvLand]:[cvSun,cvLand,cvFly],two=MERGE?[OFF.far,OFF.near]:[cvFar,cvNear];
    one.forEach(function(c){c.width=W;c.height=H;c.style.width=W*PX+'px';c.style.height=H*PX+'px'});
    two.forEach(function(c){c.width=W*2;c.height=H;c.style.width=W*2*PX+'px';c.style.height=H*PX+'px'});
    if(MERGE){xSun=OFF.sun.getContext('2d');xFar=OFF.far.getContext('2d');xLand=OFF.land.getContext('2d');xNear=OFF.near.getContext('2d');xFly=OFF.fly.getContext('2d');xOut=cvLand.getContext('2d')}
    else{xSun=cvSun.getContext('2d');xFar=cvFar.getContext('2d');xLand=cvLand.getContext('2d');xNear=cvNear.getContext('2d');xFly=cvFly.getContext('2d');xOut=null}
    needComp=true;
    var ar=app.getBoundingClientRect(),sr=stage.getBoundingClientRect();app.style.setProperty('--hole',Math.ceil(Math.max(sr.left-ar.left,ar.right-sr.right,sr.top-ar.top,ar.bottom-sr.bottom,0))+12+'px');
    if(!tab){var co=offsetIn(copy,frame),x0=co.x-30,x1=co.x+copy.offsetWidth+30,f=110;cloudsEl.style.setProperty('--cmask','linear-gradient(90deg,#000 0,#000 '+(x0-f)+'px,transparent '+x0+'px,transparent '+x1+'px,#000 '+(x1+f)+'px,#000 100%)')}else cloudsEl.style.removeProperty('--cmask');
    G=buildGeo(s,gY,ph,tab,nh,cy);buildClouds(ph,tab,top0+copy.offsetHeight);buildFlies();
  }
  if(cvStars)buildStars();
  if(cvCity)buildCity();
  drawPeers();
  lastP=-1;lastE=-1;lastRise=null;lastF=lastN=null;starsDirty=true;lastMaskT=-1;lastQ=-1;lastCl=-1;
  drawBugPreview();
}

/* landscape geometry: built once per resize, coloured on every scroll frame */
function buildGeo(st,gY,ph,tab,nh,cy){
  var R=rng(51146),g={gY:gY,st:st,far:[],farHi:[],mid:[],near:[],round:[],roundLo:[],trunk:[],rim:{mid:[],near:[],round:[]},grass:[],path:[],fl:[[],[],[]],sun:{}};
  var sw=st.x1-st.x0,x,y,i;
  g.sun.x=Math.round((st.x0+st.x1)/2);g.sun.r=PXB>=4?7:6;g.sun.y0=st.y0+g.sun.r+(ph?3:9);g.valley=gY-1;
  g.moon=tab?{x:Math.round(st.x0+sw*.15),y:Math.round(st.y0+9),r:6}:{x:Math.round(Math.min(W*.93,st.x1+(W-st.x1)/2)),y:Math.round(Math.max(nh+30,cy*.55)/PX),r:6};
  var p1=R()*6.28,p2=R()*6.28,p3=R()*6.28;
  for(x=0;x<W;x++){
    var n=.55*Math.sin(x/26+p1)+.3*Math.sin(x/11+p2)+.15*Math.sin(x/4.3+p3);
    var top=Math.round(gY-(30+n*13+Math.abs(Math.sin(x/37+p2))*10));
    var dd=Math.abs(x-g.sun.x),vv=g.valley-(dd<5?0:Math.round(Math.pow((dd-5)/13,1.7)*28))+Math.round(Math.sin(x*.9)*1.2);if(top<vv)top=vv;
    if(top<gY){g.far.push(x,top+1,1,gY-top);g.farHi.push(x,top,1,1)}
  }
  function pine(cx,base,h,layer){
    var tr=Math.max(1,Math.round(h*.1)),cr=h-tr,mh=Math.max(2,Math.round(h*.28)),ti=h>30?4:(h>15?3:2),arr=g[layer],rim=g.rim[layer],rt=cx<g.sun.x;
    for(var r=0;r<cr;r++){var t=r/cr,tp=(t*ti)%1,k=Math.floor(t*ti),hw=r===0?0:Math.round(mh*(.3+.7*(k+1)/ti)*(.4+.6*tp)),yy=base-h+r;arr.push(cx-hw,yy,hw*2+1,1);rim.push(rt?cx+hw:cx-hw,yy,1,1)}
    g.trunk.push(cx,base-tr,1,tr);
  }
  function roundTree(cx,base,h,trunk){
    var tr=trunk===false?0:Math.max(2,Math.round(h*.28)),r=Math.max(2,Math.round((h-tr)/2)),cy2=base-tr-r,rt=cx<g.sun.x;
    for(var dy=-r;dy<=r;dy++){var hw=Math.round(Math.sqrt(r*r-dy*dy)*(trunk===false?1.35:1)+.25);(dy>r*.2?g.roundLo:g.round).push(cx-hw,cy2+dy,hw*2+1,1);if(dy<r*.5)g.rim.round.push(rt?cx+hw:cx-hw,cy2+dy,1,1)}
    if(tr)g.trunk.push(cx,base-tr,1,tr);
  }
  x=-4;
  while(x<W+4){
    var pt=R()<.66,h=pt?Math.round(15+R()*25):Math.round(9+R()*9),base=gY+Math.round(R()*2),hw0=pt?Math.max(2,Math.round(h*.28)):Math.round(h*.38);
    if(Math.abs(x-g.sun.x)<hw0+8)h=0;
    if(h>=6){if(pt)pine(x,base,h,R()<.55?'mid':'near');else roundTree(x,base,h)}
    x+=pt?3+Math.round(R()*4):4+Math.round(R()*4);
  }
  var shh=gY-st.y0;
  [[Math.round(st.x0+2),gY+6,.8],[Math.round(st.x1-2),gY+6,.78],[3,gY+8,.95],[11,gY+7,.76],[W-3,gY+8,.95],[W-11,gY+7,.78]].forEach(function(e){var hh=Math.round(shh*e[2]+R()*4);if(Math.abs(e[0]-g.sun.x)>hh*.28+9)pine(e[0],e[1],hh,'near')});
  var px0=Math.round((st.x0+st.x1)/2),span=Math.max(8,st.y1-gY);
  for(y=gY+1;y<H;y++){var t=(y-gY)/span,hw=Math.round(.6+t*5.5),cx=Math.round(px0+Math.sin(t*1.9)*3*t);g.path.push(cx-hw,y,hw*2+1,1)}
  var ng=Math.round(W*(H-gY)/36);for(i=0;i<ng;i++)g.grass.push(Math.floor(R()*W),gY+2+Math.floor(R()*(H-gY-2)),1,R()<.5?1:2);
  g.grass.push(0,gY,W,1);
  var nf=Math.round(W*(H-gY)/190);for(i=0;i<nf;i++){x=Math.floor(R()*W);y=gY+3+Math.floor(R()*(H-gY-3));if(Math.abs(x-px0)>7)g.fl[i%3].push(x,y,1,1)}
  g.cabX=Math.round(st.x0+sw*(ph?.8:.73))-7;g.cabY=gY+3-CABIN.length;
  return g;
}
function rects(c,a,col){c.fillStyle=col;for(var i=0;i<a.length;i+=4)c.fillRect(a[i],a[i+1],a[i+2],a[i+3])}
function drawLand(p){
  var c=xLand,g=G,gY=g.gY,k;c.clearRect(0,0,W,H);
  var ra=p<.45?.5+.5*(p/.45):1-.55*sstep(.45,.82,p);
  rects(c,g.far,C.far);rects(c,g.farHi,C.farHi);
  c.fillStyle=C.gnd;c.fillRect(0,gY,W,H-gY);var sp=gY+Math.round((H-gY)*.42);c.fillStyle=C.gnd2;c.fillRect(0,sp+1,W,H);for(var dx=0;dx<W;dx+=4)c.fillRect(dx,sp-1,1,1);for(dx=1;dx<W;dx+=2)c.fillRect(dx,sp,1,1);
  rects(c,g.grass,C.grass);rects(c,g.path,C.path);
  var fa=1-sstep(.3,.75,p);if(fa>.02){c.globalAlpha=fa;for(k=0;k<3;k++)rects(c,g.fl[k],FLC[k]);c.globalAlpha=1}
  rects(c,g.trunk,C.trunk);
  rects(c,g.mid,C.mid);c.globalAlpha=ra*.85;rects(c,g.rim.mid,C.rim);c.globalAlpha=1;
  rects(c,g.round,C.round);rects(c,g.roundLo,C.roundLo);c.globalAlpha=ra;rects(c,g.rim.round,C.rim);c.globalAlpha=1;
  for(var y=0;y<CABIN.length;y++)for(var x=0;x<CABIN[y].length;x++){var ch=CABIN[y][x];if(ch!=='.'){c.fillStyle=C[CABK[ch]];c.fillRect(g.cabX+x,g.cabY+y,1,1)}}
  var lit=sstep(.55,.8,p);if(lit>0){c.globalAlpha=lit*.4;c.fillStyle=C.win;c.fillRect(g.cabX+2,g.cabY+CABIN.length,6,1);c.fillRect(g.cabX+3,g.cabY+CABIN.length+1,4,1);c.globalAlpha=1}
  rects(c,g.near,C.near);c.globalAlpha=ra*.7;rects(c,g.rim.near,C.rim);c.globalAlpha=1;
}
function disc(c,x,y,r){for(var dy=-r;dy<=r;dy++){var hw=Math.round(Math.sqrt(r*r-dy*dy)+.2);c.fillRect(x-hw,y+dy,hw*2+1,1)}}
function ring(c,x,y,r){for(var dy=-r;dy<=r;dy++){var o=Math.round(Math.sqrt(r*r-dy*dy)+.2),i2=r-1,ii=Math.abs(dy)<=i2?Math.round(Math.sqrt(i2*i2-dy*dy)+.2):-1;if(ii<0)c.fillRect(x-o,y+dy,o*2+1,1);else{c.fillRect(x-o,y+dy,o-ii,1);c.fillRect(x+ii+1,y+dy,o-ii,1)}}}
function drawSun(p){
  var c=xSun,sun=G.sun,r=sun.r,x=sun.x,yH=G.gY-1,y=Math.round(p<=.5?sun.y0+(yH-sun.y0)*sstep(0,.5,p):yH+(r+3)*sstep(.5,.66,p));
  c.clearRect(0,0,W,H);
  if(p<.66){c.fillStyle=C.sun;c.globalAlpha=.3;ring(c,x,y,r+2);c.globalAlpha=.13;ring(c,x,y,r+4);c.globalAlpha=1;disc(c,x,y,r)}
  var ma=sstep(.62,.85,p);
  if(ma>0){var m=G.moon,my=Math.round(m.y+6*(1-sstep(.62,1,p))),mr=m.r;c.fillStyle='#fff3d1';c.globalAlpha=ma*.05;disc(c,m.x,my,mr+7);c.globalAlpha=ma*.08;disc(c,m.x,my,mr+3);c.globalAlpha=ma;for(var dy=-mr;dy<=mr;dy++)for(var dx=-mr;dx<=mr;dx++){if(dx*dx+dy*dy<=mr*mr+mr*.6&&(dx-4)*(dx-4)+(dy+1)*(dy+1)>mr*mr-2)c.fillRect(m.x+dx,my+dy,1,1)}c.globalAlpha=1}
  return{x:x,y:y};
}

/* clouds: one strip twice as wide as the screen, moved by whole pixels */
var offF=0,offN=0,lastF=null,lastN=null,lastCl=-1;
function cloudRows(R,w,h){var n=3+Math.floor(R()*2),bl=[],rows=[];for(var i=0;i<n;i++){var u=i/(n-1),mid=1-Math.abs(u-.5)*2,r=h*(.42+.5*mid+R()*.12);bl.push([w*(.14+.72*u)+(R()-.5)*2,h-r*.92,r])}for(var y=0;y<h;y++){var a=1e9,b=-1e9;for(var j=0;j<bl.length;j++){var d=y-bl[j][1];if(d>=-bl[j][2]&&d<=bl[j][2]){var hw=Math.sqrt(bl[j][2]*bl[j][2]-d*d);a=Math.min(a,Math.round(bl[j][0]-hw));b=Math.max(b,Math.round(bl[j][0]+hw))}}if(b>a)rows.push([y,a,b])}return rows}
function buildClouds(ph,tab,copyB){var R=rng(314),i,w,h,y0=tab?G.st.y0+3:H*.05,y1=tab?G.st.y0+(G.gY-G.st.y0)*.3:H*.33;G.cf=[];G.cn=[];var nf=Math.round(W/110)+2,nn=Math.round(W/210)+2;for(i=0;i<nf;i++){w=14+R()*12;h=Math.round(6+R()*3);G.cf.push({x:Math.floor(R()*W),y:Math.floor(y0+R()*(y1-y0)),h:h,rows:cloudRows(R,w,h)})}for(i=0;i<nn;i++){w=26+R()*16;h=Math.round(10+R()*5);G.cn.push({x:Math.floor(R()*W),y:Math.floor(y0+R()*(y1-y0)+(tab?0:H*.03)),h:h,rows:cloudRows(R,w,h)})}}
function drawClouds(p){if(Math.abs(p-lastCl)<.004&&lastCl>=0)return;lastCl=p;var a=1-.35*sstep(.7,1,p);[[xFar,G.cf],[xNear,G.cn]].forEach(function(z){var c=z[0];c.clearRect(0,0,W*2,H);c.globalAlpha=a;z[1].forEach(function(cl){var lo=cl.h>9?3:2;[-W,0,W].forEach(function(o){cl.rows.forEach(function(r){c.fillStyle=r[0]>=cl.h-lo?C.cloudLo:C.cloud;c.fillRect(cl.x+o+r[1],cl.y+r[0],r[2]-r[1]+1,1)})})});c.globalAlpha=1})}
function moveClouds(dt){if(!soft){offF=(offF+dt*5)%(W*PX);offN=(offN+dt*11)%(W*PX)}var f=Math.floor(offF/PX)*PX-W*PX,n=Math.floor(offN/PX)*PX-W*PX;if(f!==lastF){if(!MERGE)cvFar.style.transform='translate3d('+f+'px,0,0)';lastF=f;needComp=true}if(n!==lastN){if(!MERGE)cvNear.style.transform='translate3d('+n+'px,0,0)';lastN=n;needComp=true}}
function compose(){if(!MERGE||!needComp)return;needComp=false;var c=xOut;c.clearRect(0,0,W,H);c.drawImage(OFF.sun,0,0);c.drawImage(OFF.far,(lastF||-W*PX)/PX,0);c.drawImage(OFF.near,(lastN||-W*PX)/PX,0);c.drawImage(OFF.land,0,0);c.drawImage(OFF.fly,0,0)}

/* fireflies: the amber light of the Lobby bug, out after sunset */
var FLY=[],fliesClear=true;
function buildFlies(){var R=rng(99),n=Math.max(10,Math.round(W/16));FLY=[];for(var i=0;i<n;i++)FLY.push({x:R()*W,y:G.gY-24+R()*36,ax:2+R()*7,ay:1+R()*3,fx:.15+R()*.35,fy:.2+R()*.5,p1:R()*6.28,p2:R()*6.28,fb:.6+R()*1.4,p3:R()*6.28})}
function drawFlies(t,A){var c=xFly;if(A<=.01){if(!fliesClear){c.clearRect(0,0,W,H);fliesClear=true;needComp=true}return}fliesClear=false;c.clearRect(0,0,W,H);for(var i=0;i<FLY.length;i++){var f=FLY[i],x=Math.round(f.x+(soft?0:f.ax*Math.sin(t*f.fx+f.p1))),y=Math.round(f.y+(soft?0:f.ay*Math.sin(t*f.fy+f.p2)));var a=A*(soft?.75:Math.pow(Math.max(0,Math.sin(t*f.fb+f.p3)),2)*.85+.15);c.globalAlpha=a*.32;c.fillStyle='#ffc94a';c.fillRect(x-1,y,3,1);c.fillRect(x,y-1,1,3);c.globalAlpha=a;c.fillStyle='#fff0a8';c.fillRect(x,y,1,1)}c.globalAlpha=1;needComp=true}

/* stars keep away from text; a shooting star now and then */
var MK=[],lastMaskT=-1,maskEls=$$('.clock,.tag,h1,.sub,.cta,.facts,.kick,h2,.lead,.gridline li,.feat>li,.cmp,.note,.field,.bugview,.specs,.keep li,.keep h3,.faq,.mail,.nav__links,.brand,.f-in,.f-note,.crumbs,.ph-grid>*,.blk-h,.blk>div,.legal-meta,.signin .side,.circle .peer'),SW=0,SH=0,STARS=[],starsDirty=true,starsClear=true,lastStarT=0,lastStarA=-1,meteor=null,nextMeteor=5;
function buildStars(){SW=Math.ceil(Math.min(vw(),3840)/PX)+1;SH=Math.ceil(Math.min(TOUCH?Math.max(innerHeight,screen.height||0):innerHeight,2400)/PX)+1;cvStars.width=SW;cvStars.height=SH;cvStars.style.width=SW*PX+'px';cvStars.style.height=SH*PX+'px';var R=rng(4242),n=Math.round(SW*SH/240);STARS=[];for(var i=0;i<n;i++){var k=R();STARS.push({x:Math.floor(R()*SW),y:Math.floor(Math.pow(R(),1.25)*SH*.82),b:k<.06?2:(k<.3?1:0),ph:R()*6.28,f:.6+R()*1.8,tw:R()<.5})}starsDirty=true}
function drawStars(t,A){
  var c=xStars;
  if(A<=.01){if(!starsClear){c.clearRect(0,0,SW,SH);starsClear=true}return}
  if(!starsDirty&&(soft?Math.abs(A-lastStarA)<.01:t-lastStarT<1/30))return;
  starsDirty=false;starsClear=false;lastStarT=t;lastStarA=A;c.clearRect(0,0,SW,SH);
  if(lastMaskT<0||t-lastMaskT>.16){lastMaskT=t;MK=[];maskEls.forEach(function(e){var r=e.getBoundingClientRect();if(r.width&&r.bottom>0&&r.top<innerHeight)MK.push([(r.left-10)/PX,(r.top-8)/PX,(r.right+10)/PX,(r.bottom+8)/PX])})}var mk=MK;
  stars:for(var i=0;i<STARS.length;i++){var s=STARS[i];for(var j=0;j<mk.length;j++){var q=mk[j];if(s.x>=q[0]&&s.x<=q[2]&&s.y>=q[1]&&s.y<=q[3])continue stars}var a=(s.b===2?1:s.b===1?.75:.42)*A;if(s.tw&&!soft)a*=.6+.4*Math.sin(t*s.f+s.ph);c.globalAlpha=a;c.fillStyle=s.b===2?'#fff4d6':'#ffffff';c.fillRect(s.x,s.y,1,1);if(s.b===2){c.globalAlpha=a*.35;c.fillRect(s.x-1,s.y,1,1);c.fillRect(s.x+1,s.y,1,1);c.fillRect(s.x,s.y-1,1,1);c.fillRect(s.x,s.y+1,1,1)}}
  if(!soft&&A>.85){if(!meteor&&t>nextMeteor)meteor={x:SW*(.4+Math.random()*.55),y:SH*(.04+Math.random()*.22),t:t};if(meteor){var e=(t-meteor.t)/.8;if(e>=1){meteor=null;nextMeteor=t+7+Math.random()*9}else{c.fillStyle='#ffffff';for(var k=0;k<8;k++){var q2=e-k*.025;if(q2<0)continue;c.globalAlpha=(1-k/8)*(1-e*.5)*A;c.fillRect(Math.round(meteor.x-q2*SW*.15),Math.round(meteor.y+q2*SH*.08),1,1)}}}}
  c.globalAlpha=1;
}

/* the city at the end: windows light up as it scrolls in */
var BLD=null,CW=0,CH=0,lastQ=-1,lastCityT=0,signOn=0,cityLit=!!(cvCity&&cvCity.closest('.signin'));
function buildCity(){var wr=cvCity.parentNode;CW=Math.ceil(Math.min(wr.clientWidth,3840)/PX)+1;CH=Math.ceil(Math.min(wr.clientHeight,1200)/PX)+1;cvCity.width=CW;cvCity.height=CH;cvCity.style.width=CW*PX+'px';cvCity.style.height=CH*PX+'px';var R=rng(777),x=-2,bl=[],wins=[],center=CW*.62,tall=null;while(x<CW+2){var w=8+Math.floor(R()*13),dist=Math.abs(x+w/2-center)/CW,h=Math.round(CH*.3+R()*CH*.45*(1-dist*1.2));h=Math.max(10,Math.min(CH-13,h));var b={x:x,w:w,h:h,top:CH-h,col:Math.floor(R()*3)};if(R()<.35){b.ant=1+Math.floor(R()*(w-2));b.ah=2+Math.floor(R()*4)}bl.push(b);if(!tall||Math.abs(x+w/2-center)<CW*.2&&h>tall.h)tall=b;for(var wy=b.top+3;wy<CH-4;wy+=3)for(var wx=x+2;wx<x+w-2;wx+=3)if(R()<.8)wins.push({x:wx,y:wy,th:R(),c:R()<.12?1:0,fl:R()<.06});x+=w+(R()<.3?1:0)}BLD={bl:bl,wins:wins,tall:tall};lastQ=-1}
function drawCity(t){
  if(!BLD)return;var r=cvCity.parentNode.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
  var q=cityLit?1:clamp((innerHeight-r.top)/(r.height+innerHeight*.35),0,1);
  if(Math.abs(q-lastQ)<.002&&t-lastCityT<.1)return;lastQ=q;lastCityT=t;
  var c=xCity,cols=['#151b45','#11163a','#1a2050'];c.clearRect(0,0,CW,CH);
  BLD.bl.forEach(function(b){c.fillStyle=cols[b.col];c.fillRect(b.x,b.top,b.w,CH-b.top);c.fillStyle='#262d63';c.fillRect(b.x,b.top,b.w,1);if(b.ant)c.fillRect(b.x+b.ant,b.top-b.ah,1,b.ah)});
  BLD.wins.forEach(function(w){var on=w.th<q*.92;if(on&&w.fl&&!soft)on=Math.sin(t*1.3+w.th*40)>-.6;c.fillStyle=on?(w.c?'#a9d8ff':'#ffd27a'):'#1d2457';c.fillRect(w.x,w.y,1,1)});
  var b=BLD.tall,sx=b.x+Math.round(b.w/2)-10,sy=b.top-9,lit=q>.6;if(lit&&!signOn)signOn=t;if(!lit)signOn=0;
  var vis=lit&&(soft||t-signOn>.8||Math.floor((t-signOn)*14)%3!==1);
  c.fillStyle='#0c1030';c.fillRect(sx-1,sy-1,21,7);c.fillRect(sx+3,sy+6,1,b.top-sy-6);c.fillRect(sx+15,sy+6,1,b.top-sy-6);
  'LOBBY'.split('').forEach(function(L,i){var gl=GLY[L],ox=sx+i*4;for(var yy=0;yy<5;yy++)for(var xx=0;xx<3;xx++)if(gl[yy][xx]==='X'){if(vis){c.globalAlpha=.35;c.fillStyle='#ff9e3d';c.fillRect(ox+xx-1,sy+yy,3,1);c.fillRect(ox+xx,sy+yy-1,1,3);c.globalAlpha=1;c.fillStyle='#ffd36a'}else c.fillStyle='#3a3350';c.fillRect(ox+xx,sy+yy,1,1)}});
  c.globalAlpha=1;c.fillStyle='#0a0d22';c.fillRect(0,CH-2,CW,2);
}

/* scroll → the window rises, then the evening goes by */
var lastP=-1,lastRise=null,lastE=-1;
function setCls(n,p,on,off){var h=root.classList.contains(n);if(!h&&p>=on)root.classList.add(n);else if(h&&p<off)root.classList.remove(n)}
function fmt(m){var h=Math.floor(m/60)%24,mm=m%60,hh=(h+11)%12+1;return RU?h+':'+(mm<10?'0':'')+mm:hh+':'+(mm<10?'0':'')+mm+' '+(h>=12?'PM':'AM')}
function clockAt(e){return fmt(Math.round(17*60+40+e*360))}
var ckT=$('.ck-t'),ckP=$('.ck-p');
function applyRise(a){
  var off=Math.round(RISE*(1-a)/PX)*PX;if(off===lastRise)return;lastRise=off;
  var tr='translate3d(0,'+off+'px,0)';glow.style.transform=tr;cvSun.style.transform=tr;cvLand.style.transform=tr;cvFly.style.transform=tr;rig.style.transform=tr;
  cloudsEl.style.transform='translate3d(0,'+(Math.round(off*(innerWidth<1000?1:.35)/PX)*PX)+'px,0)';
  copy.style.transform='translate3d(0,'+(-Math.round(RISE*a))+'px,0)';
  var op=1-sstep(.3,.85,a);copy.style.opacity=op;copy.style.visibility=op<.02?'hidden':'';
}
function applyP(e){
  palette(e);
  var sk=sky.style;sk.setProperty('--s0',C.s0);sk.setProperty('--s1',C.s1);sk.setProperty('--s2',C.s2);sk.setProperty('--s3',C.s3);
  var sp=drawSun(e);
  glow.style.setProperty('--gx',sp.x*PX+'px');glow.style.setProperty('--gy',Math.min(sp.y,G.gY-2)*PX+'px');glow.style.setProperty('--gc',glowAt(e));
  drawLand(e);drawClouds(e);needComp=true;
  setCls('is-night',e,.64,.6);setCls('app-night',e,.58,.54);
  var ck=clockAt(e);if(ck!==lastCk){lastCk=ck;ckT.textContent=ck}
  var ph=e<.3?'day':e<.58?'sunset':e<.8?'dusk':'night';if(ph!==lastPh){lastPh=ph;clockEl.dataset.ph=ph;ckP.textContent=T.ph[ph];if(meta)meta.content=C.s0}
}
var lastCk='',lastPh='';
function setOp(el,v){if(el&&el._op!==v){el._op=v;el.style.opacity=v}}
function heroP(){var r=hero.getBoundingClientRect(),range=hero.offsetHeight-frame.offsetHeight;return range>0?clamp(-r.top/range,0,1):0}

/* the call */
var P={};$$('.app .peer').forEach(function(e){P[e.dataset.id]=e});
var speaking={kristjan:true},pool=['kristjan','den','me'],nextSwap=1.8,joined=false,lastSec=-1,lastHop=-1,nextPing=0,clutching=false;
var timers=$$('.timer'),pingEl=$('.ping'),prog=$('.prog i'),toast=$('.toast'),cnt=$('.cnt'),chat=$('.chat'),clS=$('.cl-s'),ppEl=$('.pp');
var callStart=performance.now()-42000;
var SPRING=(window.CSS&&CSS.supports&&CSS.supports('animation-timing-function','linear(0, 1)'))?'linear(0, 0.0047, 0.0185 1.57%, 0.0716 3.2%, 0.2541 6.81%, 0.5135 11.4%, 0.7489 16.4%, 0.8395 18.96%, 0.9122 21.69%, 0.9666 24.6%, 1.0033 27.74%, 1.0249 31.24%, 1.0332 35.22%, 1.0305 39.78%, 1.0179 46.24%, 1.0064 53.8%, 0.9991 63.7%, 0.9985 77.4%, 1)':'cubic-bezier(.2,.8,.2,1)';
function setSpeak(id,on){var e=P[id];if(!e)return;e.classList.toggle('spk',!!on);speaking[id]=!!on;if(!on)$('.spr',e).style.transform=''}
function hush(){Object.keys(speaking).forEach(function(k){setSpeak(k,false)})}
function swap(){var cur=Object.keys(speaking).filter(function(k){return speaking[k]});hush();var r=Math.random();if(r<.12)return;var cand=pool.filter(function(k){return cur.indexOf(k)<0});var a=cand[Math.floor(Math.random()*cand.length)];setSpeak(a,true);if(r>.88){var o=pool.filter(function(k){return k!==a});setSpeak(o[Math.floor(Math.random()*o.length)],true)}}
function lisa(on,animate){
  if(on===joined)return;joined=on;var L=P.lisa,kids=$$('.app .peer').filter(function(e){return e!==L&&!e.hidden});
  var first=kids.map(function(e){return e.getBoundingClientRect().left});
  L.hidden=!on;cnt.textContent=on?'5':'4';
  if(on)pool.push('lisa');else{pool=pool.filter(function(k){return k!=='lisa'});setSpeak('lisa',false)}
  if(!animate||soft||!L.animate)return;
  kids.forEach(function(e,i){var dx=first[i]-e.getBoundingClientRect().left;if(Math.abs(dx)>.5)e.animate([{transform:'translateX('+dx+'px)'},{transform:'none'}],{duration:760,easing:SPRING})});
  if(on){L.animate([{transform:'translateY(-28px) scale(.5)',opacity:0},{transform:'none',opacity:1}],{duration:900,easing:SPRING});toast.classList.add('on');clearTimeout(lisa.t);lisa.t=setTimeout(function(){toast.classList.remove('on')},3400)}
}
/* the evening told in the chat: each line appears at its time */
var STORY=[0,0,.3,.45,.6,.8,.95].map(function(e,i){return{e:e,ic:['phone','msg','music','link','msg','clutch','msg'][i],h:T.story[i]}});
var shown=-1;
function story(e){
  var n=0;for(var i=0;i<STORY.length;i++)if(e>=STORY[i].e)n=i;
  if(n!==shown){var grew=n>shown;shown=n;var k=innerWidth<760?1:2,from=Math.max(0,n-k+1),html='';for(i=from;i<=n;i++)html+='<li'+(grew&&i===n?'':' style="animation:none"')+'>'+ICO[STORY[i].ic]+'<span class="tx">'+STORY[i].h+'</span><span class="t">'+clockAt(STORY[i].e)+'</span></li>';chat.innerHTML=html}
  lisa(e>=.45,true);
  var cl=e>=.8&&e<.9;
  if(cl!==clutching){clutching=cl;app.classList.toggle('clutching',cl);if(cl)hush();ppEl.style.opacity=cl?.4:1}
  if(cl)clS.textContent=Math.max(1,Math.ceil(15-(e-.8)/.1*15));
}
function callTick(t,vis){
  var sec=Math.floor((performance.now()-callStart)/1000);
  if(sec!==lastSec){lastSec=sec;var s=Math.floor(sec/60)+':'+('0'+sec%60).slice(-2);timers.forEach(function(e){e.textContent=s})}
  if(soft||!vis)return;
  if(t>nextSwap&&!clutching){swap();nextSwap=t+1.3+Math.random()*1.5}
  var hop=Math.floor(t*6.5)%2;
  if(hop!==lastHop){lastHop=hop;for(var id in speaking)if(speaking[id])$('.spr',P[id]).style.transform=hop?'translateY(-'+PX+'px)':''}
  if(t>nextPing){nextPing=t+2.2;pingEl.textContent=14+Math.floor(Math.random()*8)}
  if(!clutching)prog.style.transform='scaleX('+(((t+61)%184)/184).toFixed(4)+')';
}
if(hero)(function(){var cv=$('.cover'),rows=['NNNNNNNN','NSNNNMMN','NNNNMMMN','NNSNNMMN','NNNNNNSN','PPNNNNPP','PPPPPPPP','DDDDDDDD'],pal={N:'#2b2560',S:'#ffffff',M:'#ffd36b',P:'#7a4fc9',D:'#4a2f8a'};cv.width=8;cv.height=8;var c=cv.getContext('2d');rows.forEach(function(r,y){r.split('').forEach(function(ch,x){c.fillStyle=pal[ch];c.fillRect(x,y,1,1)})})})();

/* your bug: what a nickname grows (in the app the bug grows from the account) */
var nick=$('#nick'),again=$('#again'),bigav=$('#bigav'),bugname=$('#bugname'),fam=0;
function drawBugPreview(pop){
  if(!nick)return;
  var seed=nick.value.trim(),name=seed||T.nick,dpr=window.devicePixelRatio||1;
  var big=Math.max(6,Math.round(bigav.clientWidth/9*.55/PX)*PX);
  var k=BUG.draw($('canvas',bigav),seed,fam,true,Math.round(big*dpr)/dpr);
  bigav.style.setProperty('--bc',k.body);bugname.textContent=name;
  $$('.spots li').forEach(function(li){BUG.draw($('canvas',li),seed,fam,true,Math.round(2*dpr)/dpr);$('.mini-av',li).style.setProperty('--bc',k.body);$('.nm',li).textContent=name});
  if(pop&&!soft){bigav.classList.remove('pop');void bigav.offsetWidth;bigav.classList.add('pop')}
}
if(nick){nick.addEventListener('input',function(){fam=0;drawBugPreview(false)});again.addEventListener('click',function(){fam=fam%6+1;drawBugPreview(true)})}


/* login page: the friends take turns talking */
var lPeers=$$('.circle .peer'),lNext=2;
function loginTick(t){if(soft||!lPeers.length||t<lNext)return;lNext=t+1.6+Math.random()*1.8;var cur=lPeers.filter(function(e){return e.classList.contains('spk')})[0],cand=lPeers.filter(function(e){return e!==cur});lPeers.forEach(function(e){e.classList.remove('spk')});if(Math.random()<.85)cand[Math.floor(Math.random()*cand.length)].classList.add('spk')}

/* loop */
var t0=performance.now(),lastT=t0;
var lastApply=0,lastBeat=0,hintEl=$('.hint');
function tick(now){
  var dt=Math.min(.05,(now-lastT)/1000),t=(now-t0)/1000;lastT=now;
  var beat=!TOUCH||now-lastBeat>=32;if(beat)lastBeat=now;
  if(now-lastST>120)velo=0;
  if(hero){
    var p=heroP(),hb=hero.getBoundingClientRect(),vis=hb.bottom>0&&hb.top<innerHeight;
    if(Math.abs(p-lastP)>1e-4){var a=sstep(0,.2,p),e=clamp((p-.22)/.78,0,1);applyRise(a);
      if(Math.abs(e-lastE)>1e-4||lastE<0){if(!TOUCH||lastE<0||(now-lastApply>=40&&velo<2.2)){lastE=e;lastApply=now;applyP(e);story(e);lastP=p}}else lastP=p;
      setOp(clockEl,p>=1&&hb.bottom<nav.offsetHeight?0:1);setOp(hintEl,p>.03?0:1)}
    if(vis){moveClouds(dt);if(beat){drawFlies(t,sstep(.5,.75,lastE));compose()}}
    if(beat)drawStars(t,sstep(.55,.85,lastE));
    callTick(t,vis);
  }else{
    if(cvStars&&beat)drawStars(t,1);
    loginTick(t);
  }
  if(cvCity&&beat)drawCity(t);
  requestAnimationFrame(tick);
}

/* nav: on the home page glass after the hero; everywhere it hides on the way down and comes back on the way up */
if(nav){var lastY=scrollY;
  addEventListener('scroll',function(){var y=scrollY,end=hero?hero.offsetTop+hero.offsetHeight-nav.offsetHeight:140;if(hero)nav.classList.toggle('solid',y>end-10);if(y>end&&y>lastY+4)nav.classList.add('hide');else if(y<lastY-4||y<=end)nav.classList.remove('hide');lastY=y},{passive:true})}

/* phone menu */
var mb=$('.menu-btn'),menu=$('#menu');
function setMenu(o){menu.hidden=!o;mb.setAttribute('aria-expanded',o);root.classList.toggle('menu-open',o)}
if(mb&&menu){mb.addEventListener('click',function(){setMenu(menu.hidden)});
  menu.addEventListener('click',function(e){if(e.target.closest('a'))setMenu(false)});
  addEventListener('keydown',function(e){if(e.key==='Escape'&&!menu.hidden){setMenu(false);mb.focus()}})}

/* reveals: threshold 0 plus a sweep for what is already on screen */
var items=$$('[data-reveal]');
items.forEach(function(el){var d=el.getAttribute('data-delay');if(d)el.style.setProperty('--delay',d+'ms')});
var revN=0,velo=0,lastSY=scrollY,lastST=0;
addEventListener('scroll',function(){var n=performance.now(),dt=n-lastST;if(dt>0)velo=velo*.5+.5*Math.abs(scrollY-lastSY)/Math.max(dt,8);lastSY=scrollY;lastST=n},{passive:true});
function show(el,now){if(TOUCH&&(now||revN>=8||velo>2.2)){el.classList.add('now','in');return}el.classList.add('in');if(TOUCH){revN++;setTimeout(function(){revN--},1150+(parseFloat(el.style.getPropertyValue('--delay'))||0))}}
if(soft||!('IntersectionObserver' in window))items.forEach(show);
else{var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){show(en.target);io.unobserve(en.target)}})},{threshold:0,rootMargin:'0px 0px -6% 0px'});items.forEach(function(el){io.observe(el)});requestAnimationFrame(function(){items.forEach(function(el){var r=el.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0){show(el);io.unobserve(el)}})})}

/* the visitor's own switch, kept for the next visit */
var pbs=$$('.pause');
function syncPause(){pbs.forEach(function(b){b.innerHTML=(soft?ICO.play:ICO.pause)+'<span>'+(soft?T.play:T.pause)+'</span>';b.setAttribute('aria-pressed',soft)})}
pbs.forEach(function(b){b.addEventListener('click',function(){soft=!soft;try{localStorage.setItem('motion-pref',soft?'reduce':'full');localStorage.removeItem('lobby-anim')}catch(e){}root.classList.toggle('motion-soft',soft);if(soft)items.forEach(show);syncPause();starsDirty=true;lastQ=-1})});
syncPause();

var rz;addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(function(){if(vw()===lastVW&&(TOUCH?Math.abs(innerHeight-lastVH)<220:innerHeight===lastVH))return;layout();lastP=-1},120)});
layout();requestAnimationFrame(tick);
if(D.fonts&&D.fonts.ready)D.fonts.ready.then(function(){layout()});
window.__lobby={p:function(){return hero?heroP():0},geo:function(){return G},px:function(){return PX},rise:function(){return RISE}};
})();
