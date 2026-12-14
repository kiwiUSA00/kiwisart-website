/* Daily 5 (kiwisart.com): Tally, Split, Sixes, LineUp and Blanks.
   Any level counts, but only a solved puzzle (not a revealed one). One streak for finishing all five each day.
   Used by the games hub (KD5.card) and by the five game pages (a small "next game" bar). Progress lives in this browser. */
(function(){
  const G=[{g:'tally',t:'Tally'},{g:'split',t:'Split'},{g:'sixes',t:'Sixes',pre:'ksx1'},{g:'lineup',t:'LineUp',pre:'kln1'},{g:'blanks',t:'Blanks',pre:'kbl1'}];
  const LV=['easy','medium','hard','insane'],EM={easy:'🟩',medium:'🟨',hard:'🟧',insane:'🟥'};
  const get=k=>{try{return JSON.parse(localStorage.getItem(k));}catch(e){return null;}};
  const put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  function day(){const n=new Date();return Math.round((Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())-Date.UTC(2026,11,6))/864e5);}
  function ymd(){const n=new Date();return `${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,'0')}-${String(n.getDate()).padStart(2,'0')}`;}
  // levels of one game solved today (revealed puzzles don't count)
  function solved(x){const D=day(),out=[];
    for(const l of LV){let ok=false;
      if(x.g==='tally'){const k=`${ymd()}:${l}-0`,t=(get('hd-times')||{})[k],r=(get('hd-run')||{})[k];ok=!!((t&&t.best)||(r&&r.solved));}
      else if(x.g==='split'){const s=get(`ks1-${D}-${l}`);ok=!!(s&&s.done&&!s.done.revealed);}
      else{const s=get(`${x.pre}-${D}-${l}`);ok=!!(s&&s.st==='done');}
      if(ok)out.push(l);}
    return out;}
  function state(){const D=day(),rows=G.map(x=>{const lv=solved(x);return {g:x.g,t:x.t,href:'/'+x.g+'/',lv,done:lv.length>0};});
    const n=rows.filter(r=>r.done).length,all=n===G.length;
    // streak: consecutive days with all five solved
    const s=get('ka-d5')||{last:-1e9,n:0,best:0};
    if(all&&s.last!==D){s.n=s.last===D-1?s.n+1:1;s.best=Math.max(s.best||0,s.n);s.last=D;put('ka-d5',s);}
    const streak=s.last>=D-1?s.n:0;
    return {day:D,rows,n,all,streak,best:s.best||0,next:rows.find(r=>!r.done)||null};}
  function shareText(st){return `Kiwi Daily 5 #${st.day+1}${st.streak>1?' 🔥'+st.streak:''}\n`+st.rows.map(r=>`${r.t} ${r.lv.map(l=>EM[l]).join('')||'⬜'}`).join('\n')+'\nhttps://kiwisart.com/games/';}
  function toast(t){const d=document.createElement('div');d.className='d5toast';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),2200);}
  async function share(st){const txt=shareText(st);try{if(window.gtag)gtag('event','daily5_share',{streak:st.streak});}catch(e){}
    try{if(navigator.share){await navigator.share({text:txt});return;}}catch(e){if(e&&e.name==='AbortError')return;}
    try{await navigator.clipboard.writeText(txt);toast('Copied. Paste it anywhere!');}catch(e){toast('Could not copy');}}
  const css=`.d5{display:flex;flex-direction:column;gap:8px;padding:12px;background:var(--card,#fff);color:var(--ink,#141414);border:2px solid #141414;border-radius:16px;box-shadow:var(--shadow,0 4px 0 #141414)}
.d5h{display:flex;align-items:baseline;gap:8px}.d5h b{font:900 1.05rem var(--body,system-ui)}.d5h .d5n{font:800 .8rem var(--body,system-ui);color:var(--mute,#667)}.d5h .d5s{margin-left:auto;font:800 .85rem var(--body,system-ui)}
.d5g{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}
.d5c{display:flex;flex-direction:column;align-items:center;gap:3px;padding:7px 2px;border-radius:12px;border:2px solid #141414;background:var(--tile,#eef1f5);color:inherit;text-decoration:none;font:800 .72rem var(--body,system-ui);min-width:0}
.d5c i{width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:.8rem;border:2px solid #141414;background:var(--card,#fff)}
.d5c.done{background:#4caf50;color:#fff}.d5c.done i{background:#fff;color:#2e7d32}.d5c.nx{box-shadow:0 0 0 3px #ffd23f}
.d5c span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.d5f{display:flex;align-items:center;gap:8px}.d5f span{flex:1;font:700 .82rem var(--body,system-ui);color:var(--mute,#667)}
.d5f .btn{flex:none;min-height:40px;padding:4px 16px;font:800 .88rem var(--body,system-ui);border-radius:999px;border:2px solid #141414;background:#141414;color:#fff;text-decoration:none;display:inline-flex;align-items:center;cursor:pointer}
@media (prefers-color-scheme:dark){.d5f .btn{background:#eef3fa;color:#0f1b2e;border-color:#eef3fa}.d5c.nx{box-shadow:0 0 0 3px #f2c94c}}
.d5bar{position:fixed;left:50%;top:max(8px,env(safe-area-inset-top));transform:translateX(-50%);z-index:1000;width:min(94vw,440px);box-sizing:border-box;display:flex;align-items:center;gap:8px;padding:8px 8px 8px 12px;border-radius:999px;background:#141414;color:#fff;font:800 .85rem var(--body,system-ui);box-shadow:0 6px 18px rgba(0,0,0,.25)}
.d5bar .t{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.d5bar .dots{letter-spacing:1px}
.d5bar a,.d5bar button{flex:none;border:0;border-radius:999px;padding:7px 12px;font:900 .82rem var(--body,system-ui);background:#ffd23f;color:#141414;text-decoration:none;cursor:pointer}
.d5bar .x{background:transparent;color:#fff;padding:4px 8px;font-size:1rem}
.d5toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#222;color:#fff;padding:9px 16px;border-radius:20px;font-size:14px;z-index:1001}`;
  function addCss(){if(document.getElementById('d5css'))return;const s=document.createElement('style');s.id='d5css';s.textContent=css;document.head.appendChild(s);}
  // the hub card
  function card(box,opt){if(!box)return;addCss();const st=state(),o=opt||{};
    const chips=st.rows.map(r=>`<a class="d5c${r.done?' done':''}${st.next&&st.next.g===r.g?' nx':''}" href="${r.href}" aria-label="${esc(r.t)}${r.done?', solved today':''}"><i>${r.done?'✓':''}</i><span>${esc(r.t)}</span></a>`).join('');
    const foot=st.all?`<span>All five done! ${o.others?`+ ${o.others} more today`:'See you tomorrow.'}</span><button class="btn" type="button" id="d5Share">Share</button>`
      :`<span>${st.n} of 5 done${o.others?` · + ${o.others} more today`:''}</span><a class="btn" href="${st.next.href}">${st.n?'Next':'Start'}: ${esc(st.next.t)}</a>`;
    box.innerHTML=`<div class="d5"><div class="d5h"><b>Daily 5</b><span class="d5n">#${st.day+1}</span>${st.streak?`<span class="d5s">🔥 ${st.streak}-day streak</span>`:''}</div><div class="d5g">${chips}</div><div class="d5f">${foot}</div></div>`;
    const b=document.getElementById('d5Share');if(b)b.onclick=()=>share(state());}
  // the bar on the five game pages: appears once this game is solved today
  function bar(){const me=location.pathname.split('/')[1];if(!G.some(x=>x.g===me))return;addCss();
    let shown=false,closed=false,sig='';const mine=()=>solved(G.find(x=>x.g===me)).length>0;const was=mine();
    function draw(){const st=state(),s=st.n+'|'+st.all;if(closed||!mine()){const e=document.getElementById('d5Bar');if(e)e.remove();return;}
      if(!shown&&was&&st.all)return;/* finished earlier: don't nag on a revisit */
      if(s===sig&&document.getElementById('d5Bar'))return;sig=s;shown=true;let e=document.getElementById('d5Bar');
      if(!e){e=document.createElement('div');e.id='d5Bar';e.className='d5bar';e.setAttribute('role','status');document.body.appendChild(e);}
      const dots=st.rows.map(r=>r.done?'●':'○').join('');
      e.innerHTML=st.all?`<span class="t">Daily 5 done!${st.streak>1?' 🔥 '+st.streak:''}</span><button type="button" class="sh">Share</button><button type="button" class="x" aria-label="Close">✕</button>`
        :`<span class="t">Daily 5 <span class="dots">${dots}</span></span><a href="${st.next.href}">Next: ${esc(st.next.t)} ›</a><button type="button" class="x" aria-label="Close">✕</button>`;
      e.querySelector('.x').onclick=()=>{closed=true;e.remove();};const sh=e.querySelector('.sh');if(sh)sh.onclick=()=>share(state());}
    draw();setInterval(draw,1500);}
  window.KD5={state,card,bar,shareText,GAMES:G.map(x=>x.g)};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bar);else bar();
})();
