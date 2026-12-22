/* LineUp family core: shared by LineUp Run, LineUp Duel and LineUp Levels. */
'use strict';
const $=id=>document.getElementById(id);
const TC=window.TALLY_CONFIG||{};
const CFG=window.LINEUP_CONFIG||{};
const SB_URL=(TC.url||'').replace(/\/$/,'');
const SB_KEY=TC.key||'';
const ONSITE=/(^|\.)kiwisart\.com$/.test(location.hostname);
const ls={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(e){return d;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}},del(k){try{localStorage.removeItem(k);}catch(e){}}};
const DAY0=Date.UTC(2026,11,6); /* same day count as every other game: the score guards check it */
function dayIdx(){const d=new Date();return Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-DAY0)/864e5);}
const DAY=dayIdx();
function pid(){let p=null;try{p=localStorage.getItem('hd-pid');}catch(e){}if(p&&p.charAt(0)==='"'){try{p=JSON.parse(p);}catch(e){p=null;}}if(p&&!/^[0-9a-f]{12,}$/.test(p))p=null;if(!p){p=Array.from(crypto.getRandomValues(new Uint8Array(12))).map(b=>b.toString(16).padStart(2,'0')).join('');ls.set('hd-pid',p);}return p;}
function getName(){try{let v=localStorage.getItem('hd-name')||'';if(v.charAt(0)==='"'){try{v=JSON.parse(v);localStorage.setItem('hd-name',v);}catch(e){}}return String(v);}catch(e){return '';}}
function setName(n){try{localStorage.setItem('hd-name',n);}catch(e){}}
const cleanName=n=>String(n||'').replace(/[\u0000-\u001f<>]/g,'').replace(/\s+/g,' ').trim().slice(0,16);
function track(ev,o){try{if(window.gtag)gtag('event',ev,o||{});}catch(e){}}
function toast(t,ms){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on'),ms||1800);}
window.closeM=id=>$(id).classList.remove('on');
const openM=id=>$(id).classList.add('on');
const anyModal=()=>!!document.querySelector('.modal.on');
function fmt(s){s=Math.max(0,Math.floor(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function rng(s){return function(){s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function shuffled(arr,R){const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));const t=a[i];a[i]=a[j];a[j]=t;}return a;}
const newSeed=()=>Math.floor(Math.random()*2e9)+1;

/* words */
const BANK=window.LINEUP_BANK||{},DICT=window.LINEUP_DICT||{},DIC={},ANSC={};
function inDict(w){const L=w.length;if(!DIC[L])DIC[L]=new Set((DICT[L]||'').split(' '));return DIC[L].has(w);}
function answers(L){if(!ANSC[L]){const lv=L===4?['easy','medium']:L===5?['hard']:['insane'];const s=new Set();lv.forEach(n=>(BANK[n]||[]).forEach(p=>p.w.forEach(w=>s.add(w))));ANSC[L]=Array.from(s).sort();}return ANSC[L];}
function grade(g,a){const n=g.length,r=new Array(n).fill('x'),c={};
  for(let i=0;i<n;i++){if(g[i]===a[i])r[i]='g';else c[a[i]]=(c[a[i]]||0)+1;}
  for(let i=0;i<n;i++)if(r[i]!=='g'&&c[g[i]]>0){r[i]='y';c[g[i]]--;}return r;}

/* analytics (kiwisart.com only) */
(function(){const ga=CFG.ga||TC.ga;if(ONSITE&&ga){const s=document.createElement('script');s.async=1;s.src='https://www.googletagmanager.com/gtag/js?id='+ga;document.head.appendChild(s);window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments);};gtag('js',new Date());gtag('config',ga);}})();

/* keyboard */
const KBR=['qwertyuiop','asdfghjkl','zxcvbnm'];
let KB={press(){},del(){},enter(){},on(){return false;}};
function buildKb(el){el.innerHTML='';
  KBR.forEach((row,ri)=>{const d=document.createElement('div');d.className='kr';
    if(ri===2){const b=document.createElement('button');b.type='button';b.className='ky wide go';b.id='bGo';b.textContent='Enter';b.onclick=()=>KB.enter();d.appendChild(b);}
    row.split('').forEach(ch=>{const b=document.createElement('button');b.type='button';b.className='ky';b.dataset.k=ch;b.textContent=ch;b.onclick=()=>KB.press(ch);d.appendChild(b);});
    if(ri===2){const b=document.createElement('button');b.type='button';b.className='ky wide';b.textContent='⌫';b.setAttribute('aria-label','Delete');b.onclick=()=>KB.del();d.appendChild(b);}
    el.appendChild(d);});}
function paintKb(el,best){el.querySelectorAll('.ky[data-k]').forEach(b=>{const v=best[b.dataset.k];b.className='ky'+(v===3?' g':v===2?' y':v===1?' x':'');});}
function kbBest(pairs){const best={};pairs.forEach(([g,a])=>{const m=grade(g,a);g.split('').forEach((ch,k)=>{const v={g:3,y:2,x:1}[m[k]];if(!best[ch]||best[ch]<v)best[ch]=v;});});return best;}
document.addEventListener('keydown',e=>{if(!KB.on()||anyModal()||e.metaKey||e.ctrlKey||e.altKey)return;const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'))return;
  if(e.key==='Enter'){e.preventDefault();KB.enter();}else if(e.key==='Backspace'){e.preventDefault();KB.del();}else if(/^[a-zA-Z]$/.test(e.key))KB.press(e.key.toLowerCase());});
function histChips(el,label,items){el.innerHTML='';const lab=document.createElement('span');lab.className='hl';lab.textContent=label;el.appendChild(lab);
  items.forEach(it=>{const m=grade(it.w,it.a),w=document.createElement('span');w.className='hw'+(it.cls?' '+it.cls:'');it.w.split('').forEach((ch,k)=>{const i=document.createElement('i');i.className=m[k];i.textContent=ch;w.appendChild(i);});el.appendChild(w);});}

/* supabase */
function sbHeaders(extra){const h={apikey:SB_KEY,'Content-Type':'application/json'};if(/^eyJ/.test(SB_KEY))h.Authorization='Bearer '+SB_KEY;return Object.assign(h,extra||{});}
function sb(path,opt){return fetch(SB_URL+'/rest/v1/'+path,Object.assign({headers:sbHeaders()},opt));}
async function postRow(table,row){if(!SB_URL)return 'off';try{const r=await sb(table,{method:'POST',headers:sbHeaders({Prefer:'return=minimal'}),body:JSON.stringify(row)});if(r.ok||r.status===409)return 'ok';let why='';try{const j=await r.json();why=j&&(j.message||j.hint||j.details)||'';}catch(e){}return why||'fail';}catch(e){return 'offline';}}
async function lbRows(table,q){if(!SB_URL)return null;try{const r=await sb(table+'?'+q);if(!r.ok)return null;return await r.json();}catch(e){return null;}}
function lbTable(rows,cols){if(!rows)return '<p class="lbn" style="text-align:center">Leaderboard isn’t available right now.</p>';if(!rows.length)return '<p class="lbn" style="text-align:center">No scores yet. Be the first.</p>';
  const me=getName().toLowerCase();return '<ol class="lbl">'+rows.slice(0,50).map((x,i)=>'<li'+(String(x.name).toLowerCase()===me&&me?' class="me"':'')+'><span class="rk">'+(i+1)+'</span><span class="nm">'+esc(x.name)+'</span><span class="sc">'+cols(x)+'</span></li>').join('')+'</ol>';}

/* share */
async function shareText(txt,copied){track('share');try{if(navigator.share){await navigator.share({text:txt});return;}}catch(e){if(e&&e.name==='AbortError')return;}
  try{await navigator.clipboard.writeText(txt);toast(copied||'Copied');}catch(e){toast('Could not copy');}}

/* confetti */
function confetti(n){if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;const cols=['#f5a04c','#46bfae','#ee7aa9','#a78bea','#f2c94c','#5aa9ee','#6cc36c'];
  for(let i=0;i<(n||60);i++){const e=document.createElement('i');e.className='cf1';e.style.left=Math.random()*100+'vw';e.style.background=cols[i%cols.length];e.style.animationDelay=Math.random()*.4+'s';e.style.animationDuration=1.4+Math.random()*1.2+'s';e.style.transform='rotate('+Math.random()*360+'deg)';document.body.appendChild(e);setTimeout(()=>e.remove(),3200);}}

/* screens */
function showHome(){document.body.classList.add('welcoming');window.scrollTo(0,0);}
function showGame(){document.body.classList.remove('welcoming');window.scrollTo(0,0);}
const isHome=()=>document.body.classList.contains('welcoming');
function firstHow(P0){if(!ls.get(P0+'seenhow',false)){ls.set(P0+'seenhow',true);openM('mHow');}}
