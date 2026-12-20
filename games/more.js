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
  const css = `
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
.kaYou .hd b{font:900 1.2rem var(--body,system-ui)}.kaYou .hd small{display:block;opacity:.7;font-weight:700}.kaYou .x{margin-left:auto;border:0;background:none;color:inherit;font-size:1.3rem;cursor:pointer}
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
.kaFin .acts.kaA1{grid-template-columns:1fr!important}.kaFin .acts.kaA1 .btn{width:100%}
.kaFin #duCard #bDuel{display:none!important}
.doneCard .mkbtn{background:none!important;border:0!important;box-shadow:none!important;min-height:0!important;padding:2px!important;font-size:.85rem!important;text-decoration:underline;text-underline-offset:3px}
.kaPromo{margin:12px 0 4px;padding:10px;border:2px dashed var(--line,rgba(20,20,20,.25));border-radius:16px;text-align:left;width:100%;box-sizing:border-box}
.kaPromo h4{margin:0 0 8px;font:900 .74rem var(--body,system-ui,sans-serif);letter-spacing:.08em;text-transform:uppercase;opacity:.7}
.kaPromo .kaPg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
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
.kaFin .kaNext{margin:4px 0 0!important}.kaFin .kaNext h4,.kaFin .kaPromo h4{margin:0 0 4px!important;font-size:.64rem!important}
.kaFin .kaNc{padding:3px 6px 3px 3px;border-radius:12px;gap:6px}.kaFin .kaNc .a{width:32px;height:32px;border-radius:8px}
.kaFin .kaNc b{font-size:.8rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.kaFin .kaNc small{font-size:.62rem}
.kaFin .kaPromo{margin:4px 0 0!important;padding:6px 8px 8px;border-radius:12px}
.kaFin .kaPromo .kaPg{gap:6px}.kaFin .kaPromo a{gap:2px}
.kaFin .kaPromo a .a{width:100%;height:40px;aspect-ratio:auto;border-radius:9px}.kaFin .kaPromo a .a .kaArt{width:62%}
.kaFin .kaPromo a b{font-size:.72rem}
.kaFin .ducard:empty,.kaFin #duelWrap:empty,.kaFin .lbwrap:empty{display:none!important}
@media (prefers-color-scheme:dark){.kaFinRow button{border-color:#c8d3e6}.kaPromo a .a{border-color:#c8d3e6}}
@media (prefers-color-scheme:dark){.kaNc{border-color:#c8d3e6}.kaYou .bt{background:#eef3fa;color:#0f1b2e;border-color:#eef3fa}}`;
  const st = document.createElement('style'); st.id = 'kaMoreCss'; st.textContent = css; document.head.appendChild(st);
  const SEC = {secMake:'Stump a friend', secNum:'Number puzzle', secWord:'Word puzzle', secCards:'Cards & dice', secBrain:'Brain game', secSport:'Sports', secBoard:'Board game'};
  // rotate through every game over the days, skipping this one
  function rotation(n, salt){ const pool = G.filter(x => x.g !== here); if (!pool.length) return []; const out = [], start = ((DAY * 3 + (salt || 0)) % pool.length + pool.length) % pool.length;
    for (let i = 0; i < pool.length && out.length < n; i++) out.push(pool[(start + i) % pool.length]); return out; }

  /* ---------- game pages: "More games" pill ---------- */
  function morePill(){ if (onHub || /[?&]from=you\b/.test(location.search)) return;
    const a = document.querySelector('a#bMore, a.hubBtn.hubLink[aria-label="More games"]'); if (!a || a.classList.contains('kaMorePill')) return;
    const three = rotation(3);
    a.classList.add('kaMorePill');
    a.innerHTML = `<span class="kmI" aria-hidden="true">${three.map(x => `<i style="background:${esc(x.bg)}">${x.svg}</i>`).join('')}</span><span>More games</span>`;
    a.addEventListener('click', () => track('more_games_pill', { from: here }));
  }

  /* ---------- game pages: "Try next" on the win screen ---------- */
  function picks(){ const me = byId[here], out = [];
    try { if (window.KD5 && KD5.GAMES.includes(here)) { const s = KD5.state(); if (s.next && s.next.g !== here) out.push(byId[s.next.g]); } } catch(e){}
    const fw = me ? me.t.split(' ')[0] : '', same = G.filter(x => me && x.s === me.s && x.g !== here && !out.includes(x) && x.t.split(' ')[0] !== fw), other = G.filter(x => (!me || x.s !== me.s) && x.g !== here && !out.includes(x));
    if (same.length && !out.length) out.push(same[DAY % same.length]);
    if (other.length) while (out.length < 2) { const x = other[(DAY * 7 + out.length) % other.length]; if (out.includes(x)) break; out.push(x); }
    return out.filter(Boolean).slice(0, 2); }
  function tryNext(){ if (onHub) return;
    const hosts = [];
    const mw = document.querySelector('#mWin.on .sheet'); if (mw) hosts.push(mw);
    const dn = document.getElementById('done'); if (dn && !dn.hidden && dn.getClientRects().length) hosts.push(dn);
    const lw = document.getElementById('lbWrap'); if (lw && lw.parentElement && lw.parentElement.offsetParent) hosts.push(lw.parentElement);
    hosts.forEach(h => { if (h.id === 'done') h = h.querySelector('.doneCard') || h; if (h.querySelector('.kaNext')) return; const p = picks(); if (!p.length) return;
      const d = document.createElement('div'); d.className = 'kaNext';
      d.innerHTML = '<h4>Try next</h4><div class="kaNg">' + p.map(x => `<a class="kaNc" href="/${x.g}/"><i class="a" style="background:${esc(x.bg)}">${x.svg}</i><span><b>${esc(x.t)}</b><small>${SEC[x.s] || ''}</small></span></a>`).join('') + '</div>';
      d.querySelectorAll('.kaNc').forEach(a => a.addEventListener('click', () => track('try_next', { from: here, to: a.getAttribute('href') })));
      const acts = [...h.children].find(c => c.classList && c.classList.contains('acts'));
      if (acts) h.insertBefore(d, acts.nextSibling); else h.appendChild(d); }); }


  /* ---------- game pages: tidy finish card (Dec 2026) ----------
     One main next-step button, then a compact Share · Challenge · Home row (proxies that click the
     game's own buttons), "Try next", and the ad slot. While ads are off the slot shows our own promo:
     the game's family (e.g. the Tally games) or other games from the same shelf. */
  const vis = el => !!(el && el.getClientRects().length && getComputedStyle(el).display !== 'none');
  function finHosts(){ const out = [];
    const mw = document.querySelector('#mWin.on .sheet'); if (mw) out.push(mw);
    document.querySelectorAll('.doneOverlay .doneCard').forEach(d => { if (vis(d)) out.push(d); });
    return out; }
  function family(){ const me = byId[here]; if (!me) return { t: '', list: [] };
    const w = me.t.split(' ')[0], tn0 = picks().map(x => x.g), fam0 = G.filter(x => x.g !== here && x.t.split(' ')[0] === w), fam = fam0.filter(x => !tn0.includes(x.g));
    if (fam0.length >= 2 && fam.length) return { t: 'More ' + w, list: fam.slice(0, 3) };
    const tn = picks().map(x => x.g), same = G.filter(x => x.s === me.s && x.g !== here && !tn.includes(x.g));
    const list = []; for (let i = 0; i < same.length && list.length < 3; i++) list.push(same[(DAY * 3 + i) % same.length]);
    return { t: ({secNum:'More number puzzles', secWord:'More word puzzles', secCards:'More cards & dice', secBrain:'More brain games', secSport:'More sports games', secBoard:'More board games'})[me.s] || 'More games', list }; }
  function promo(h){ if (h.querySelector('.kaPromo')) return;
    if (document.querySelector('script[src*="adsbygoogle"]')) return;   // real ads are on: leave the slot to them
    const f = family(); if (!f.list.length) return;
    const d = document.createElement('div'); d.className = 'kaPromo';
    d.innerHTML = '<h4>' + esc(f.t) + '</h4><div class="kaPg">' + f.list.map(x => `<a href="/${x.g}/"><i class="a" style="background:${esc(x.bg)}">${x.svg}</i><b>${esc(x.t)}</b></a>`).join('') + '</div>';
    d.querySelectorAll('a').forEach(a => a.addEventListener('click', () => track('house_promo', { from: here, to: a.getAttribute('href') })));
    const slot = h.querySelector('.ad,.adslot,.wad,.dad');
    if (slot && !slot.children.length){ slot.after(d); } else h.appendChild(d); }
  function finCard(h){ h.classList.add('kaFin');
    const acts = [...h.querySelectorAll('.acts')].find(a => a.querySelector('button')); if (!acts) { promo(h); return; }
    const by = sel => h.querySelector(sel);
    const share = by('#bShare') || acts.querySelector('[data-a="share"]');
    const home = by('#bWHome');
    const duel = here === 'slideduel' ? null : (by('#bDuel') || acts.querySelector('[data-a="duel"]'));
    const next = by('#bNext');
    const items = [];
    if (share) items.push(['📤', 'Share', share]);
    if (duel) items.push(['🎯', 'Challenge', duel]);
    if (home) items.push(['🏠', 'Home', home]);
    const sig = items.map(x => x[1]).join(',');
    let row = h.querySelector('.kaFinRow');
    if (items.length && (!row || row.dataset.sig !== sig)){
      if (row) row.remove(); row = document.createElement('div'); row.className = 'kaFinRow'; row.dataset.sig = sig; row.style.setProperty('--n', items.length);
      items.forEach(([ic, t]) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = '<i>' + ic + '</i>' + t;
        b.onclick = () => { const o = t === 'Share' ? (by('#bShare') || h.querySelector('[data-a="share"]')) : t === 'Home' ? by('#bWHome') : (by('#bDuel') || h.querySelector('[data-a="duel"]'));
          track('fin_' + t.toLowerCase(), { from: here }); if (!o) return; o.click();
          if (t === 'Share') [120, 700].forEach(ms => setTimeout(() => { const l = String(o.textContent || '').trim(); if (l && !/^share$/i.test(l) && l.length < 30){ b.innerHTML = '<i>✅</i>' + esc(l); setTimeout(() => { b.innerHTML = '<i>' + ic + '</i>' + t; }, 2200); } }, ms)); };
        row.appendChild(b); });
      acts.after(row); }
    items.forEach(x => { if (x[2].id !== 'bDuel') x[2].classList.add('kaFinHid'); });
    if (next){ next.classList.add('primary'); if (share) share.classList.remove('primary'); }
    acts.classList.add('kaA1');
    if (![...acts.children].some(vis)) acts.classList.add('kaFinHid'); else acts.classList.remove('kaFinHid');
    promo(h); }
  function fin(){ if (onHub) return; finHosts().forEach(h => { try { finCard(h); } catch(e){} }); }

  /* ---------- hub: account button and "You" sheet ---------- */
  function initial(){ const n = String(ls.get('hd-name') || '').trim(); return n ? esc(n.charAt(0).toUpperCase()) : '👤'; }
  function acctButton(){ if (!onHub || document.getElementById('kaAcct')) return;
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
  <div class="bx"><h4>Your streaks</h4><div class="st"><div><b>🔥 ${s.d5}</b><span>Daily 5 streak</span></div><div><b>${s.best}</b><span>Best streak</span></div><div><b>${s.played}</b><span>Played today</span></div></div>${s.sent ? `<p>You’ve sent ${s.sent} challenge${s.sent === 1 ? '' : 's'}.</p>` : ''}</div>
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
    { const o = document.getElementById('kaChalO'); if (o && window.kaChal) o.addEventListener('click', e => { e.preventDefault(); track('you_challenges'); window.kaChal.open(); }); }
    document.addEventListener('keydown', function k(e){ if (e.key === 'Escape'){ close(); document.removeEventListener('keydown', k); } });
    if (localStorage.getItem('ka-vs')) { try { let pid = localStorage.getItem('hd-pid') || ''; if (pid.charAt(0) === '"') pid = JSON.parse(pid);
      const K = 'sb_publishable_91Slzmuf7Tqwyun2PXTjDg_wrfoVTGv';
      if (pid) fetch('https://azdlmhgpjdasrcuoboia.supabase.co/rest/v1/rpc/vs_mine', { method: 'POST', headers: { apikey: K, Authorization: 'Bearer ' + K, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_pid: pid }) })
        .then(r => r.ok ? r.json() : []).then(l => { const e = document.getElementById('kaMineN'); if (!e || !Array.isArray(l) || !l.length) return;
          const t = l.filter(g => g.myturn).length, a = l.filter(g => g.status === 'play').length;
          e.hidden = false; e.innerHTML = (t ? `<b>🆚 ${t} game${t === 1 ? '' : 's'} waiting on you.</b> ` : '') + `${a} game${a === 1 ? '' : 's'} in play, ${l.length - a} finished.`;
          /* the top 3 games waiting on you, each opens its game */
          const NM = { duel: ['⚔️', 'Tally Duel', '/slideduel/?m='], showdown: ['🔠', 'LineUp Showdown', '/make/?m='], rally: ['🎲', 'Tally Rally', '/make/?m='], volley: ['🏓', 'LineUp Volley', '/make/?m='] };
          const ws = l.filter(g => g.myturn).slice(0, 3); if (!ws.length) return;
          const box = document.createElement('div'); box.className = 'kaYt';
          box.innerHTML = ws.map(g => { const n = NM[g.game] || ['🆚', 'Game', '/make/?m='], opp = esc((g.me === 1 ? g.n2 : g.n1) || 'a friend'), ms = g.me === 1 ? g.s1 : g.s2, os = g.me === 1 ? g.s2 : g.s1;
            return `<a href="${n[2]}${encodeURIComponent(g.code)}"><span>${n[0]} vs ${opp}<small>${n[1]} · ${ms}–${os}</small></span><i>Your turn ›</i></a>`; }).join('');
          e.after(box); }).catch(() => {});
    } catch(e){} }
    const P = window.kaPlayer;
    if (P && name) P.me().then(r => { const c = document.getElementById('kaCode'); if (!c) return;
        c.innerHTML = r && r.code ? `<div class="code">${esc(r.code)}</div><p>Use this code to link your phone and computer${r.devices > 1 ? ` (linked on ${r.devices} devices)` : ''}. Keep it private.</p>` : '<p>You get a code after your first solve with a name.</p>'; })
      .catch(() => { const c = document.getElementById('kaCode'); if (c) c.innerHTML = '<p>Could not load your code right now.</p>'; });
    document.getElementById('kaNameF').onsubmit = async e => { e.preventDefault(); const msg = document.getElementById('kaNameM');
      const v = String(document.getElementById('kaNameI').value || '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16);
      if (!v){ msg.className = 'msg er'; msg.textContent = 'Type a name first.'; return; }
      if (P && P.set){ try { await P.set(v); } catch(err){ msg.className = 'msg er'; msg.textContent = /taken/i.test(err.message) ? 'That name is taken. Try another, or link your code below.' : (err.message || 'Could not save right now.'); return; } }
      else if (P && P.free){ try { const ok = await P.free(v); if (ok === false){ msg.className = 'msg er'; msg.textContent = 'That name is taken. Try another, or link your code below.'; return; } } catch(err){} }
      ls.set('hd-name', v); msg.className = 'msg ok'; msg.textContent = 'Saved.'; track('you_name');
      const t = document.getElementById('kaYouT'); if (t) t.textContent = v; const av = m.querySelector('.av'); if (av) av.textContent = v.charAt(0).toUpperCase(); };
    document.getElementById('kaNameR').onclick = async () => { const b = document.getElementById('kaNameR'), i = document.getElementById('kaNameI'); b.disabled = true;
      try { const n = P && P.suggest ? await P.suggest() : ''; if (n){ i.value = n; const msg = document.getElementById('kaNameM'); msg.className = 'msg'; msg.textContent = 'Like it? Tap Save.'; } } catch(err){} b.disabled = false; track('you_dice'); };
    if (!name && window.kaEnsureName) window.kaEnsureName().then(n => { const i = document.getElementById('kaNameI'); if (n && i && !i.value){ i.value = n; const t = document.getElementById('kaYouT'); if (t) t.textContent = n; } });
    document.getElementById('kaLinkF').onsubmit = async e => { e.preventDefault(); const msg = document.getElementById('kaLinkM'), code = String(document.getElementById('kaLinkI').value || '').trim().toUpperCase();
      if (!/^[A-Z0-9]{4,8}$/.test(code)){ msg.className = 'msg er'; msg.textContent = 'Codes are letters and numbers.'; return; }
      if (!P){ msg.className = 'msg er'; msg.textContent = 'Linking is not available right now.'; return; }
      msg.className = 'msg'; msg.textContent = 'Linking…';
      try { const n = await P.link(code); if (!n) throw new Error('That code did not work.'); msg.className = 'msg ok'; msg.textContent = `Linked! You’re ${n} on this device now.`; track('you_link');
        const t = document.getElementById('kaYouT'); if (t) t.textContent = n; const i = document.getElementById('kaNameI'); if (i) i.value = n; }
      catch(err){ msg.className = 'msg er'; msg.textContent = (err && err.message) || 'That code did not work.'; } }; }

  function tick(){ morePill(); tryNext(); fin(); acctButton(); }
  tick(); setInterval(tick, 700);
})();
