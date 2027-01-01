/* kiwisart.com cross-promotion and player profile (loaded by /names.js on every page).
   - Game pages: the top-left "More games" button becomes a pill with three rotating mini game pictures.
   - Game pages: a "Try next" row with two other games on the win screen.
   - Games hub: a 👤 account button that opens a "You" sheet (name, player code, link a device, streaks).
   Needs /games/catalog.js (window.KA_GAMES). */
(function(){
  if (window.__kaMore) return; window.__kaMore = true;
  const G = window.KA_GAMES || [], byId = {}; G.forEach(x => byId[x.g] = x);
  if (!byId.make) { const mk = {g:'make', t:'Make a Puzzle', s:'secMake', bg:'linear-gradient(135deg,#ffe08a,#ffb4cf 60%,#c9b6ff)', svg:'<b class="kaArt"><svg viewBox="0 0 260 200"><g transform="rotate(-14 95 85)"><rect x="40" y="52" width="120" height="62" rx="14" fill="#fffdf6" stroke="#141414" stroke-width="6"/><line x1="100" y1="58" x2="100" y2="108" stroke="#141414" stroke-width="4" opacity=".45"/><g fill="#141414"><circle cx="70" cy="83" r="8"/><circle cx="118" cy="68" r="7"/><circle cx="142" cy="98" r="7"/><circle cx="130" cy="83" r="7"/></g></g><g transform="rotate(10 150 130)"><rect x="96" y="108" width="120" height="62" rx="14" fill="#fffdf6" stroke="#141414" stroke-width="6"/><line x1="156" y1="114" x2="156" y2="164" stroke="#141414" stroke-width="4" opacity=".45"/><g fill="#141414"><circle cx="114" cy="124" r="7"/><circle cx="138" cy="152" r="7"/><circle cx="186" cy="139" r="8"/></g></g><g transform="rotate(35 215 60)"><rect x="200" y="10" width="26" height="92" rx="5" fill="#f2b705" stroke="#141414" stroke-width="6"/><path d="M200 102 L213 128 L226 102 Z" fill="#ffd9b0" stroke="#141414" stroke-width="6" stroke-linejoin="round"/></g></svg></b>'}; G.push(mk); byId.make = mk; }
  const here = location.pathname.split('/')[1] || '';
  const onHub = here === 'games' || here === '';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const now = new Date(), DAY = Math.round((Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) - Date.UTC(2026, 11, 6)) / 864e5);
  const ls = { get(k){ try { let v = localStorage.getItem(k); if (v == null) return null; try { return JSON.parse(v); } catch(e){ return v; } } catch(e){ return null; } },
               set(k, v){ try { localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)); } catch(e){} } };
  const track = (n, p) => { try { if (window.gtag) gtag('event', n, p || {}); } catch(e){} };
  let css = `
.kaMorePill{width:auto!important;height:40px!important;padding:0 12px 0 5px!important;border-radius:999px!important;display:inline-flex!important;align-items:center;gap:7px;font:900 .8rem var(--body,system-ui,sans-serif);white-space:nowrap}
.kaMorePill .kmI{display:inline-flex}.kaMorePill .kmI i{width:26px;height:26px;border-radius:50%;border:2px solid var(--ink,#141414);display:grid;place-items:center;overflow:hidden;margin-left:-9px;box-sizing:border-box}
.kaMorePill .kmI i:first-child{margin-left:0}.kaMorePill .kmI i .kaArt{width:150%}
.kaNext{margin:12px 0 6px;text-align:left}.kaNext h4{margin:0 0 6px;font:900 .82rem var(--body,system-ui,sans-serif);letter-spacing:.04em;text-transform:uppercase;opacity:.7}
.kaNext .kaNg{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.kaNc{display:flex;align-items:center;gap:8px;padding:6px;border-radius:14px;border:2px solid var(--ink,#141414);background:var(--card,#fff);color:var(--ink,#141414);text-decoration:none;min-width:0}
.kaNc .a{flex:none;width:44px;height:44px;border-radius:10px;display:grid;place-items:center;overflow:hidden}.kaNc .a .kaArt{width:118%}
.kaArt{position:relative;display:block;flex:none;aspect-ratio:260/200}.kaArt svg{position:absolute;inset:0;width:100%;height:100%}
.kaNc span{display:flex;flex-direction:column;min-width:0}.kaNc b{font:900 .9rem var(--body,system-ui,sans-serif)}.kaNc small{font:700 .7rem var(--body,system-ui,sans-serif);opacity:.65;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.kaAcct{display:inline-grid;place-items:center;width:32px;height:32px;padding:0;margin-top:4px;border-radius:999px;border:2px solid #141414;background:#ffd23f;color:#141414;font:900 .9rem system-ui,sans-serif;cursor:pointer;box-shadow:0 2px 0 #141414}
.kaYou{position:fixed;inset:0;z-index:2000;background:rgba(10,20,35,.5);display:grid;place-items:end center}
.kaYou .sh{width:min(100%,460px);max-height:88vh;overflow:auto;box-sizing:border-box;background:var(--card,#fff);color:var(--ink,#141414);border:2px solid #141414;border-bottom:0;border-radius:24px 24px 0 0;padding:18px 18px calc(18px + env(safe-area-inset-bottom));font-family:var(--body,system-ui,sans-serif)}
/* the You sheet is a full page, not a panel over the games page */
.kaYou{display:block!important;background:var(--bg,#e6f2fd)!important;overflow:auto;-webkit-overflow-scrolling:touch}
.kaYou .sh{width:min(100%,560px)!important;max-height:none!important;min-height:100%;margin:0 auto;border:0!important;border-radius:0!important;padding-top:calc(14px + env(safe-area-inset-top,0px))!important;background:var(--bg,#e6f2fd)!important}
.kaYou .bx{background:var(--card,#fff)}
.kaYou .hd{display:flex;align-items:center;gap:12px;margin-bottom:12px}.kaYou .av{width:48px;height:48px;border-radius:50%;display:grid;place-items:center;border:2px solid #141414;font:900 1.3rem var(--body,system-ui);color:#141414;background:linear-gradient(135deg,#ff9b3d,#ff5f7e 52%,#7b61ff)}
.kaYou .hd b{font:900 1.2rem var(--body,system-ui)}.kaYou .hd small{display:block;opacity:.7;font-weight:700}.kaYou .x{margin-left:auto;border:0;background:none;color:inherit;font-size:1.3rem;cursor:pointer;min-width:44px;min-height:44px;display:grid;place-items:center}\n#kaMine>p>a,#kaChalB>p>a{display:table;margin:8px 0 0;padding:7px 14px;border:2px solid currentColor;border-radius:999px;text-decoration:none;line-height:1.2}
.kaYou .kaYt{display:flex;flex-direction:column;gap:6px;margin-top:8px}.kaYou .kaYt a{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:44px;padding:6px 10px;border:2px solid currentColor;border-radius:12px;color:inherit;text-decoration:none;font:800 .9rem var(--body,system-ui)}.kaYou .kaYt small{display:block;font:600 .75rem var(--body,system-ui);opacity:.7}.kaYou .kaYt i{font-style:normal;white-space:nowrap;background:#ffd23f;color:#141414;border-radius:999px;padding:3px 8px;font:800 .75rem var(--body,system-ui)}
.kaYou .bx{border:2px solid color-mix(in srgb,currentColor 18%,transparent);border-radius:16px;padding:12px;margin:0 0 10px}.kaYou h4{margin:0 0 6px;font:900 .8rem var(--body,system-ui);letter-spacing:.04em;text-transform:uppercase;opacity:.7}
.kaYou .row{display:flex;gap:8px}.kaYou input{flex:1;min-width:0;padding:10px 12px;border:2px solid #141414;border-radius:12px;font:inherit;font-size:1rem;background:#fff;color:#141414}
.kaYou .bt{flex:none;padding:8px 14px;border-radius:12px;border:2px solid #141414;background:#141414;color:#fff;font:900 .88rem var(--body,system-ui);cursor:pointer}.bt.dice{background:#ffd23f!important;color:#141414!important;border-color:#141414!important;padding:8px 10px}
.kaYou p{margin:6px 0 0;font-size:.85rem;line-height:1.35;opacity:.8}.kaYou .msg{min-height:1.2em;font-weight:800;opacity:1}.kaYou .ok{color:#1f8a46}.kaYou .er{color:#c0392b}
.kaYou .code{font:900 1.4rem ui-monospace,Menlo,monospace;letter-spacing:.12em}
.kaYou .st{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;text-align:center}.kaYou .st div{border-radius:12px;padding:8px 4px;background:color-mix(in srgb,currentColor 7%,transparent)}.kaYou .st b{display:block;font:900 1.2rem var(--body,system-ui)}.kaYou .st span{font:700 .7rem var(--body,system-ui);opacity:.7}
.kaFinRow{display:grid;grid-template-columns:repeat(var(--n,3),minmax(0,1fr));gap:8px;width:100%;margin:10px 0 2px}
.kaFinRow button{display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 4px;border-radius:14px;border:2px solid var(--ink,#141414);background:var(--card,#fff);color:var(--ink,#141414);font:800 .78rem var(--body,system-ui,sans-serif);cursor:pointer;min-height:0;width:auto}
.kaFinRow button i{font-style:normal;font-size:1.15rem;line-height:1.1}
.kaFinHid{display:none!important}
.kaWon,.kaLost,.kaTie{display:block!important;border-radius:14px!important;padding:9px 12px!important;margin:8px 0!important;color:#fff!important;font-weight:800!important;font-size:.84rem!important;line-height:1.3!important;opacity:1!important;text-align:center!important;border:2px solid #141414!important}
.kaWon{background:#15803d!important}.kaLost{background:#b42318!important}.kaTie{background:#475569!important}
.kaWon b,.kaLost b,.kaTie b{color:#fff!important}
.kaWon::before,.kaLost::before,.kaTie::before{display:block;font:900 1.25rem/1.15 var(--body,system-ui,sans-serif);letter-spacing:.05em;margin-bottom:3px}
.kaWon::before{content:"🏆 YOU WON"}.kaLost::before{content:"YOU LOST"}.kaTie::before{content:"TIE"}
.kaVsm{padding:5px 10px!important;margin:4px 0!important;font-size:.8rem!important}.kaVsm::before{display:none!important}
.kaFin .acts.kaA1{grid-template-columns:1fr!important}.kaFin .acts.kaA1 .btn{width:100%}
.kaFin #duCard #bDuel{display:none!important}
.doneCard .mkbtn{background:none!important;border:0!important;box-shadow:none!important;min-height:0!important;padding:2px!important;font-size:.85rem!important;text-decoration:underline;text-underline-offset:3px}
.kaPromo{margin:12px 0 4px;padding:10px;border:2px dashed var(--line,rgba(20,20,20,.25));border-radius:16px;text-align:left;width:100%;box-sizing:border-box}
.kaPromo h4{margin:0 0 8px;font:900 .74rem var(--body,system-ui,sans-serif);letter-spacing:.08em;text-transform:uppercase;opacity:.7}
.kaPromo .kaPg{display:grid;grid-template-columns:repeat(var(--pn,3),minmax(0,1fr));gap:8px}
.kaPromo a{display:flex;flex-direction:column;align-items:center;gap:4px;text-decoration:none;color:var(--ink,#141414);min-width:0}
.kaPromo a .a{width:100%;aspect-ratio:13/10;border-radius:12px;border:2px solid var(--ink,#141414);display:grid;place-items:center;overflow:hidden;box-sizing:border-box}
.kaPromo a .a .kaArt{width:100%}
.kaPromo a b{font:900 .78rem var(--body,system-ui,sans-serif);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
.kaFin{gap:6px!important;row-gap:6px!important;padding-top:14px!important;padding-bottom:14px!important}
.kaFin>*{margin-top:0!important;margin-bottom:0!important}
.kaFin h2{font-size:1.3rem!important;line-height:1.1!important}
.kaFin .eyebrow{font-size:.64rem!important}
.kaFin .big,.kaFin .cwrap .big{font-size:2.3rem!important;line-height:1!important}
.kaFin .badge{font-size:.66rem!important;padding:2px 10px!important}
.kaFin .cwrap{gap:6px!important}
.kaFin .cstats{gap:6px!important}.kaFin .cstat{padding:5px 4px!important;border-radius:10px!important}
.kaFin .cstat b{font-size:1.15rem!important;line-height:1.15!important}.kaFin .cstat span{font-size:.56rem!important}
.kaFin .btn{min-height:38px!important;padding:6px 10px!important;font-size:.88rem!important}
.kaFin .acts{gap:6px!important;margin:2px 0 0!important}
.kaFin .kaFinRow,.kaFin .kaNext,.kaFin .kaPromo,.kaFin .acts{width:100%!important;align-self:stretch!important;box-sizing:border-box}
.kaFin .kaFinRow{margin:0!important;gap:6px}
.kaFin .kaFinRow button{flex-direction:row;justify-content:center;gap:6px;padding:6px 4px;border-radius:12px;font-size:.8rem;min-height:36px}
.kaFin .kaFinRow button i{font-size:1rem}
.kaFin .kaFinRow button{gap:4px;padding:6px 2px;font-size:.76rem;white-space:nowrap;overflow:hidden}.kaFin .kaFinRow button i{font-size:.95rem;flex:none}
@media (max-width:380px){.kaFin .kaFinRow{gap:5px}.kaFin .kaFinRow button{font-size:.7rem;gap:3px}.kaFin .kaFinRow button i{font-size:.85rem}}
.kaFin #bDuel{display:none!important}
.kaFin{position:relative}.kaFin [data-a="view"]{display:none!important}
.kaRes{position:fixed;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:60;padding:10px 18px;border-radius:999px;border:2px solid #141414;background:#ffd23f;color:#141414;font:900 .9rem var(--body,system-ui,sans-serif);box-shadow:0 6px 18px rgba(0,0,0,.3);cursor:pointer}
.kaFin .kaNext{margin:4px 0 0!important}.kaFin .kaNext h4,.kaFin .kaPromo h4{margin:0 0 4px!important;font-size:.64rem!important}
.kaFin .kaNc{padding:3px 6px 3px 3px;border-radius:12px;gap:6px}.kaFin .kaNc .a{width:32px;height:32px;border-radius:8px}
.kaFin .kaNc b{font-size:.8rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.kaFin .kaNc small{font-size:.62rem}
.kaFin .kaPromo{margin:4px 0 0!important;padding:6px 8px 8px;border-radius:12px}
.kaFin .kaPromo .kaPg{gap:6px}.kaFin .kaPromo a{gap:2px}
.kaFin .kaPromo a .a{width:100%;height:40px;aspect-ratio:auto;border-radius:9px}.kaFin .kaPromo a .a .kaArt{width:62%}
.kaFin .kaPromo a b{font-size:.7rem;white-space:normal;line-height:1.1;text-align:center;overflow:visible}
.kaFin .ducard:empty,.kaFin #duelWrap:empty,.kaFin .lbwrap:empty{display:none!important}
.kaFin{position:relative}
.kaFin [data-closedone],.kaFin #bSeeBoard,.kaFin [data-r="board"],.kaFin #wNote{display:none!important}
.kaX{position:absolute;top:8px;right:8px;width:32px;height:32px;border-radius:50%;border:2px solid var(--line,rgba(20,20,20,.25));background:transparent;color:inherit;font:900 .95rem/1 var(--body,system-ui,sans-serif);cursor:pointer;display:grid;place-items:center;padding:0;min-height:0;opacity:.8;z-index:2}
.kaFin .mkbtn{background:none!important;border:0!important;box-shadow:none!important;min-height:0!important;padding:2px!important;font-size:.82rem!important;text-decoration:underline;color:inherit!important;width:auto!important;align-self:center}
.kaFin .kaPlay{border:0!important;padding:0!important;margin:6px 0 0!important}/* Play next tiles: the picture is sized by the tile's height and sits wholly inside it, so nothing is cut off on the border */.kaPromo a .a{height:48px!important;padding:3px 0;overflow:hidden}.kaPromo a .a .kaArt{display:block;width:auto!important;height:100%;aspect-ratio:13/10;max-width:94%}.kaPromo a .a .kaArt svg{display:block;width:100%;height:100%}
@media (prefers-color-scheme:dark){.kaFinRow button{border-color:#c8d3e6}.kaX{border-color:rgba(200,211,230,.5)}.kaPromo a .a{border-color:#c8d3e6}}
@media (prefers-color-scheme:dark){.kaNc{border-color:#c8d3e6}.kaYou .bt{background:#eef3fa;color:#0f1b2e;border-color:#eef3fa}}`;
  css += '.sa ul.sam a.kaSamI{display:flex!important;align-items:center;gap:10px;padding:8px 10px!important}.kaSamA{flex:none;width:52px;height:52px;border-radius:12px;border:2px solid var(--ink,#141414);display:grid;place-items:center;overflow:hidden}.kaSamA .kaArt{width:120%}.kaSamT{min-width:0}.sa ul.sam a.kaSamI:active .kaSamA{transform:scale(.94)}';
  const st = document.createElement('style'); st.id = 'kaMoreCss'; st.textContent = css; document.head.appendChild(st);
  const SEC = {secMake:'Stump a friend', secNum:'Number puzzle', secWord:'Word puzzle', secCards:'Cards & dice', secBrain:'Brain game', secTrivia:'Trivia', secArcade:'Arcade game', secSport:'Sports', secBoard:'Board game'};
  // rotate through every game over the days, skipping this one
  function rotation(n, salt){ const pool = G.filter(x => x.g !== here); if (!pool.length) return []; const out = [], start = ((DAY * 3 + (salt || 0)) % pool.length + pool.length) % pool.length;
    for (let i = 0; i < pool.length && out.length < n; i++) out.push(pool[(start + i) % pool.length]); return out; }

  /* ---------- game pages: "More games" pill ---------- */
  function morePill(){ if (onHub || /[?&]from=you\b/.test(location.search)) return;
    const a = document.querySelector('a#bMore, a.hubBtn.hubLink[aria-label="More games"]'); if (!a || a.classList.contains('kaMorePill')) return;
    const three = rotation(3);
    a.classList.add('kaMorePill');
    a.innerHTML = `<span class="kmI" aria-hidden="true">${three.map(x => `<i style="background:${esc(x.bg)}">${x.svg}</i>`).join('')}</span><span>All games</span>`;
    a.addEventListener('click', () => track('more_games_pill', { from: here }));
  }

  /* ---------- game pages: "Try next" on the win screen ---------- */
  function picks(){ const me = byId[here], out = [];
    try { if (window.KD5 && KD5.GAMES.includes(here)) { const s = KD5.state(); if (s.next && s.next.g !== here) out.push(byId[s.next.g]); } } catch(e){}
    const fw = me ? me.t.split(' ')[0] : '', same = G.filter(x => me && x.s === me.s && x.g !== here && !out.includes(x) && x.t.split(' ')[0] !== fw && !FAMG.includes(x.g)), other = G.filter(x => (!me || x.s !== me.s) && x.g !== here && !out.includes(x) && !FAMG.includes(x.g));
    if (same.length && !out.length) out.push(same[DAY % same.length]);
    if (other.length) while (out.length < 2) { const x = other[(DAY * 7 + out.length) % other.length]; if (out.includes(x)) break; out.push(x); }
    return out.filter(Boolean).slice(0, 2); }
  function tryNext(){ if (onHub) return;
    const hosts = [];
    const mw = document.querySelector('#mWin.on .sheet'); if (mw) hosts.push(mw);
    const rv = document.querySelector('.kaRevM .sheet'); if (rv) hosts.push(rv);
    const dn = document.getElementById('done'); if (dn && !dn.hidden && dn.getClientRects().length) hosts.push(dn);
    const lw = document.getElementById('lbWrap'); if (lw && lw.parentElement && lw.parentElement.offsetParent) hosts.push(lw.parentElement);
    hosts.forEach(h => { if (h.id === 'done') h = h.querySelector('.doneCard') || h; if (h.querySelector('.kaNext,.kaPlay') || h.classList.contains('kaFin')) return; const p = picks(); if (!p.length) return;
      const d = document.createElement('div'); d.className = 'kaNext';
      d.innerHTML = '<h4>Try next</h4><div class="kaNg">' + p.map(x => `<a class="kaNc" href="/${x.g}/"><i class="a" style="background:${esc(x.bg)}">${x.svg}</i><span><b>${esc(x.t)}</b><small>${SEC[x.s] || ''}</small></span></a>`).join('') + '</div>';
      d.querySelectorAll('.kaNc').forEach(a => a.addEventListener('click', () => track('try_next', { from: here, to: a.getAttribute('href') })));
      const acts = [...h.children].find(c => c.classList && c.classList.contains('acts'));
      if (acts) h.insertBefore(d, acts.nextSibling); else h.appendChild(d); }); }



  /* ---------- game pages: card after Reveal (Dec 2026) ----------
     Base games only showed a toast on Reveal. Now a finish card opens in the same layout:
     "Next level" (or "Play another game"), "See the board", Home, then Try next + the family promo (Tally and LineUp). */
  let revAt = 0, revShown = '';
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#bReveal')) revAt = Date.now(); }, true);
  const gameHook = () => window.__game || window.__ripple || window.__tilt || window.__trace || null;
  const LVN = { easy: 'Easy', medium: 'Medium', hard: 'Hard', insane: 'Insane', expert: 'Expert' };
  const lvName = l => (l && (l.label || l.name || LVN[l.n] || (l.n ? l.n[0].toUpperCase() + l.n.slice(1) : ''))) || '';
  function revNext(H){ const cur = H.S.lv, D = H.DAY;
    const k = Object.keys(localStorage).find(k => k.endsWith('-' + D + '-' + cur.n) && /"st":"rev"/.test(localStorage.getItem(k) || ''));
    if (!k) return null; const pre = k.slice(0, k.length - (D + '-' + cur.n).length);
    const idx = H.LV.indexOf(cur);
    for (let i = 1; i < H.LV.length; i++){ const c = H.LV[(idx + i) % H.LV.length]; let st = 'new';
      try { const o = JSON.parse(localStorage.getItem(pre + D + '-' + c.n) || 'null'); if (o && o.st) st = o.st; } catch(e){}
      if (st !== 'done' && st !== 'rev') return c; }
    return null; }
  function revCard(){ if (onHub || !revAt || Date.now() - revAt > 4000) return;
    const H = gameHook(); if (!H || !H.S || H.S.st !== 'rev' || !H.S.lv) return;
    const key = H.DAY + '-' + H.S.lv.n; if (revShown === key) return; revShown = key; revAt = 0;
    const nx = revNext(H), me = byId[here];
    const m = document.createElement('div'); m.className = 'modal on kaRevM';
    m.innerHTML = `<div class="sheet center"><div class="eyebrow">${esc(lvName(H.S.lv))} · Solution revealed</div>
      <h2>${nx ? 'Ready for a fresh one?' : 'That’s today’s set'}</h2>
      <p class="sent">${nx ? 'Take what you just saw into the next level.' : 'New puzzles tomorrow. Try another game meanwhile.'}</p>
      <div class="acts kaA1">${nx ? `<button class="btn primary" type="button" data-r="next">Next: ${esc(lvName(nx))} →</button>` : ''}<button class="btn" type="button" data-r="board">See the board</button></div>
      <div class="kaFinRow" style="--n:1"><button type="button" data-r="home"><i>🏠</i>Home</button></div></div>`;
    const close = () => m.remove();
    m.addEventListener('click', e => { if (e.target === m) close(); });
    m.querySelector('[data-r="board"]').onclick = () => { track('rev_board', { from: here }); close(); };
    m.querySelector('[data-r="home"]').onclick = () => { track('rev_home', { from: here }); close(); const b = document.getElementById('bBack'); if (b) b.click(); else location.href = '/games/'; };
    const nb = m.querySelector('[data-r="next"]'); if (nb) nb.onclick = () => { track('rev_next', { from: here, to: nx.n }); close(); try { H.openLevel(nx); } catch(e){} };
    document.body.appendChild(m);
    const sh = m.querySelector('.sheet'); sh.classList.add('kaFin');
    const t = document.getElementById('toast'); if (t){ t.classList.remove('on', 'show'); t.textContent = ''; }
    track('rev_card', { from: here, next: nx ? nx.n : '' }); }

  /* ---------- game pages: tidy finish card (Dec 2026) ----------
     One main next-step button, then a compact Share · Challenge · Home row (proxies that click the
     game's own buttons), "Try next", and the ad slot. While ads are off the slot shows our own promo:
     the Tally and LineUp families (see family()). */
  const vis = el => !!(el && el.getClientRects().length && getComputedStyle(el).display !== 'none');
  function finHosts(){ const out = [];
    const mw = document.querySelector('#mWin.on .sheet'); if (mw) out.push(mw);
    const rv = document.querySelector('.kaRevM .sheet'); if (rv) out.push(rv);
    document.querySelectorAll('.doneOverlay .doneCard').forEach(d => { if (vis(d)) out.push(d); });
    return out; }
  /* Both families share the slot. On a family game: its siblings plus one game from the other family.
     Anywhere else: two from each, rotating by day so every game gets a turn. */
  const TALLY = ['tally', 'overlap', 'slide', 'slideduel'], LINEUP = ['lineup', 'lineuprun', 'lineupduel', 'lineup/levels'], FAMG = TALLY.concat(LINEUP);
  if (byId.lineup && !byId['lineup/levels']) byId['lineup/levels'] = Object.assign({}, byId.lineup, { g: 'lineup/levels', t: 'LineUp Levels', f: 'hue-rotate(70deg)' });   // no card of its own: LineUp's art, tinted
  const hereF = location.pathname.indexOf('/lineup/levels') === 0 ? 'lineup/levels' : here;
  function family(){ const tn = picks().map(x => x && x.g), ok = g => g !== hereF && byId[g] && !tn.includes(g);
    const T = TALLY.filter(ok), L = LINEUP.filter(ok), rot = (a, n) => a.map((_, i) => a[(DAY + i) % a.length]).slice(0, Math.max(0, n));
    const inT = TALLY.includes(hereF), inL = LINEUP.includes(hereF);
    const ids = inT ? T.concat(rot(L, 4 - T.length)) : inL ? L.concat(rot(T, 4 - L.length)) : rot(T, 2).concat(rot(L, 2));
    return { t: inT ? 'More Tally · Try LineUp' : inL ? 'More LineUp · Try Tally' : 'Try Tally and LineUp', list: ids.map(g => byId[g]) }; }
  function promo(h){ if (h.querySelector('.kaPromo')) return;
    if (document.querySelector('script[src*="adsbygoogle"]')) return;   // real ads are on: leave the slot to them
    const f = family(); if (!f.list.length) return;
    const d = document.createElement('div'); d.className = 'kaPromo'; d.style.setProperty('--pn', f.list.length);
    d.innerHTML = '<h4>' + esc(f.t) + '</h4><div class="kaPg">' + f.list.map(x => `<a href="/${x.g}/"><i class="a" style="background:${esc(x.bg)}${x.f ? ';filter:' + x.f : ''}">${x.svg}</i><b>${esc(x.t)}</b></a>`).join('') + '</div>';
    d.querySelectorAll('a').forEach(a => a.addEventListener('click', () => track('house_promo', { from: here, to: a.getAttribute('href') })));
    const slot = h.querySelector('.ad,.adslot,.wad,.dad');
    if (slot && !slot.children.length){ slot.after(d); } else h.appendChild(d); }
  /* One "Play next" row in place of Try next + the family promo (Troy, Dec 23: the card was too busy):
     two related games, then one from each family while ads are off. */
  function playNext(h){ if (h.querySelector('.kaPlay')) return; h.querySelectorAll('.kaNext,.kaPromo').forEach(e => e.remove());
    const ads = !!document.querySelector('script[src*="adsbygoogle"]'), p = picks(), tn = p.map(x => x.g), ok = g => g !== hereF && byId[g] && !tn.includes(g);
    const T = TALLY.filter(ok), L = LINEUP.filter(ok), one = a => a.length ? [a[DAY % a.length]] : [];
    const fam = ads ? [] : (LINEUP.includes(hereF) ? one(L).concat(one(T)) : one(T).concat(one(L))).map(g => byId[g]);
    const list = p.map(x => [x, 'try_next']).concat(fam.map(x => [x, 'house_promo'])); if (!list.length) return;
    const d = document.createElement('div'); d.className = 'kaPromo kaPlay'; d.style.setProperty('--pn', list.length);
    d.innerHTML = '<h4>Play next</h4><div class="kaPg">' + list.map(([x]) => `<a href="/${x.g}/"><i class="a" style="background:${esc(x.bg)}${x.f ? ';filter:' + x.f : ''}">${x.svg}</i><b>${esc(x.t)}</b></a>`).join('') + '</div>';
    d.querySelectorAll('a').forEach((a, i) => a.addEventListener('click', () => track(list[i][1], { from: here, to: a.getAttribute('href') })));
    h.appendChild(d); }
  const LOOK = '[data-closedone],#bSeeBoard,[data-r="board"],[data-a="view"]';
  function finCard(h){ h.classList.add('kaFin');
    /* every finish card gets a ✕ (Troy, Dec 28: Sixes had none). It presses the game's own "see the board" button when
       there is one; otherwise it closes the card, and a "See result" pill brings it back. */
    if (![...h.children].some(c => c.classList && c.classList.contains('kaX'))){ const x = document.createElement('button'); x.type = 'button'; x.className = 'kaX'; x.setAttribute('aria-label', 'Close and see the board'); x.textContent = '✕';
      x.onclick = () => { const l = h.querySelector(LOOK); track('fin_close', { from: here }); const m = h.closest('.modal'); if (l) { l.click(); if (m) setTimeout(() => { if (!m.classList.contains('on')) { pillFor = m; resPill(); } }, 60); return; } if (m) { m.classList.remove('on'); pillFor = m; resPill(); } }; h.appendChild(x); }
    const acts = [...h.querySelectorAll('.acts')].find(a => a.querySelector('button')); if (!acts) { playNext(h); return; }
    const by = sel => h.querySelector(sel);
    const share = by('#bShare') || acts.querySelector('[data-a="share"]');
    const pageHome = h.classList.contains('doneCard') && !acts.querySelector('[data-a="home"]') ? document.getElementById('btnHome') : null;   /* Split and Balance: Home lives in the page header */
    const home = by('#bWHome') || pageHome;
    const duel = here === 'slideduel' ? null : (by('#bDuel') || acts.querySelector('[data-a="duel"]'));
    const next = by('#bNext');
    const items = [];
    if (share) items.push(['📤', 'Share', share]);
    if (duel) items.push(['🎯', 'Challenge', duel]);
    const again = by('#bWAgain'); if (again && !again.hidden) items.push(['🔁', 'Practice', again]);
    if (home) items.push(['🏠', 'Home', home]);
    const sig = items.map(x => x[1]).join(',');
    let row = h.querySelector('.kaFinRow');
    if (items.length && (!row || row.dataset.sig !== sig)){
      if (row) row.remove(); row = document.createElement('div'); row.className = 'kaFinRow'; row.dataset.sig = sig; row.style.setProperty('--n', items.length);
      items.forEach(([ic, t]) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = '<i>' + ic + '</i>' + t;
        b.onclick = () => { const o = t === 'Share' ? (by('#bShare') || h.querySelector('[data-a="share"]')) : t === 'Home' ? (by('#bWHome') || document.getElementById('btnHome')) : t === 'Practice' ? by('#bWAgain') : (by('#bDuel') || h.querySelector('[data-a="duel"]'));
          track('fin_' + t.toLowerCase(), { from: here }); if (!o) return; o.click();
          if (t === 'Share') [120, 700].forEach(ms => setTimeout(() => { const l = String(o.textContent || '').trim(); if (l && !/^share$/i.test(l) && l.length < 30){ b.innerHTML = '<i>✅</i>' + esc(l); setTimeout(() => { b.innerHTML = '<i>' + ic + '</i>' + t; }, 2200); } }, ms)); };
        row.appendChild(b); });
      acts.after(row); }
    { const fr = h.querySelector('.kaFinRow'); if (fr && acts.nextElementSibling !== fr) acts.after(fr); }
    items.forEach(x => { if (x[2].id !== 'bDuel' && x[2].id !== 'btnHome') x[2].classList.add('kaFinHid'); });
    if (next){ next.classList.add('primary'); if (share) share.classList.remove('primary'); }
    acts.classList.add('kaA1');
    if (![...acts.children].some(vis)) acts.classList.add('kaFinHid'); else acts.classList.remove('kaFinHid');
    playNext(h); }
  /* after the finish card is closed on a finished level, a small pill reopens it (games with their own Result button don't need it) */
  let pillFor = null;   // set when the ✕ closed a card on a page that gives no other sign the level is finished
  function resPill(){ if (onHub) return; const m = document.getElementById('mWin'), old = document.getElementById('kaRes');
    const br = document.getElementById('bRes'), hasRes = !!(br && !br.hidden && br.getClientRects().length), home = document.body.classList.contains('welcoming');
    if (home || (m && m.classList.contains('on'))) pillFor = null;
    const H = gameHook(), done = (H && H.S && H.S.st === 'done') || (!H && pillFor === m);
    const want = !!(m && !m.classList.contains('on') && m.querySelector('.sheet.kaFin') && !hasRes && done && !home && !document.querySelector('.modal.on,.kaRevM'));
    if (!want) { if (old) old.remove(); return; } if (old) return;
    const b = document.createElement('button'); b.type = 'button'; b.id = 'kaRes'; b.className = 'kaRes'; b.textContent = '🏁 See result';
    b.onclick = () => { track('fin_reopen', { from: here }); b.remove(); m.classList.add('on'); }; document.body.appendChild(b); }
  function fin(){ if (onHub) return; finHosts().forEach(h => { try { finCard(h); } catch(e){} }); }

  /* ---------- hub: account button and "You" sheet ---------- */
  function initial(){ const n = String(ls.get('hd-name') || '').trim(); return n ? esc(n.charAt(0).toUpperCase()) : '👤'; }
  function acctButton(){ if (!onHub) return; const pre = document.getElementById('kaAcct'); if (pre) { if (!pre.__ka) { pre.__ka = 1; pre.innerHTML = initial(); pre.onclick = openYou; const hy0 = () => { if (location.hash === '#you') { history.replaceState(null, '', location.pathname + location.search); openYou(); } }; addEventListener('hashchange', hy0); hy0(); } return; }
    const share = document.querySelector('.kaShare'); if (!share) return;
    const b = document.createElement('button'); b.type = 'button'; b.id = 'kaAcct'; b.className = 'kaAcct'; b.setAttribute('aria-label', 'You: your name and player code'); b.title = 'You';
    b.innerHTML = initial(); b.onclick = openYou; share.parentNode.insertBefore(b, share);
    const hy = () => { if (location.hash === '#you') { history.replaceState(null, '', location.pathname + location.search); openYou(); } }; addEventListener('hashchange', hy); hy(); }
  function stats(){ let d5 = { streak: 0, best: 0 }; try { if (window.KD5) d5 = KD5.state(); } catch(e){}
    const played = document.querySelectorAll('a.game .lvls i.done').length ? [...document.querySelectorAll('a.game')].filter(a => a.querySelector('.lvls i.done')).length : 0;
    const sent = (ls.get('du-mycodes') || []).length;
    return { d5: d5.streak || 0, best: d5.best || 0, played, sent }; }
  function chalTxt(){ const c = window.kaChal; if (!c || !c.total) return 'Race a friend on any game: same puzzle, best result wins.';
    return c.turn ? `${c.turn} waiting on you.` : `${c.total} from the last 7 days, with results.`; }
  window.kaOpenYou = function(){ openYou(); };
  function openYou(){ track('you_open'); const old = document.getElementById('kaYou'); if (old) old.remove();
    const name = String(ls.get('hd-name') || ''), s = stats();
    const m = document.createElement('div'); m.id = 'kaYou'; m.className = 'kaYou';
    m.innerHTML = `<div class="sh" role="dialog" aria-modal="true" aria-labelledby="kaYouT">
  <div class="hd"><div class="av">${initial()}</div><div><b id="kaYouT">${name ? esc(name) : 'You'}</b><small>${name ? 'Your player name' : 'Pick a name to get started'}</small></div><button class="x" type="button" aria-label="Close">✕</button></div>
  <div class="bx"><h4>Your streaks</h4><div class="st"><div><b>🔥 ${s.d5}</b><span>Puzzle 5 streak</span></div><div><b>${s.best}</b><span>Best streak</span></div><div><b>${s.played}</b><span>Played today</span></div></div>${s.sent ? `<p>You’ve sent ${s.sent} challenge${s.sent === 1 ? '' : 's'}.</p>` : ''}</div>
  <div class="bx" id="kaMine"><h4>✏️ Your puzzles &amp; games</h4><p>${(localStorage.getItem('ka-make-sent')||localStorage.getItem('ka-vs')) ? 'Games with friends and the puzzles you sent, all in one place.' : 'Make a puzzle for a friend, or play one in turns.'} <a href="/make/?from=you${(localStorage.getItem('ka-make-sent')||localStorage.getItem('ka-vs')) ? '#mine' : ''}" style="color:inherit;font-weight:800">${(localStorage.getItem('ka-make-sent')||localStorage.getItem('ka-vs')) ? 'Open ›' : 'Make or play ›'}</a></p><p id="kaMineN" hidden></p></div>
  <div class="bx" id="kaChalB"><h4>🎯 Your challenges</h4><p>${chalTxt()} <a href="/games/#challenges" id="kaChalO" style="color:inherit;font-weight:800">${(window.kaChal&&window.kaChal.total)?'Open ›':'See how ›'}</a></p></div>
  <div class="bx"><h4>Your name</h4><form class="row" id="kaNameF"><input id="kaNameI" maxlength="16" placeholder="Your name" autocomplete="off" value="${esc(name)}"><button class="bt dice" type="button" id="kaNameR" aria-label="Pick a new random name">🎲</button><button class="bt" type="submit">Save</button></form>
    <p>We picked a fun name for you, so you never have to share personal info. Change it any time, or tap 🎲 for another. Friends see it on your challenges, and your scores are saved under it.</p><p class="msg" id="kaNameM"></p></div>
  <div class="bx"><h4>Your player code</h4><div id="kaCode"><p>${name ? 'Loading…' : 'You get a code after your first solve with a name.'}</p></div>
    <form class="row" id="kaLinkF" style="margin-top:8px"><input id="kaLinkI" maxlength="8" placeholder="Have a code? Link this device" autocomplete="off" autocapitalize="characters"><button class="bt" type="submit">Link</button></form><p class="msg" id="kaLinkM"></p></div>
</div>`;
    document.body.appendChild(m); document.body.style.overflow = 'hidden'; document.documentElement.classList.remove('kaboot');
    const close = () => { m.remove(); document.body.style.overflow = ''; const b = document.getElementById('kaAcct'); if (b) b.innerHTML = initial(); };
    m.addEventListener('click', e => { if (e.target === m || e.target.closest('.x')) close(); });
    /* other2: streaks and Played today also count games finished on this player's other linked devices */
    try { let pid = localStorage.getItem('hd-pid') || ''; if (pid.charAt(0) === '"') pid = JSON.parse(pid);
      if (pid) fetch('https://azdlmhgpjdasrcuoboia.supabase.co/rest/v1/rpc/my_days', { method: 'POST', headers: { apikey: 'sb_publishable_91Slzmuf7Tqwyun2PXTjDg_wrfoVTGv', Authorization: 'Bearer sb_publishable_91Slzmuf7Tqwyun2PXTjDg_wrfoVTGv', 'Content-Type': 'application/json' }, body: JSON.stringify({ p_pid: pid }) })
        .then(r => r.ok ? r.json() : []).then(L => { const bs = m.querySelectorAll('.st b'); if (!Array.isArray(L) || !L.length || bs.length < 3) return;
          const n = new Date(), D = Math.round((Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) - Date.UTC(2026, 11, 6)) / 864e5);
          const by = {}; L.forEach(x => { if (x && x.g) (by[x.day] = by[x.day] || new Set()).add(x.g); });
          let five = ['tally', 'slideduel', 'balance', 'split', 'sixes']; try { const r = KD5.state().rows.map(x => x.g); if (r.length === 5) five = r; } catch(e){}
          const full = d => !!by[d] && five.every(g => by[d].has(g));
          let cur = 0; for (let d = full(D) ? D : D - 1; full(d); d--) cur++;
          let best = 0, run = 0; for (let d = D - 40; d <= D; d++) { run = full(d) ? run + 1 : 0; if (run > best) best = run; }
          const s0 = stats(), today = by[D] ? by[D].size : 0;
          bs[0].textContent = '🔥 ' + Math.max(s0.d5, cur); bs[1].textContent = Math.max(s0.best, best, cur); bs[2].textContent = Math.max(s0.played, today); }).catch(() => {}); } catch(e){}
    { const wire = () => { const o = document.getElementById('kaChalO'); if (o && window.kaChal) o.addEventListener('click', e => { e.preventDefault(); track('you_challenges'); window.kaChal.open(); }); }; wire();
      /* the list can grow a moment later (challenges from this player's other devices), so keep this box in step for a few seconds */
      if (window.kaChal) { let was = window.kaChal.total || 0, n = 0; const iv = setInterval(() => { const bx = document.querySelector('#kaChalB p'); if (!bx || ++n > 24) return clearInterval(iv);
        const now = window.kaChal.total || 0; if (now === was) return; was = now; bx.innerHTML = `${chalTxt()} <a href="/games/#challenges" id="kaChalO" style="color:inherit;font-weight:800">${now ? 'Open ›' : 'See how ›'}</a>`; wire(); }, 500); } }
    document.addEventListener('keydown', function k(e){ if (e.key === 'Escape'){ close(); document.removeEventListener('keydown', k); } });
    if (localStorage.getItem('ka-vs')) { try { let pid = localStorage.getItem('hd-pid') || ''; if (pid.charAt(0) === '"') pid = JSON.parse(pid);
      const K = 'sb_publishable_91Slzmuf7Tqwyun2PXTjDg_wrfoVTGv';
      if (pid) fetch('https://azdlmhgpjdasrcuoboia.supabase.co/rest/v1/rpc/vs_mine', { method: 'POST', headers: { apikey: K, Authorization: 'Bearer ' + K, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_pid: pid }) })
        .then(r => r.ok ? r.json() : []).then(l => { const e = document.getElementById('kaMineN'); if (!e || !Array.isArray(l) || !l.length) return;
          const t = l.filter(g => g.myturn).length, a = l.filter(g => g.status === 'play').length;
          e.hidden = false; e.innerHTML = (t ? `<b>🆚 ${t} game${t === 1 ? '' : 's'} waiting on you.</b> ` : '') + `${a} game${a === 1 ? '' : 's'} in play, ${l.length - a} finished.`;
          /* the top 3 games waiting on you, each opens its game */
          const NM = { duel: ['⚔️', 'Tally Duel', '/slideduel/?m='], showdown: ['🔠', 'LineUp Duel', '/make/?m='], rally: ['🎲', 'Tally Rally', '/make/?m='], volley: ['🏓', 'LineUp Volley', '/make/?m='] };
          const ws = l.filter(g => g.myturn).slice(0, 3); if (!ws.length) return;
          const box = document.createElement('div'); box.className = 'kaYt';
          box.innerHTML = ws.map(g => { const n = NM[g.game] || ['🆚', 'Game', '/make/?m='], opp = esc((g.me === 1 ? g.n2 : g.n1) || 'a friend'), ms = g.me === 1 ? g.s1 : g.s2, os = g.me === 1 ? g.s2 : g.s1;
            return `<a href="${n[2]}${encodeURIComponent(g.code)}"><span>${n[0]} vs ${opp}<small>${n[1]} · ${ms}–${os}</small></span><i>Your turn ›</i></a>`; }).join('');
          e.after(box); }).catch(() => {});
    } catch(e){} }
    const P = window.kaPlayer;
    const loadCode = () => { if (!P) return; P.me().then(r => { const c = document.getElementById('kaCode'); if (!c) return;
        c.innerHTML = r && r.code ? `<div class="code">${esc(r.code)}</div><p>Use this code to link your phone and computer${r.devices > 1 ? ` (linked on ${r.devices} devices)` : ''}. Keep it private.</p>` : '<p>You get a code after your first solve with a name.</p>'; })
      .catch(() => { const c = document.getElementById('kaCode'); if (c) c.innerHTML = '<p>Could not load your code right now.</p>'; }); };
    if (name) loadCode();
    document.getElementById('kaNameF').onsubmit = async e => { e.preventDefault(); const msg = document.getElementById('kaNameM');
      const v = String(document.getElementById('kaNameI').value || '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16);
      if (!v){ msg.className = 'msg er'; msg.textContent = 'Type a name first.'; return; }
      if (P && P.set){ try { await P.set(v); } catch(err){ msg.className = 'msg er'; msg.textContent = /taken/i.test(err.message) ? 'That name is taken. Try another, or link your code below.' : (err.message || 'Could not save right now.'); return; } }
      else if (P && P.free){ try { const ok = await P.free(v); if (ok === false){ msg.className = 'msg er'; msg.textContent = 'That name is taken. Try another, or link your code below.'; return; } } catch(err){} }
      ls.set('hd-name', v); msg.className = 'msg ok'; msg.textContent = 'Saved.'; track('you_name'); loadCode();
      const t = document.getElementById('kaYouT'); if (t) t.textContent = v; const av = m.querySelector('.av'); if (av) av.textContent = v.charAt(0).toUpperCase(); };
    document.getElementById('kaNameR').onclick = async () => { const b = document.getElementById('kaNameR'), i = document.getElementById('kaNameI'); b.disabled = true;
      try { const n = P && P.suggest ? await P.suggest() : ''; if (n){ i.value = n; const msg = document.getElementById('kaNameM'); msg.className = 'msg'; msg.textContent = 'Like it? Tap Save.'; } } catch(err){} b.disabled = false; track('you_dice'); };
    if (!name && window.kaEnsureName) window.kaEnsureName().then(n => { const i = document.getElementById('kaNameI'); if (n && i && !i.value){ i.value = n; const t = document.getElementById('kaYouT'); if (t) t.textContent = n; const sm = m.querySelector('.hd small'); if (sm) sm.textContent = 'Your player name'; const av = m.querySelector('.av'); if (av) av.textContent = String(n).charAt(0).toUpperCase(); loadCode(); } });
    document.getElementById('kaLinkF').onsubmit = async e => { e.preventDefault(); const msg = document.getElementById('kaLinkM'), code = String(document.getElementById('kaLinkI').value || '').trim().toUpperCase();
      if (!/^[A-Z0-9]{4,8}$/.test(code)){ msg.className = 'msg er'; msg.textContent = 'Codes are letters and numbers.'; return; }
      if (!P){ msg.className = 'msg er'; msg.textContent = 'Linking is not available right now.'; return; }
      msg.className = 'msg'; msg.textContent = 'Linking…';
      try { const n = await P.link(code); if (!n) throw new Error('That code did not work.'); msg.className = 'msg ok'; msg.textContent = `Linked! You’re ${n} on this device now.`; track('you_link'); loadCode(); { const av = m.querySelector('.av'); if (av) av.textContent = String(n).charAt(0).toUpperCase(); }
        const t = document.getElementById('kaYouT'); if (t) t.textContent = n; const i = document.getElementById('kaNameI'); if (i) i.value = n; }
      catch(err){ msg.className = 'msg er'; msg.textContent = (err && err.message) || 'That code did not work.'; } }; }

  /* game pages: "More free daily puzzles" (below the fold) gets each game's picture (Dec 21) */
  function samIcons(){ if (onHub) return; document.querySelectorAll('.sa ul.sam a:not(.kaSamI)').forEach(a => { const m = (a.getAttribute('href') || '').match(/kiwisart\.com\/([a-z0-9]+)\/?|^\/([a-z0-9]+)\//); const id = m && (m[1] || m[2]), x = id && byId[id];
      a.classList.add('kaSamI'); if (!x) return; const box = document.createElement('div'); box.className = 'kaSamT'; while (a.firstChild) box.appendChild(a.firstChild);
      const ic = document.createElement('span'); ic.className = 'kaSamA'; ic.setAttribute('aria-hidden', 'true'); ic.style.background = x.bg; ic.innerHTML = x.svg; a.appendChild(ic); a.appendChild(box); }); }
  /* kaverdict1: make a challenge result unmistakable. Every challenge kit writes its result as a line of text;
     this reads that line and paints it as a green YOU WON, red YOU LOST or grey TIE banner. */
  function vdOf(t){ t = String(t || '').replace(/^\s*🎯\s*/, '').trim();
    if (/\(you won\)|you won by|^🏆 You\b|^🏆 Same time; you/i.test(t)) return 'won';
    if (/\(beat you\)|\bwins:|was [\d:]+ faster|Same time; .+ used fewer hints/i.test(t) && !/^🏆 You\b/.test(t)) return 'lost';
    if (/^🏆 (?!You\b)/.test(t) && /(^|· )You /.test(t)) return 'lost';
    if (/^1\. (?!You\b)/.test(t) && /\d\. You /.test(t)) return 'lost';
    if (/\(tie\)|dead heat/i.test(t)) return 'tie';
    return ''; }
  function verdicts(){ if (onHub) return;
    document.querySelectorAll('.ducard .res,.ducard .rep,.duelres,#raceLine').forEach(el => { const v = vdOf(el.textContent), sm = !!el.closest('#duReplies');
      [['kaWon','won'],['kaLost','lost'],['kaTie','tie']].forEach(x => { const on = v === x[1]; if (el.classList.contains(x[0]) !== on) el.classList.toggle(x[0], on); });
      if (el.classList.contains('kaVsm') !== (sm && !!v)) el.classList.toggle('kaVsm', sm && !!v); }); }
  /* kagroup1: one challenge link sent to several people is a group challenge. Each kit marks its result card with
     el._grp = {t: runs table, g: game, code(): the link's code, run(): my run code, fmt(row), key?(row)}; with three or
     more players this draws who is in front, where you rank and the full standings. */
  const GRP = { U: 'https://azdlmhgpjdasrcuoboia.supabase.co/rest/v1/', K: 'sb_publishable_91Slzmuf7Tqwyun2PXTjDg_wrfoVTGv', c: {}, open: {} };
  const gEsc = x => String(x == null ? '' : x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const gOrd = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
  function gKey(r){ return [r.balls != null ? r.balls : r.putts != null ? r.putts : 0, r.secs != null ? +r.secs : 9e9, r.hints || 0]; }
  function gCmp(key){ return (a, b) => { const x = key(a), y = key(b); for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; }; }
  function gLoad(g, code, my){ const c = GRP.c[code], age = c ? Date.now() - c.at : 0;
    /* my own result is posted a moment after the card opens: look again every few seconds until it shows up */
    const waitMe = c && my && c.rows && !c.rows.some(r => r.code === my) && (c.tries || 0) < 8;
    if (c && (c.busy || (waitMe ? age < 3500 : age < 30000))) return;
    GRP.c[code] = { at: Date.now(), busy: 1, rows: c ? c.rows : null, tries: waitMe ? (c.tries || 0) + 1 : 0 };
    const sel = g.t === 'sticky_runs' ? 'code,name,balls,secs,tl,vs' : g.t === 'split_runs' ? 'code,name,secs,hints,vs' : 'code,name,secs,hints,putts,vs';
    const q = encodeURIComponent(code);
    fetch(GRP.U + g.t + '?select=' + sel + (g.t === 'game_runs' && g.g ? '&game=eq.' + encodeURIComponent(g.g) : '') + '&or=(vs.eq.' + q + ',code.eq.' + q + ')&limit=60', { headers: { apikey: GRP.K, Authorization: 'Bearer ' + GRP.K } })
      .then(r => r.ok ? r.json() : null).then(j => { const t = GRP.c[code].tries; GRP.c[code] = { at: Date.now(), rows: Array.isArray(j) ? j : (c ? c.rows : null), tries: t }; groups(); })
      .catch(() => { const t = GRP.c[code].tries; GRP.c[code] = { at: Date.now(), rows: c ? c.rows : null, tries: t }; }); }
  function gDraw(el, g, code, rows){ const old = el.querySelector(':scope > .kaGrp');
    const seen = {}; rows = (rows || []).filter(r => r && r.code && !seen[r.code] && (seen[r.code] = 1));
    if (rows.length < 3){ if (old) old.remove(); el.classList.remove('kaGrpOn'); return; }
    const key = g.key || gKey, cmp = gCmp(key), all = rows.slice().sort(cmp), my = (() => { try { return g.run ? g.run() : null; } catch(e){ return null; } })();
    const rank = r => 1 + all.filter(x => cmp(x, r) < 0).length, me = all.find(r => my && r.code === my), n = all.length, lead = all[0];
    const sc = r => { try { const v = String(g.fmt ? g.fmt(r) : ''); return /null|undefined|NaN/.test(v) ? '' : v; } catch(e){ return ''; } };
    const mr = me ? rank(me) : 0, tied = me ? all.filter(x => cmp(x, me) === 0).length > 1 : false;
    const head = me ? (mr === 1 ? (tied ? '🏆 You’re tied for 1st of ' + n : '🏆 You’re 1st of ' + n) : 'You’re ' + (tied ? 'tied ' : '') + gOrd(mr) + ' of ' + n) : n + ' players so far';
    const sub = me && mr === 1 ? 'You’re in front. It stays open until midnight.' : '🏆 ' + gEsc(lead.name) + ' is in front' + (sc(lead) ? ' with ' + gEsc(sc(lead)) : '') + '.';
    const full = !!GRP.open[code], top = full ? all : all.slice(0, 3), show = top.slice(); if (!full && me && !top.includes(me)) show.push(me);
    const li = r => '<li class="' + (r === me ? 'me' : '') + '"><span>' + rank(r) + '</span><b>' + (r === me ? 'You' : gEsc(r.name)) + '</b><i>' + gEsc(sc(r)) + '</i></li>';
    const html = '<p class="kaGrpH">👥 Group challenge · ' + n + ' players</p><p class="kaGrpV ' + (me ? (mr === 1 ? 'won' : 'mid') : 'none') + '">' + head + '</p><p class="kaGrpS">' + sub + '</p><ol class="kaGrpL">' + show.map(li).join('') + '</ol>' +
      (n > show.length || full ? '<button type="button" class="kaGrpB">' + (full ? 'Show fewer' : 'See all ' + n) + '</button>' : '');
    let b = old; if (!b){ b = document.createElement('div'); b.className = 'kaGrp'; el.insertBefore(b, el.firstChild); }
    if (b._h !== html){ b._h = html; b.innerHTML = html; const t = b.querySelector('.kaGrpB'); if (t) t.onclick = e => { e.preventDefault(); e.stopPropagation(); GRP.open[code] = !GRP.open[code]; groups(); }; }
    if (b !== el.firstChild) el.insertBefore(b, el.firstChild);
    el.classList.add('kaGrpOn'); }
  function groups(){ if (onHub) return;
    document.querySelectorAll('.ducard,#duelWrap,.skduelc').forEach(el => { const g = el._grp; if (!g) return; let code = null; try { code = typeof g.code === 'function' ? g.code() : g.code; } catch(e){}
      if (!code || !/^[A-Za-z0-9]{6,16}$/.test(code)){ const o = el.querySelector(':scope > .kaGrp'); if (o) o.remove(); el.classList.remove('kaGrpOn'); return; }
      let my = null; try { my = g.run ? g.run() : null; } catch(e){} gLoad(g, code, typeof my === 'string' && my.length >= 6 ? my : null); const c = GRP.c[code]; if (c && c.rows) gDraw(el, g, code, c.rows); });
    const rl = document.getElementById('raceLine'), dw = document.getElementById('duelWrap'); if (rl) rl.classList.toggle('kaGrpHide', !!(dw && dw.classList.contains('kaGrpOn'))); }
  (function(){ const st = document.createElement('style'); st.textContent =
    '.kaGrp{box-sizing:border-box;width:100%;max-width:100%;min-width:0;overflow:hidden;margin:8px 0;padding:10px 12px;border-radius:16px;border:2px solid #141414;background:var(--card,#fff);color:var(--ink,#141414);text-align:left;font-family:var(--body,system-ui,sans-serif)}' +
    '.kaGrp p{margin:0}.kaGrpH{font:800 .68rem/1.2 var(--body,system-ui,sans-serif);letter-spacing:.09em;text-transform:uppercase;color:var(--mute,#666)}' +
    '.kaGrpV{margin:5px 0 2px!important;padding:8px 10px;border-radius:12px;font:900 1.12rem/1.15 var(--body,system-ui,sans-serif);color:#fff;background:#475569;text-align:center}.kaGrpV.won{background:#15803d}.kaGrpV.mid{background:#b45309}' +
    '.kaGrpS{font:600 .8rem/1.3 var(--body,system-ui,sans-serif);color:var(--mute,#666);text-align:center}' +
    '.kaGrpL{list-style:none;margin:6px 0 0;padding:0;min-width:0}.kaGrpL li{min-width:0;display:flex;align-items:center;gap:8px;padding:4px 6px;border-radius:9px;font:700 .86rem/1.2 var(--body,system-ui,sans-serif)}' +
    '.kaGrpL li.me{background:#ffd23f;color:#141414}.kaGrpL span{flex:none;width:22px;height:22px;border-radius:50%;background:#141414;color:#fff;display:grid;place-items:center;font-size:.72rem}' +
    '.kaGrpL b{flex:1 1 0;width:0;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:800}.kaGrpL i{flex:0 1 auto;max-width:58%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-style:normal;font-weight:700;opacity:.85}' +
    '.kaGrpB{display:block;margin:6px auto 0;padding:5px 12px;border-radius:999px;border:2px solid #141414;background:transparent;color:inherit;font:800 .78rem var(--body,system-ui,sans-serif);cursor:pointer}' +
    '.kaGrpOn>.res,.kaGrpOn>.rep,.kaGrpOn>#duReplies,.kaGrpOn>#duelReplies,.kaGrpOn>.duelres,.kaGrpOn>.duelhd,.kaGrpHide{display:none!important}';
    document.head.appendChild(st); })();
  /* kabell1: alerts when friends play your challenge. Same web-push service the turn games use (/sw.js, vs-push). */
  const PUSHFN = GRP.U.replace('/rest/v1/', '/functions/v1/vs-push');
  const pushOK = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const isIOS = () => /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = () => { try { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch(e){ return false; } };
  const myPid = () => { try { let p = localStorage.getItem('hd-pid') || ''; if (p.charAt(0) === '"') p = JSON.parse(p); return /^[0-9a-f]{12,}$/.test(p) ? p : ''; } catch(e){ return ''; } };
  let bellMsg = '';
  function bellState(){ if (!pushOK()) return isIOS() && !standalone() ? 'ios' : 'none'; if (Notification.permission === 'denied') return 'blocked';
    let on = false; try { on = localStorage.getItem('kg-push') === '1'; } catch(e){} return Notification.permission === 'granted' && on ? 'on' : 'ask'; }
  const b64u = s => { s = s.replace(/-/g, '+').replace(/_/g, '/'); while (s.length % 4) s += '='; return Uint8Array.from(atob(s), c => c.charCodeAt(0)); };
  async function bellOn(){ const pid = myPid(); if (!pid) throw new Error('play one game first');
    const perm = await Notification.requestPermission(); if (perm !== 'granted') return;
    const reg = await navigator.serviceWorker.register('/sw.js'); await navigator.serviceWorker.ready;
    const k = await fetch(PUSHFN, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'key' }) }).then(r => r.json()); if (!k || !k.key) throw new Error('no key');
    let sub = await reg.pushManager.getSubscription(); if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(k.key) });
    const j = sub.toJSON(), r = await fetch(GRP.U + 'rpc/push_save', { method: 'POST', headers: { apikey: GRP.K, Authorization: 'Bearer ' + GRP.K, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_pid: pid, p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth }) });
    if (!r.ok) throw new Error('could not save'); try { localStorage.setItem('kg-push', '1'); } catch(e){} track('challenge_alerts_on'); }
  function bellHtml(){ const s = bellState();
    if (bellMsg) return '<span>' + gEsc(bellMsg) + '</span>';
    return s === 'on' ? '<span>🔔 Alerts are on. You’ll hear when friends play.</span>' : s === 'ask' ? '<button type="button" class="kaBellB">🔔 Alert me when friends play</button>'
      : s === 'ios' ? '<span>🔔 For an alert when friends play, add Kiwi’s Art Games to your Home Screen, then open it from there.</span>' : s === 'blocked' ? '<span>🔕 Alerts are blocked for this site in your browser settings.</span>' : ''; }
  function bell(el, before){ if (!el) return; let b = el.querySelector(':scope > .kaBell'); const h = bellHtml();
    if (!h){ if (b) b.remove(); return; }
    if (!b){ b = document.createElement('div'); b.className = 'kaBell'; if (before) el.insertBefore(b, before); else el.appendChild(b); }
    if (b._h !== h){ b._h = h; b.innerHTML = h; const t = b.querySelector('.kaBellB'); if (t) t.onclick = e => { e.preventDefault(); e.stopPropagation(); t.disabled = true;
      bellOn().catch(err => { bellMsg = 'Couldn’t turn on alerts (' + String(err && err.message || err).slice(0, 60) + ').'; setTimeout(() => { bellMsg = ''; }, 6000); }).then(() => { b._h = null; bells(); }); }; } }
  function bells(){ if (onHub){ const sh = document.querySelector('#kaChal .sh'); if (sh) bell(sh, sh.querySelector('.chfl')); return; }
    document.querySelectorAll('.ducard,#duelWrap,.skduelc').forEach(el => { const g = el._grp; if (!g) return; let code = null; try { code = typeof g.code === 'function' ? g.code() : g.code; } catch(e){} if (code) bell(el); else { const o = el.querySelector(':scope > .kaBell'); if (o) o.remove(); } }); }
  (function(){ const st = document.createElement('style'); st.textContent = '.kaBell{margin:8px 0 2px;text-align:center;font:700 .76rem/1.3 var(--body,system-ui,sans-serif);color:var(--mute,#666)}.kaBell span{display:block;padding:0 6px}' +
    '.kaBellB{padding:6px 14px;border-radius:999px;border:2px solid #141414;background:#ffd23f;color:#141414;font:800 .8rem var(--body,system-ui,sans-serif);cursor:pointer}.kaBellB:disabled{opacity:.6}#kaChal .kaBell{margin:0 0 10px}'; document.head.appendChild(st); })();
  function tick(){ morePill(); revCard(); tryNext(); fin(); resPill(); acctButton(); samIcons(); verdicts(); groups(); bells(); }
  tick(); setInterval(tick, 700);
  /* Rebuild a finish card the moment it opens, before the browser paints it. Waiting for the 700 ms tick let the
     game's own card show first and then change in front of the player. Runs only while a finish card is up. */
  if (!onHub && window.MutationObserver){ let busy = false;
    const mo = new MutationObserver(() => { if (busy) return;
      if (!document.querySelector('#mWin.on,.kaRevM,.doneOverlay:not([hidden]),#done:not([hidden])') && !(revAt && Date.now() - revAt < 4000)) return;
      busy = true; try { revCard(); tryNext(); fin(); verdicts(); groups(); bells(); } catch(e){} mo.takeRecords(); busy = false; });
    mo.observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'hidden'] }); }
})();
