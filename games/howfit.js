/* How to play sheets that fit a phone (kiwisart.com, loaded by /names.js on every game page).
   Troy, Dec 25 2026: "Some game descriptions are too long - go past the fold on the phone."
   - Tighter spacing on the sheet.
   - Only the goal and the first three steps show at once; later steps and the small notes go under "More rules".
   - The Got it button (and the lesson button, where a game has one) stays pinned to the bottom of the sheet, so it is always on screen.
   Pages that already have their own "More rules" block (.hmore) keep it. */
(function(){
  /* Tally, Split and Balance have paged guides of their own: keep their Back / Next row on screen */
  (function(){
    var hm = document.getElementById('howModal'), ru = document.getElementById('rules'); if (!hm && !ru) return;
    var st = document.createElement('style'); st.id = 'howfitcss2';
    st.textContent = '#howModal.modal{padding:10px}#howModal .sheet{max-height:96vh;max-height:calc(100dvh - 20px);overflow:auto;padding-bottom:0}'
      + '#howModal .howNav,#rules .howNav{position:sticky;bottom:0;z-index:3;background:var(--card,#fff);padding:8px 0 12px;box-shadow:0 -12px 12px -10px rgba(0,0,0,.18)}'
      + '#rules{padding-bottom:0}#rules #rLesson{margin:0!important}';
    document.head.appendChild(st);
    if (ru){ var nav = ru.querySelector('.howNav'), les = document.getElementById('rLesson'); if (nav && les && nav.parentNode === les.parentNode) nav.before(les); }
  })();
  var m = document.getElementById('mHow'); if (!m) return;
  var sh = m.querySelector('.sheet'); if (!sh || sh.getAttribute('data-fit')) return; sh.setAttribute('data-fit', '1');
  var css = '#mHow.modal{padding:10px}'
    + '#mHow .sheet{padding:16px 16px 0;gap:8px;max-height:96vh;max-height:calc(100dvh - 20px)}'
    + '#mHow .sheet>h2{font-size:1.3rem;line-height:1.15;margin:0}'
    + '#mHow .sheet>.eyebrow{margin:0}'
    + '#mHow .hi{font-size:.92rem;line-height:1.35;margin:0}'
    + '#mHow .hs{margin:2px 0;gap:6px}'
    + '#mHow .hs li{padding:7px 10px;font-size:.9rem;line-height:1.28;gap:9px}'
    + '#mHow .hs .e{width:26px;font-size:1.25rem}'
    + '#mHow .vis{flex:none}#mHow .vis svg{max-height:132px;width:auto;max-width:100%;display:block;margin:0 auto}'
    + '#mHow .hk{margin:6px 0 4px}'
    + '#mHow .hmore{margin:0;text-align:left;flex:none}'
    + '#mHow .hmore>summary{cursor:pointer;font:800 .88rem var(--body,system-ui);color:var(--ink,#141414);padding:6px 2px;list-style-position:inside}'
    + '#mHow .hmore .hs{margin-top:6px}'
    + '#mHow .hfoot{position:sticky;bottom:0;z-index:2;flex:none;margin-top:auto;display:flex;flex-direction:column;gap:8px;padding:8px 0 14px;background:var(--card,#fff);box-shadow:0 -12px 12px -10px rgba(0,0,0,.18)}'
    + '#mHow .hfoot .btn{width:100%;margin:0;display:block;box-sizing:border-box}';
  var st = document.createElement('style'); st.id = 'howfitcss'; st.textContent = css; document.head.appendChild(st);
  var kids = function(){ return Array.prototype.slice.call(sh.children); };
  /* 1. pin the closing buttons */
  var foot = sh.querySelector(':scope > .hbtns');
  if (!foot){
    var tail = [], ks = kids();
    for (var i = ks.length - 1; i >= 0; i--){ var e = ks[i]; if (e.tagName === 'STYLE' || e.tagName === 'SCRIPT') continue; if ((e.tagName === 'BUTTON' || e.tagName === 'A') && /\bbtn\b/.test(e.className)) tail.unshift(e); else break; }
    if (tail.length){ foot = document.createElement('div'); tail[0].before(foot); tail.forEach(function(b){ b.style.cssText = ''; foot.appendChild(b); }); }
  }
  if (foot) foot.classList.add('hfoot');
  /* 2. goal + three steps up front, the rest under More rules */
  if (!sh.querySelector('.hmore')){
    var ol = sh.querySelector(':scope > ol.hs'), extra = ol ? Array.prototype.slice.call(ol.children).slice(3) : [], notes = Array.prototype.slice.call(sh.querySelectorAll(':scope > .hk, :scope > .hw, :scope > .skhd, :scope > ol.hs ~ p'));/* small notes, extra cards, demos, and any paragraph after the steps */
    if (extra.length || notes.length){
      var d = document.createElement('details'); d.className = 'hmore'; var su = document.createElement('summary'); su.textContent = 'More rules'; d.appendChild(su);
      if (extra.length){ var o2 = document.createElement('ol'); o2.className = 'hs'; extra.forEach(function(li){ o2.appendChild(li); }); d.appendChild(o2); }
      notes.forEach(function(n){ d.appendChild(n); });
      if (foot) foot.before(d); else sh.appendChild(d);
      d.addEventListener('toggle', function(){ if (d.open) try { d.scrollIntoView({block: 'nearest', behavior: 'smooth'}); } catch(e) {} });
    }
  }
})();
