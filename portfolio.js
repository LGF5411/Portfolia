(()=>{
const el=id=>document.getElementById(id)
el('copy').onclick=async function(){
 try{await navigator.clipboard.writeText('andruve09s@gmail.com');this.textContent='Copied ✓'}
 catch{const r=document.createRange();r.selectNodeContents(document.querySelector('.links a'));getSelection().removeAllRanges();getSelection().addRange(r);this.textContent='Email selected'}
 setTimeout(()=>this.textContent='Copy email',2000)
}
if(el('light'))el('light').onclick=function(){
 const day=document.querySelector('.stage').classList.toggle('day')
 this.setAttribute('aria-pressed',String(day))
 const desk=document.querySelector('.desktop')
 desk.src=day?'assets/en-pc-1.webp':'assets/en-pc-2.webp'
 desk.alt=day?'Lobby group call by day':'Lobby group call at night'
 document.querySelector('.mobile').src=day?'assets/en-phone-2.webp':'assets/en-phone-6.webp'
}
if(el('iteration'))document.querySelectorAll('[data-vers]').forEach(btn=>btn.onclick=()=>{
 const v=btn.dataset.vers
 document.querySelectorAll('[data-vers]').forEach(b=>b.setAttribute('aria-pressed',String(btn===b)))
 el('iteration').src='assets/work/bolt/v'+v+'-home.webp'
 el('iteration').alt= v==='1'?'First version showing a dark transport map':'Third version with a familiar homepage and photography'
 el('reason').textContent=v==='1'?'The map makes the comparison immediate, but the page loses Bolt’s familiar visual cues.':'The visitor sees a familiar page before comparing routes.'
})
if(el('games')){
 const data=[['CS2',266],['Valorant',524],['Fortnite',193],['Rust',97]]
 function select(target){
  const meets=data.filter(([,fps])=>fps>=target)
  el('games').innerHTML=data.map(([game,fps])=>'<div class="game '+(fps>=target?'ok':'')+'"><span>'+game+'</span><i style="width:'+fps/5.24+'%"></i><span>'+fps+' FPS '+(fps>=target?'✓':'–')+'</span></div>').join('')
  el('summary').textContent=meets.length+' of 4 games reach '+target+' FPS at 1080p.'
  for(const b of el('fps').children)b.setAttribute('aria-pressed',String(parseInt(b.textContent)===target))
 }
 for(const b of el('fps').children)b.onclick=()=>select(parseInt(b.textContent))
 select(144)
}
if(el('speak')){
 let speaking=false,until=0,timer,context,gain,loop,playing=false,n=0
 function paint(){
  const left=Math.max(0,Math.ceil((until-Date.now())/1000))
  const level=left?0:speaking ? .22 : 1
  const title=left?'Clutch · Music paused':speaking?'Speech detected · Music lowered':'Music at full volume'
  if(el('now').textContent!==title)el('now').textContent=title
  el('quiet').textContent=left?'Resume · '+left+'s':'Clutch · 15s'
  el('speak').setAttribute('aria-pressed',String(speaking))
  el('speak').textContent=speaking?'End speech':'Simulate speech'
  document.querySelector('.level i').style.width=level*100+'%'
  if(gain)gain.gain.setTargetAtTime(level*.12,context.currentTime,.05)
  if(!left)clearInterval(timer)
 }
 el('speak').onclick=()=>{speaking=!speaking;paint()}
 el('quiet').onclick=()=>{until=until>Date.now()?0:Date.now()+15000;clearInterval(timer);timer=setInterval(paint,200);paint()}
 function note(){
  const o=context.createOscillator(),e=context.createGain(),t=context.currentTime
  o.frequency.value=[220,330,415.3,493.88,440,329.63,277.18,329.63][n++%8]
  e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(.72,t+.04);e.gain.exponentialRampToValueAtTime(.0001,t+.78)
  o.connect(e);e.connect(gain);o.start(t);o.stop(t+.8)
 }
 function stop(){playing=false;clearInterval(loop);if(context)context.suspend();el('audio').textContent='Play sample';el('audio').setAttribute('aria-pressed','false')}
 el('audio').onclick=async()=>{
  if(playing)return stop()
  try{
   if(!context){context=new AudioContext();gain=context.createGain();gain.connect(context.destination)}
   await context.resume();playing=true;paint();note();clearInterval(loop);loop=setInterval(note,330)
   el('audio').textContent='Stop sample';el('audio').setAttribute('aria-pressed','true')
  }catch{el('audio').textContent='Sound unavailable';el('audio').disabled=true}
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 window.addEventListener('pagehide',stop);paint()
}
// Opened from the desktop (in Solby's window): «Work», «About» and the name bring up the desktop's own windows, not a desktop inside a desktop.
let desk=null
try{if(parent!==window&&parent.OS)desk=parent.OS}catch{}
if(desk)document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="index.html"]')
 if(a){e.preventDefault();parent.focus();desk.open(a.hash==='#about'?'about':'work')}
})
})()
