/* Lesson kit (kiwisart.com): the small yellow coach bar, glow and end card used by the first-run lessons.
   Each game decides its own steps and which taps to let through; this file only draws.
   State per game: <prefix>lesson = 'pending' while a lesson is running, 'done' afterwards. */
(function(){
  const css=`.klbar{display:flex;align-items:center;gap:10px;min-height:3.2em;margin:4px auto 4px;padding:6px 6px 6px 11px;max-width:420px;width:100%;box-sizing:border-box;border:2px solid #141414;border-radius:14px;background:#ffd23f;color:#141414;font:700 .88rem/1.28 var(--body,system-ui);text-align:left;box-shadow:0 3px 0 #141414}
.klbar span{flex:1}.klbar .kln{display:inline-block;margin-right:7px;padding:1px 8px;border-radius:99px;background:#141414;color:#fff;font:900 .72rem/1.5 var(--body,system-ui);vertical-align:1px;white-space:nowrap}
.klbar button{flex:none;border:0;background:none;color:#141414;font:800 .78rem var(--body,system-ui);text-decoration:underline;padding:8px 6px;cursor:pointer;opacity:.75}
.klbar.nudge{animation:klnudge .35s}@keyframes klnudge{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
.klhide{display:none!important}
.klglow{animation:klglow .9s ease-in-out infinite!important;outline:4px solid #ff9d00!important;outline-offset:2px}
/* three ways to glow at once (shadow, outline, filter), because some games pin one or another on their own buttons */
@keyframes klglow{0%,100%{box-shadow:0 0 0 2px #ff9d00,0 0 6px 2px rgba(255,157,0,.5);outline-color:#ff9d00;filter:drop-shadow(0 0 3px #ff9d00) drop-shadow(0 0 1px #ff9d00)}50%{box-shadow:0 0 0 2px #ffd23f,0 0 22px 10px rgba(255,170,0,.95);outline-color:#ffd23f;filter:drop-shadow(0 0 9px #ff9d00) drop-shadow(0 0 3px #ffb400)}}
.klend .klp{margin:10px 0 14px;font-size:.95rem;line-height:1.4;color:var(--ink,#141414)}.klend .klbtns{display:flex;flex-direction:column;gap:8px}
@media (prefers-reduced-motion:reduce){.klglow,.klbar.nudge{animation:none!important}}`;
  const get=k=>{try{return JSON.parse(localStorage.getItem(k));}catch(e){return null;}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}};
  let bar=null,hidden=null,last='';
  function addCss(){if(document.getElementById('klcss'))return;const s=document.createElement('style');s.id='klcss';s.textContent=css;document.head.appendChild(s);}
  const KL={
    /* true for someone who has never played this game here (no saved keys under its prefix), or who left a lesson half done */
    fresh(prefix,also){try{if(get(prefix+'lesson')==='pending')return true;if(get(prefix+'lesson')==='done')return false;const pre=[prefix].concat(also||[]);for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i)||'';if(pre.some(p=>k.indexOf(p)===0))return false;}return true;}catch(e){return false;}},
    begin(prefix){put(prefix+'lesson','pending');try{if(window.gtag)gtag('event','lesson_start',{game:prefix});}catch(e){}},
    done(prefix,how){put(prefix+'lesson','done');try{if(window.gtag)gtag('event',how||'lesson_done',{game:prefix});}catch(e){}},
    /* show or update the bar in place of the game's status line */
    bar(anchor,n,of,html,onSkip){addCss();if(!bar){bar=document.createElement('div');bar.className='klbar';bar.setAttribute('aria-live','polite');bar.innerHTML='<span></span><button type="button">Skip</button>';}
      /* anchor: the status line to replace, or {before: element to sit above, hide: status line} when the status line is below a tall board */
      const isEl=anchor instanceof Element,spot=anchor&&!isEl?anchor.before:null,hide=anchor&&!isEl?anchor.hide:anchor;
      if(spot){if(bar.nextElementSibling!==spot)spot.before(bar);}else if(hide&&bar.previousElementSibling!==hide)hide.after(bar);
      if(hide&&hidden!==hide){if(hidden)hidden.style.display='';hidden=hide;}if(hidden)hidden.style.display='none';/* inline, because games rewrite the status line's class */
      bar.lastChild.onclick=onSkip||null;bar.lastChild.style.display=onSkip?'':'none';const t=(n?'<b class="kln">'+n+' of '+of+'</b>':'')+html;if(t!==last){last=t;bar.firstChild.innerHTML=t;}},
    nudge(){if(!bar)return;bar.classList.remove('nudge');void bar.offsetWidth;bar.classList.add('nudge');},
    glow(els){addCss();document.querySelectorAll('.klglow').forEach(e=>e.classList.remove('klglow'));[].concat(els||[]).forEach(e=>{if(e)e.classList.add('klglow');});},
    off(){if(bar){bar.remove();bar=null;last='';}if(hidden){hidden.style.display='';hidden=null;}document.querySelectorAll('.klglow').forEach(e=>e.classList.remove('klglow'));document.querySelectorAll('.klend').forEach(e=>e.remove());},
    /* end card: buttons = [[label, fn, primary]] */
    end(o){addCss();const m=document.createElement('div');m.className='modal on klend';m.innerHTML='<div class="sheet center" role="dialog" aria-modal="true" aria-label="Lesson done"><div class="eyebrow">Lesson done</div><h2>'+o.title+'</h2>'+(o.big!=null?'<div class="big">'+o.big+'</div>':'')+(o.badge?'<span class="badge">'+o.badge+'</span>':'')+'<p class="klp">'+o.text+'</p><div class="klbtns"></div></div>';
      const box=m.querySelector('.klbtns');o.buttons.forEach(b=>{const e=document.createElement('button');e.type='button';e.className='btn'+(b[2]?' primary':'');e.textContent=b[0];e.onclick=()=>{m.remove();b[1]();};box.appendChild(e);});document.body.appendChild(m);},
    /* a "Play the lesson" button on the game's How to play sheet */
    howButton(label,fn){const m=document.getElementById('mHow');if(!m||m.querySelector('.klhow'))return;const btns=m.querySelectorAll('.sheet > .btn, .sheet > button.btn'),last=btns[btns.length-1]||m.querySelector('.btn');if(!last)return;const b=document.createElement('button');b.type='button';b.className='btn klhow';b.textContent='▶ '+label;b.style.cssText='display:block;width:100%;margin:0 0 8px';b.onclick=()=>{m.classList.remove('on');fn();};last.before(b);},
    tap:()=>matchMedia('(hover:hover) and (pointer:fine)').matches?'Click':'Tap'
  };
  window.KL=KL;
})();
