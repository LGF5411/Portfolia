/* Lobby site — log in and account, both on login.html beside the sky scene. Works only when the "accounts" switch in config.js is on.
   Same rules as the Lobby app (web/src/lib/cloud/account.svelte.ts and web/src/lib/auth/validate.ts):
   sign in by email or nickname, sign up from 13 years old with a 6-digit code from the email,
   new password by a code from the email. Uses the public (publishable) key only. */
(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const root=$('[data-account]');if(!root)return;
const CFG=window.LOBBY_CONFIG||{};
const A=new URL('.',document.currentScript.src).href;
const RU=document.documentElement.lang==='ru';
const MIN_AGE=13;

const E=RU?{
  required:'Заполни это поле',email:'Похоже, в почте опечатка',passwordShort:'Пароль короче 8 символов',
  nick:'Ник — от 2 до 24 символов',nickAt:'В нике не должно быть «@»',nickChars:'Только буквы, цифры, пробел и _ . -',nickSpaces:'Без двух пробелов подряд',
  birthday:'Выбери день, месяц и год',birthdayInvalid:'Такой даты нет',young:'Lobby можно пользоваться с 13 лет',
  code:'Введи все 6 цифр',wrong:'Неверная почта, ник или пароль',wrongPassword:'Пароль не подходит',
  'email-taken':'Эта почта уже зарегистрирована — попробуй войти','nick-taken':'Этот ник уже занят',
  'too-many':'Слишком много попыток — подожди немного или войди по почте',unconfirmed:'Почта ещё не подтверждена — введи код из письма',
  same:'Это прежний пароль — придумай новый',weak:'Пароль слишком простой — добавь цифры или буквы',
  codeWrong:'Код не подходит или устарел — запроси новый',offline:'Нет связи с сервером — проверь интернет',
  off:'Аккаунты на сайте пока не включены',unknown:'Что-то пошло не так — попробуй ещё раз',
  months:['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'],
  sure:'Поставь галочку, чтобы подтвердить',resent:'Отправили новый код',codeSent:'Мы отправили код на {email}',nickSaved:'Ник сохранён',passwordSaved:'Пароль изменён',busy:'Секунду…'
}:{
  required:'Fill in this field',email:'This email looks mistyped',passwordShort:'The password is shorter than 8 characters',
  nick:'A nickname is 2 to 24 characters',nickAt:'A nickname can\'t contain "@"',nickChars:'Only letters, digits, space and _ . -',nickSpaces:'No two spaces in a row',
  birthday:'Choose the day, month and year',birthdayInvalid:'There is no such date',young:'Lobby is for people aged 13 and older',
  code:'Enter all 6 digits',wrong:'Wrong email, nickname or password',wrongPassword:'The password doesn\'t match',
  'email-taken':'This email is already registered — try logging in','nick-taken':'This nickname is taken',
  'too-many':'Too many attempts — wait a little or log in with your email',unconfirmed:'The email isn\'t confirmed yet — enter the code from the email',
  same:'This is your current password — think of a new one',weak:'The password is too simple — add digits or letters',
  codeWrong:'The code is wrong or expired — ask for a new one',offline:'No connection to the server — check your internet',
  off:'Accounts on the site are not switched on yet',unknown:'Something went wrong — try again',
  months:['January','February','March','April','May','June','July','August','September','October','November','December'],
  sure:'Tick the box to confirm',resent:'We sent a new code',codeSent:'We sent a code to {email}',nickSaved:'Nickname saved',passwordSaved:'Password changed',busy:'One moment…'
};

/* ---------- checks (the same as in the app and in the database) ---------- */
const isEmail=s=>/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(s.trim());
const NICK_CHARS=/^[A-Za-z0-9А-Яа-яЁёІіЇїЄєҐґЎў_. -]+$/u;
function nickProblem(s){const n=s.trim(),len=[...n].length;if(len<2||len>24)return'nick';if(n.includes('@'))return'nickAt';if(!NICK_CHARS.test(n))return'nickChars';if(n.includes('  '))return'nickSpaces';return null}
const daysIn=(m,y)=>new Date(y,m,0).getDate();
function ageOn(b,t){let a=t.getFullYear()-b.getFullYear();const m=t.getMonth()-b.getMonth();if(m<0||(m===0&&t.getDate()<b.getDate()))a--;return a}
function birthdayProblem(d,m,y){if(!d||!m||!y)return'birthday';if(d>daysIn(m,y))return'birthdayInvalid';const b=new Date(y,m-1,d),now=new Date();if(b>now)return'birthdayInvalid';return ageOn(b,now)<MIN_AGE?'young':null}

/* Supabase error → a short reason (text for it is in E). */
function reason(e){
  const x=e||{},code=x.code||'',msg=(x.message||'').toLowerCase();
  if(x.name==='AuthRetryableFetchError'||msg.includes('failed to fetch')||msg.includes('networkerror')||msg.includes('load failed'))return'offline';
  if(msg.includes('under_13'))return'young';
  if(msg.includes('bad_birthdate'))return'birthday';
  if(msg.includes('too_many_attempts')||code.indexOf('over_')===0||x.status===429)return'too-many';
  if(code==='email_not_confirmed'||msg.includes('email not confirmed'))return'unconfirmed';
  if(code==='invalid_credentials'||msg.includes('invalid login credentials'))return'wrong';
  if(code==='user_already_exists'||code==='email_exists'||msg.includes('already registered'))return'email-taken';
  if(code==='23505'||msg.includes('profiles_nick_key'))return'nick-taken';
  if(code==='same_password'||msg.includes('should be different'))return'same';
  if(code==='weak_password')return'weak';
  if(code==='otp_expired'||code==='invalid_otp'||msg.includes('token has expired')||msg.includes('otp'))return'codeWrong';
  if(msg.includes('database error saving new user'))return'nick-taken';
  return'unknown';
}

/* ---------- small UI helpers ---------- */
const views=$$('[data-view]',root);
function show(name){views.forEach(v=>{v.hidden=v.dataset.view!==name});const h=$('[data-view="'+name+'"] h2',root);if(h&&name!=='soon'){h.setAttribute('tabindex','-1');h.focus({preventScroll:true})}}
function setError(form,field,key,text){
  const box=$('[data-error="'+field+'"]',form);if(!box)return;
  box.textContent=key?(text||E[key]||E.unknown):'';box.hidden=!key;
  const inp=form.elements[field];if(inp&&inp.setAttribute){if(key)inp.setAttribute('aria-invalid','true');else inp.removeAttribute('aria-invalid')}
}
function clearErrors(form){$$('[data-error]',form).forEach(b=>{b.textContent='';b.hidden=true});$$('[aria-invalid]',form).forEach(i=>i.removeAttribute('aria-invalid'));const ok=$('[data-ok]',form);if(ok)ok.hidden=true}
function okNote(form,text){const ok=$('[data-ok]',form);if(ok){$('span',ok).textContent=text;ok.hidden=false}}
function busy(form,on){const b=$('button[type=submit]',form);if(!b)return;b.disabled=on;b.setAttribute('aria-busy',on?'true':'false')}
const val=(form,n)=>(form.elements[n]&&form.elements[n].value||'');
/* Every handler ends in a result, never in a hung button. */
function on(form,run){if(!form)return;form.addEventListener('submit',async e=>{e.preventDefault();if(form.dataset.busy)return;clearErrors(form);form.dataset.busy='1';busy(form,true);try{await run(form)}catch(err){setError(form,'form',reason(err))}finally{delete form.dataset.busy;busy(form,false)}})}

/* date of birth: three lists, like in the app */
$$('[data-birthday]',root).forEach(box=>{
  const [d,m,y]=['day','month','year'].map(n=>$('select[name='+n+']',box));
  const opt=(v,t)=>{const o=document.createElement('option');o.value=v;o.textContent=t;return o};
  for(let i=1;i<=31;i++)d.appendChild(opt(i,i));
  E.months.forEach((t,i)=>m.appendChild(opt(i+1,t)));
  const now=new Date().getFullYear();for(let i=0;i<100;i++)y.appendChild(opt(now-i,now-i));
});

if(!CFG.accounts||!CFG.supabaseUrl||!CFG.supabaseKey){show('soon');return}

/* ---------- Supabase client: the local copy, loaded only on this page and only when accounts are on ---------- */
let supa=null,me=null,pendingEmail='',resetVerified='';
function loadLib(){return new Promise((res,rej)=>{if(window.supabase)return res();const s=document.createElement('script');s.src=A+'vendor/supabase.js';s.onload=()=>res();s.onerror=()=>rej(new Error('failed to fetch'));document.head.appendChild(s)})}
async function loadMe(user){
  if(!user||user.is_anonymous)return null;
  let nick='';
  try{const r=await supa.from('profiles').select('nick').eq('id',user.id).maybeSingle();if(r.data&&typeof r.data.nick==='string')nick=r.data.nick}catch(e){}
  if(!nick){const meta=user.user_metadata&&user.user_metadata.nick;nick=typeof meta==='string'?meta:(user.email||'').split('@')[0]}
  return{id:user.id,email:user.email||'',nick:nick.trim().slice(0,24)};
}
function paint(){
  if(!me){show('auth');return}
  $$('[data-me-nick]',root).forEach(el=>{el.textContent=me.nick});
  $$('[data-me-email]',root).forEach(el=>{el.textContent=me.email});
  const f=$('form[data-form="nick"]',root);if(f)f.elements.nick.value=me.nick;
  show('me');
}
function codeStep(email,kind){pendingEmail=email;$$('[data-code-email]',root).forEach(el=>{el.textContent=E.codeSent.replace('{email}',email)});show(kind)}

/* ---------- forms ---------- */
on($('form[data-form="signin"]',root),async form=>{
  let login=val(form,'login').trim();const password=val(form,'password');
  if(!login){setError(form,'login','required');return}
  if(!password){setError(form,'password','required');return}
  if(!login.includes('@')){
    const r=await supa.rpc('email_for_login',{p_nick:login,p_password:password});
    if(r.error){setError(form,'form',reason(r.error));return}
    if(typeof r.data!=='string'||!r.data){setError(form,'form','wrong');return}
    login=r.data;
  }
  const r=await supa.auth.signInWithPassword({email:login,password});
  if(r.error){const why=reason(r.error);if(why==='unconfirmed'){codeStep(login,'code');return}setError(form,'form',why);return}
  me=await loadMe(r.data.user);form.reset();paint();
});

on($('form[data-form="signup"]',root),async form=>{
  const email=val(form,'email').trim(),password=val(form,'password'),nick=val(form,'nick').trim();
  const d=+val(form,'day'),m=+val(form,'month'),y=+val(form,'year');
  let bad=false;const fail=(f,k)=>{setError(form,f,k);bad=true};
  if(!email)fail('email','required');else if(!isEmail(email))fail('email','email');
  if(!password)fail('password','required');else if(password.length<8)fail('password','passwordShort');
  if(!nick)fail('nick','required');else if(nickProblem(nick))fail('nick',nickProblem(nick));
  const bp=birthdayProblem(d,m,y);if(bp)fail('birthday',bp);
  if(bad)return;
  const free=await supa.rpc('nick_available',{p_nick:nick});
  if(free.error){setError(form,'form',reason(free.error));return}
  if(free.data!==true){setError(form,'nick','nick-taken');return}
  const iso=y+'-'+String(m).padStart(2,'0')+'-'+String(d).padStart(2,'0');
  const r=await supa.auth.signUp({email,password,options:{data:{nick,birth_date:iso}}});
  if(r.error){let why=reason(r.error);if(why==='nick-taken')why=birthdayProblem(d,m,y)||'nick-taken';setError(form,why==='young'||why==='birthday'?'birthday':why==='email-taken'?'email':why==='weak'?'password':why==='nick-taken'?'nick':'form',why);return}
  /* The email is already registered and confirmation is on: Supabase quietly returns an "empty" user. */
  if(r.data.user&&r.data.user.identities&&r.data.user.identities.length===0){setError(form,'email','email-taken');return}
  if(r.data.session){me=await loadMe(r.data.user);form.reset();paint();return}
  form.reset();codeStep(email,'code');
});

on($('form[data-form="code"]',root),async form=>{
  const code=val(form,'code').replace(/\D/g,'');
  if(code.length!==6){setError(form,'code','code');return}
  const r=await supa.auth.verifyOtp({email:pendingEmail,token:code,type:'signup'});
  if(r.error){setError(form,'code',reason(r.error));return}
  me=await loadMe(r.data.user);form.reset();paint();
});
$$('[data-resend]',root).forEach(b=>b.addEventListener('click',async()=>{
  const form=b.closest('form');clearErrors(form);b.disabled=true;
  try{const r=b.dataset.resend==='reset'?await supa.auth.resetPasswordForEmail(pendingEmail):await supa.auth.resend({type:'signup',email:pendingEmail});if(r.error)setError(form,'form',reason(r.error));else okNote(form,E.resent)}
  catch(e){setError(form,'form',reason(e))}
  setTimeout(()=>{b.disabled=false},30000);
}));

on($('form[data-form="forgot"]',root),async form=>{
  const email=val(form,'email').trim();
  if(!email){setError(form,'email','required');return}
  if(!isEmail(email)){setError(form,'email','email');return}
  resetVerified='';
  const r=await supa.auth.resetPasswordForEmail(email);
  if(r.error){setError(form,'form',reason(r.error));return}
  form.reset();codeStep(email,'reset');
});
on($('form[data-form="reset"]',root),async form=>{
  const code=val(form,'code').replace(/\D/g,''),password=val(form,'password');
  if(code.length!==6){setError(form,'code','code');return}
  if(password.length<8){setError(form,'password',password?'passwordShort':'required');return}
  /* The code is checked once; if only the password was refused, the same code is not asked again. */
  if(resetVerified!==pendingEmail){
    const v=await supa.auth.verifyOtp({email:pendingEmail,token:code,type:'recovery'});
    if(v.error){setError(form,'code',reason(v.error));return}
    resetVerified=pendingEmail;
  }
  const u=await supa.auth.updateUser({password});
  if(u.error){const why=reason(u.error);setError(form,why==='weak'||why==='same'?'password':'form',why);return}
  resetVerified='';me=await loadMe(u.data.user);form.reset();paint();
});
/* Left the new-password step without changing it: do not stay signed in by the code alone. */
$$('[data-go]',root).forEach(b=>b.addEventListener('click',async()=>{
  if(resetVerified){resetVerified='';try{await supa.auth.signOut({scope:'local'})}catch(e){}}
  $$('form',root).forEach(clearErrors);show(b.dataset.go);
}));

on($('form[data-form="nick"]',root),async form=>{
  const nick=val(form,'nick').trim();
  if(!nick){setError(form,'nick','required');return}
  if(nickProblem(nick)){setError(form,'nick',nickProblem(nick));return}
  if(nick===me.nick){okNote(form,E.nickSaved);return}
  const r=await supa.from('profiles').update({nick}).eq('id',me.id).select('nick').maybeSingle();
  if(r.error){setError(form,'nick',reason(r.error));return}
  if(!r.data){setError(form,'form','unknown');return}
  me.nick=nick;paint();okNote(form,E.nickSaved);
});

/* The current password is asked again before a change or a deletion: an unlocked browser tab is not enough. */
async function confirmPassword(form,field){
  const password=val(form,field);
  if(!password){setError(form,field,'required');return false}
  const r=await supa.auth.signInWithPassword({email:me.email,password});
  if(r.error){const why=reason(r.error);setError(form,why==='wrong'?field:'form',why==='wrong'?'wrongPassword':why);return false}
  return true;
}
on($('form[data-form="password"]',root),async form=>{
  const next=val(form,'next');
  if(next.length<8){setError(form,'next',next?'passwordShort':'required');return}
  if(!(await confirmPassword(form,'current')))return;
  const u=await supa.auth.updateUser({password:next});
  if(u.error){const why=reason(u.error);setError(form,why==='weak'||why==='same'?'next':'form',why);return}
  form.reset();okNote(form,E.passwordSaved);
});
$$('[data-signout]',root).forEach(b=>b.addEventListener('click',async()=>{try{await supa.auth.signOut()}catch(e){}me=null;paint()}));
on($('form[data-form="delete"]',root),async form=>{
  if(!form.elements.sure.checked){setError(form,'sure','sure');return}
  if(!(await confirmPassword(form,'password')))return;
  const r=await supa.rpc('delete_my_account');
  if(r.error){setError(form,'form',reason(r.error));return}
  try{await supa.auth.signOut({scope:'local'})}catch(e){}
  me=null;form.reset();show('deleted');
});

/* ---------- start ---------- */
show('loading');
loadLib().then(async()=>{
  supa=window.supabase.createClient(CFG.supabaseUrl,CFG.supabaseKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,storageKey:'lobby-site-auth'}});
  try{const r=await supa.auth.getSession();me=await loadMe(r.data.session&&r.data.session.user)}catch(e){me=null}
  paint();
}).catch(()=>{show('auth');$$('form',root).forEach(f=>setError(f,'form','offline'))});
})();
