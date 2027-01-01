/* katossfresh24: Toss got new rules on Dec 30 2026 (gusts, sharper rival). Rounds saved that day under the old rules are cleared once, so everyone plays the new game. Safe to delete after Dec 31 2026. */
(function(){try{var L=localStorage;if(L.getItem('ktoss1-fresh24b'))return;var rm=[],i,k;for(i=0;i<L.length;i++){k=L.key(i);if(k&&/^ktoss1-(24-|posted-24-|miss-24-)/.test(k))rm.push(k);}L.setItem('ktoss1-fresh24b','1');rm.forEach(function(x){L.removeItem(x);});if(rm.length&&/^\/games\/?$/.test(location.pathname))location.reload();}catch(e){}})();
/* kashare1: a share that carries its link inside the text is split into text + link, so AirDrop and other
   targets that only take one thing send the link (tappable) instead of a plain note */
(function(){try{var o=navigator.share;if(!o||navigator.__kaShare)return;navigator.__kaShare=1;
  var f=function(d){try{if(d&&d.text&&!d.url&&!d.files){var m=String(d.text).match(/https?:\/\/[^\s]+/g);
    if(m){var u=m[m.length-1],t=String(d.text).replace(u,'').replace(/[ \t]+\n/g,'\n').replace(/\s+$/,'');d=Object.assign({},d,{url:u});if(t)d.text=t;else delete d.text;}}}catch(e){}
    return o.call(navigator,d);};
  Object.defineProperty(navigator,'share',{configurable:true,writable:true,value:f});}catch(e){}})();
/* Shared leaderboard names: one name per player, linked across devices with a player code. */
(function(){
  if (window.__kaNames) return; window.__kaNames = true;

  /* Per-game leaderboards are off for now (Dec 2026, until there are more players), except on the owner's devices
     (unlocked with the hub's private #owner- link). Scores tables stay; this only hides the boards and the Post box. */
  var LBOFF = true; try { LBOFF = localStorage.getItem('ka-lb-owner') !== '1'; } catch(e){}
  window.KA_LB_OFF = LBOFF;
  if (LBOFF) {
    document.documentElement.classList.add('ka-lboff');
    var lbcss = document.createElement('style'); lbcss.id = 'kaLbOff';
    lbcss.textContent = 'html.ka-lboff #bLb,html.ka-lboff #bLbOpen,html.ka-lboff #gp,html.ka-lboff #postedNote,html.ka-lboff #mLb,html.ka-lboff #wBoard,html.ka-lboff #lbWrap,html.ka-lboff #lbModal,html.ka-lboff .lbask,html.ka-lboff [data-openboard],html.ka-lboff p.lbn,html.ka-lboff .kaAll{display:none!important}';
    (document.head || document.documentElement).appendChild(lbcss);
  }
  /* Every player gets a fun random name (FunkyOtter27, CosmicPickle8) on their first visit, so scores post without asking for personal info. Change it in the 👤 You sheet. */
  function getName(){ try { var v = localStorage.getItem('hd-name') || ''; if (v.charAt(0) === '"') v = JSON.parse(v); return String(v || ''); } catch(e){ return ''; } }
  function ensurePid(){ var p = pid(); if (p && /^[0-9a-f]{12,}$/.test(p)) return p;
    try { p = Array.from(crypto.getRandomValues(new Uint8Array(12))).map(function(b){ return b.toString(16).padStart(2,'0'); }).join(''); localStorage.setItem('hd-pid', JSON.stringify(p)); return p; } catch(e){ return ''; } }
  var namePending = null;
  window.kaEnsureName = function(){
    var have = getName(); if (have) return Promise.resolve(have);
    if (namePending) return namePending;
    var p = ensurePid(); if (!p) return Promise.resolve('');
    namePending = rpc('name_new', { p_pid: p }).then(function(n){ n = String(n || '').slice(0,16); if (n && !getName()) { try { localStorage.setItem('hd-name', n); } catch(e){}
        document.querySelectorAll('#nm,#lbName,#gpName').forEach(function(i){ if (!i.value) i.value = n; });
        try { window.dispatchEvent(new CustomEvent('ka-name', { detail: n })); } catch(e){} }
      return getName(); }).catch(function(){ namePending = null; return ''; });
    return namePending; };
  /* Hand out the random name on the first real tap or key press (not on page load), so crawlers that only
     load pages don't create players. Anyone who plays has a name long before they finish. */
  (function(){ var done = false, tries = 0; function listen(){ ['pointerdown','touchstart','keydown'].forEach(function(t){ window.addEventListener(t, go, true); }); }
    function go(){ if (done) return; done = true;
      ['pointerdown','touchstart','keydown'].forEach(function(t){ window.removeEventListener(t, go, true); });
      /* if the name could not be fetched (offline, or the service was slow), try again on a later tap, a few times */
      window.kaEnsureName().then(function(nm){ if (!nm && ++tries < 6) setTimeout(function(){ done = false; listen(); }, 4000); }); }
    if (getName()) return;
    ['pointerdown','touchstart','keydown'].forEach(function(t){ window.addEventListener(t, go, true); }); })();
  /* Asked for a name (challenge links): use the player's name; only if that fails (offline) ask. Resolves to '' if cancelled. */
  window.kaAskName = function(){
    return window.kaEnsureName().then(function(n){ return n || askName(); }); };
  function askName(){
    return new Promise(function(done){
      var old = document.getElementById('kaAsk'); if (old) old.remove();
      var m = document.createElement('div'); m.id = 'kaAsk';
      m.setAttribute('style','position:fixed;inset:0;z-index:2000;background:rgba(10,20,35,.5);display:grid;place-items:center;padding:16px');
      m.innerHTML = '<form style="width:min(100%,360px);background:var(--card,#fff);color:var(--ink,#141414);border:2px solid #141414;border-radius:22px;padding:18px;text-align:center;font-family:inherit">' +
        '<h2 style="margin:0 0 4px;font-size:1.2rem">🎯 Your name</h2><p style="margin:0 0 12px;font-size:.9rem;opacity:.75">Your friend sees who challenged them.</p>' +
        '<input id="kaAskIn" maxlength="16" placeholder="Your name" autocomplete="nickname" style="width:100%;box-sizing:border-box;padding:10px 12px;border:2px solid #141414;border-radius:12px;font:inherit;font-size:1rem">' +
        '<div style="display:flex;gap:8px;justify-content:center;margin-top:12px"><button type="button" data-x="1" class="btn">Cancel</button><button type="submit" class="btn primary">Send challenge</button></div></form>';
      document.body.appendChild(m);
      var inp = m.querySelector('input'), f = m.querySelector('form');
      try { var v = localStorage.getItem('hd-name'); if (v && v.charAt(0) === '"') v = JSON.parse(v); if (v) inp.value = v; } catch(e){}
      setTimeout(function(){ inp.focus(); }, 50);
      function close(v){ m.remove(); done(v); }
      f.onsubmit = function(e){ e.preventDefault(); var v = String(inp.value || '').replace(/[\u0000-\u001f<>]/g,'').replace(/\s+/g,' ').trim().slice(0,16); if (!v){ inp.focus(); return; } close(v); };
      m.addEventListener('click', function(e){ if (e.target === m || (e.target.dataset && e.target.dataset.x)) close(''); });
    });
  }
  function cfg(){ var C = window.TALLY_CONFIG || {}; return { url: (C.url || 'https://azdlmhgpjdasrcuoboia.supabase.co').replace(/\/$/, ''), key: C.key || 'sb_publishable_91Slzmuf7Tqwyun2PXTjDg_wrfoVTGv' }; }
  function pid(){ try { var v = localStorage.getItem('hd-pid') || ''; if (v.charAt(0) === '"') { try { v = JSON.parse(v); } catch(e){} } return String(v); } catch(e){ return ''; } }
  var realFetch = window.fetch.bind(window);
  function rpc(fn, body){ var c = cfg(); return realFetch(c.url + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { apikey: c.key, Authorization: 'Bearer ' + c.key, 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    .then(function(r){ return r.json().then(function(j){ if (!r.ok) throw new Error((j && j.message) || 'Something went wrong'); return j; }); }); }
  window.kaPlayer = { me: function(){ return rpc('my_player', { p_pid: pid() }).then(function(a){ return a && a[0] || null; }); },
    free: function(name){ return rpc('name_free', { p_pid: pid(), p_name: name }); },
    set: function(name){ return rpc('name_set', { p_pid: ensurePid(), p_name: name }); }, suggest: function(){ return rpc('name_suggest', {}); }, link: function(code){ return rpc('link_device', { p_pid: pid(), p_code: code }).then(function(a){ var n = a && a[0] && a[0].name; if (n) { try { localStorage.setItem('hd-name', n); } catch(e){} } return n; }); } };

  var css = '.kaN{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:rgba(10,20,35,.6);padding:16px;font-family:system-ui,-apple-system,sans-serif}'+
    '.kaN .b{width:min(100%,360px);background:#fff;color:#141414;border:2.5px solid #141414;border-radius:20px;padding:18px 16px;box-shadow:0 5px 0 #141414}'+
    '.kaN h3{margin:0 0 6px;font-size:1.15rem;font-weight:900}.kaN p{margin:0 0 12px;font-size:.92rem;line-height:1.4;color:#333}'+
    '.kaN input{width:100%;box-sizing:border-box;font:800 1.1rem system-ui;letter-spacing:.15em;text-transform:uppercase;padding:10px 12px;border:2px solid #141414;border-radius:12px;margin:0 0 8px;background:#fff;color:#141414}'+
    '.kaN .r{display:flex;gap:8px}.kaN button{flex:1;min-height:44px;border-radius:999px;border:2px solid #141414;font:800 .92rem system-ui;cursor:pointer;background:#fff;color:#141414}'+
    '.kaN button.y{background:#ffd23f}.kaN .e{min-height:1.2em;font-size:.85rem;color:#b3261e;font-weight:700;margin:0 0 6px}';
  var takenP = null;
  function esc1(t){ return String(t).replace(/[&<>"]/g, ''); }
  function putName(n){ try { localStorage.setItem('hd-name', n); } catch(e){}
    document.querySelectorAll('#nm,#lbName,#gpName').forEach(function(i){ i.value = n; });
    try { window.dispatchEvent(new CustomEvent('ka-name', { detail: n })); } catch(e){} }
  /* A post was refused because the name belongs to someone else. Let the player pick a new name (or link this
     device with their player code) right here. Resolves to the name to use, or '' if they close it. */
  function show(name){
    if (takenP) return takenP;
    takenP = new Promise(function(done){
      var st = document.createElement('style'); st.textContent = css + '.kaN input.nm{letter-spacing:0;text-transform:none}.kaN .or{margin:10px 0 6px;font-size:.82rem;font-weight:700;color:#555}.kaN .x{display:block;margin:8px auto 0;background:none;border:0;min-height:0;font:700 .82rem system-ui;color:#555;text-decoration:underline;flex:none}'; document.head.appendChild(st);
      var d = document.createElement('div'); d.className = 'kaN'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
      d.innerHTML = '<div class="b"><h3>That name is taken</h3><p>' + (name ? '“' + esc1(name) + '” ' : 'This name ') +
        'belongs to another player. Pick a different name and your result posts right away.</p>' +
        '<input class="nm" id="kaNn" maxlength="16" placeholder="New name" autocomplete="off" aria-label="New name"><div class="e" id="kaNe"></div>' +
        '<div class="r"><button type="button" class="y" id="kaNx">Use this name</button></div>' +
        '<p class="or">Is it you on another device? Enter your player code. It is under the 👤 button on the games page.</p>' +
        '<input id="kaNc" maxlength="8" placeholder="Player code" autocomplete="off" aria-label="Player code"><div class="e" id="kaNe2"></div>' +
        '<div class="r"><button type="button" id="kaNy">Use code</button></div><button type="button" class="x" id="kaNq">Not now</button></div>';
      document.body.appendChild(d);
      function fin(n){ d.remove(); takenP = null; done(n || ''); }
      var inp = d.querySelector('#kaNn');
      /* offer the name this device already owns if it differs, else a fresh random one */
      window.kaPlayer.me().then(function(p){ var n = p && p.name; if (n && String(n).toLowerCase() !== String(name || '').toLowerCase()) return n; return window.kaPlayer.suggest(); })
        .then(function(n){ if (n && !inp.value) inp.value = String(n).slice(0,16); }).catch(function(){});
      d.querySelector('#kaNx').onclick = function(){
        var n = inp.value.replace(/\s+/g, ' ').trim(), e = d.querySelector('#kaNe'), b = this; if (!n) { e.textContent = 'Type a name'; return; }
        b.disabled = true;
        window.kaPlayer.set(n).then(function(got){ got = String(got || n).slice(0,16); putName(got); fin(got); })
          .catch(function(err){ e.textContent = err.message; b.disabled = false; });
      };
      inp.addEventListener('keydown', function(ev){ if (ev.key === 'Enter') d.querySelector('#kaNx').click(); });
      d.querySelector('#kaNq').onclick = function(){ fin(''); };
      d.addEventListener('click', function(e){ if (e.target === d) fin(''); });
      d.querySelector('#kaNy').onclick = function(){
        var c = d.querySelector('#kaNc').value.trim(), e = d.querySelector('#kaNe2'); if (!c) { e.textContent = 'Type your player code'; return; }
        this.disabled = true; var b = this;
        window.kaPlayer.link(c).then(function(n){ putName(n); fin(n); }).catch(function(err){ e.textContent = err.message; b.disabled = false; });
      };
    });
    return takenP;
  }
  window.kaNameTaken = show;
  /* Every post to a table goes through here. If it is refused with "Name taken", ask for a new name and send the
     same post again with it, so the game sees one answer and carries on as normal. */
  /* kachalping1: a finished challenge run (it carries vs = the link's code) tells the other people on that link, if they
     turned alerts on. The server decides who hears and what it says, once per run. */
  function chalPing(url, init){ var t = /\/rest\/v1\/(game_runs|split_runs|sticky_runs)(?:\?|$)/.exec(url); if (!t || !init || typeof init.body !== 'string') return;
    var b; try { b = JSON.parse(init.body); } catch(e){ return; } if (!b || Array.isArray(b) || !b.vs || !b.code || !b.pid) return;
    realFetch(cfg().url + '/functions/v1/vs-push', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'chal', table: t[1], run: String(b.code), pid: String(b.pid) }) }).catch(function(){}); }
  window.fetch = function(input, init){
    var p = realFetch(input, init);
    try {
      var url = typeof input === 'string' ? input : (input && input.url) || '', m = ((init && init.method) || (input && input.method) || 'GET').toUpperCase();
      if (m === 'POST' && url.indexOf('/rest/v1/') > -1 && url.indexOf('/rpc/') < 0) {
        return p.then(function(r){
          if (r.ok) { try { chalPing(url, init); } catch(e){} }
          if (!(r.status >= 400 && r.status < 500 && r.status !== 409)) return r;
          return r.clone().json().then(function(j){
            var msg = j && j.message || ''; if (msg.indexOf('Name taken') !== 0) return r;
            var mm = msg.match(/"([^"]+)"/);
            return show(mm ? mm[1] : '').then(function(n){
              if (!n || typeof input !== 'string' || !init || typeof init.body !== 'string') return r;
              var b; try { b = JSON.parse(init.body); } catch(e){ return r; }
              if (!b || typeof b !== 'object' || Array.isArray(b) || !('name' in b)) return r;
              b.name = n; var i2 = {}; for (var k in init) i2[k] = init[k]; i2.body = JSON.stringify(b);
              return window.fetch(input, i2);
            });
          }).catch(function(){ return r; });
        });
      }
    } catch(e){}
    return p;
  };

  /* link every game's leaderboard to the all-games board on the hub */
  function addAll(){
    if (location.pathname.indexOf('/games') === 0) return;
    var boxes = [], m = document.querySelector('#mLb .sheet'); if (m) boxes.push(m);
    var ls = document.getElementById('lbSheet'); if (ls && ls.children.length) boxes.push(ls);
    var t = document.getElementById('modal'); if (t && t.querySelector('[data-lbl]')) boxes.push(t.querySelector('.sheet,[role=dialog]') || t);
    boxes.forEach(function(b){
      if (b.querySelector('.kaAll')) return;
      try { if (localStorage.getItem('ka-lb-owner') !== '1') return; } catch (e) { return; }
      var a = document.createElement('a'); a.className = 'kaAll'; a.href = '/games/#leaders'; a.textContent = '🏆 All-games leaders ›';
      a.style.cssText = 'display:block;text-align:center;margin:10px auto 6px;font-weight:800;font-size:.92rem;color:inherit;text-decoration:underline;text-underline-offset:3px';
      var close = null; b.querySelectorAll('button').forEach(function(x){ if (/^close$/i.test((x.textContent || '').trim())) close = x; });
      if (close && close.parentNode) close.parentNode.insertBefore(a, close); else b.appendChild(a);
    });
  }

  /* Share button: on every game (under the ? button) and on the games page (next to Leaders) */
  var SHARE_SVG = '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 12v7h14v-7" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function toast(t){ var d = document.createElement('div'); d.textContent = t; d.setAttribute('role','status');
    d.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:9999;background:#141414;color:#fff;padding:10px 16px;border-radius:999px;font:700 .9rem system-ui,sans-serif;box-shadow:0 4px 14px rgba(0,0,0,.3)';
    document.body.appendChild(d); setTimeout(function(){ d.remove(); }, 2200); }
  function doShare(){
    var c = document.querySelector('link[rel=canonical]'), url = (c && c.href) || location.href.split('#')[0];
    var hub = location.pathname.indexOf('/games') === 0, h = document.querySelector('header.top h1');
    var name = h ? h.textContent.trim() : '';
    var text = hub ? "Free daily puzzle games, new every day. Kiwi's Art Games:" : 'Play ' + name + ', a free daily puzzle:';
    if (navigator.share) { navigator.share({ title: hub ? "Kiwi's Art Games" : name, text: text, url: url }).catch(function(){}); return; }
    var full = text + ' ' + url;
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(full).then(function(){ toast('Link copied'); }, function(){ prompt('Copy this link:', url); });
    else prompt('Copy this link:', url);
  }
  function addShare(){
    var wr = document.querySelector('.wrow');
    if (wr && !wr.querySelector('#wShare,.kaShareW')) { var w2 = document.createElement('button'); w2.type = 'button'; w2.className = 'btn kaShareW'; w2.textContent = 'Share'; w2.onclick = doShare; wr.appendChild(w2); }
    if (document.querySelector('.kaShare')) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'kaShare'; b.setAttribute('aria-label', 'Share'); b.title = 'Share'; b.onclick = doShare;
    var top = document.querySelector('header.top'), help = top && top.lastElementChild;
    if (help && help.tagName === 'BUTTON') {
      b.className = 'btn help kaShare'; b.innerHTML = SHARE_SVG;
      var col = document.createElement('div'); col.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:6px';
      top.insertBefore(col, help); col.appendChild(help); col.appendChild(b); return;
    }
    var lb = document.getElementById('lbPill');
    if (lb) {
      b.innerHTML = SHARE_SVG;
      b.style.cssText = 'display:inline-grid;place-items:center;width:32px;height:32px;padding:0;margin-top:4px;border-radius:999px;border:2px solid #141414;background:#fff;color:#141414;font:800 .74rem system-ui,sans-serif;cursor:pointer;box-shadow:0 2px 0 #141414;white-space:nowrap';
      var w = document.createElement('div'); w.style.cssText = 'grid-area:lb;justify-self:end;align-self:start;display:flex;gap:6px';
      lb.parentNode.insertBefore(w, lb); w.appendChild(b); w.appendChild(lb);
    }
  }
  /* challenge results: a 📋 Results button beside "🎯 Challenge a friend" once this device has a challenge for this game (last 7 days); opens /games/#challenges=<game> */
  var KA_PRE = {"ktf1":"twofold","ksdu1":"slideduel","ktsl1":"slide","kgl1":"glint","kwr1":"wrap","kgm1":"gammon","kslm1":"slalom","kbwl1":"bowls","kov1":"overlap","kzl1":"zilch","kshu1":"shut","krk1":"rack","khp1":"hop","kstn1":"stones","kpg1":"pin","ksq1":"squeeze","kpn1":"pinch","kfl1":"flip","ktd1":"topdog","kso2":"strokes","kif1":"infill","kb1":"balance","kbl1":"blanks","kbo1":"bounce","kch1":"chomp","kcr1":"crease","kdr1":"drop","kei1":"eights","kex1":"exitwords","khd1":"herd","khu1":"huddle","kjn1":"junction","kkp1":"keypad","klne1":"line","kln1":"lineup","klu1":"linkup","kpst2":"posts","krn1":"rain","kr1":"ripple","ksh1":"shoe","ksx1":"sixes","ksn1":"snapshot","ksp1":"spark","kspd1":"speed","ks1":"split","kpk1":"spokes","kst1":"stack","kstk3":"sticky","kst2":"strike","kt1":"tilt","kw1":"trace","ktr1":"tray","ktb2":"tumble","ktw1":"twist","kuf1":"unfold","kwl1":"wordlite","kws1":"wordscales","kcipher1":"cipher","kchain1":"chain","kwfall1":"wordfall","khive1":"hive","koutl2":"outlier","kglobe1":"globe","kbpark1":"ballpark","ktline1":"timeline","khigh1":"higher","kconn1":"connect","kwho1":"whoami","kdrift1":"drift","kslug1":"slugger","khoops1":"hoops","kskeet1":"skeet","kramp1":"ramp","ktoss1":"toss","kshove1":"shove","karc1":"archery","kbia1":"biathlon","kdrt1":"darts","kspr1":"spare","kskj1":"skijump","kpnr1":"pinround","kbrk1":"break","kpen1":"penalty","ksiege1":"siege","kplink1":"plink","kstack1":"stackem","kpinb1":"pinball","kbrk2":"brick","klab1":"labyrinth","kcoil1":"coil","kpuck1":"puck","kcross1":"crossing","kjam1":"jam","kcrown1":"crowns","kmerge1":"merge","ksweep1":"sweep","ktiles1":"tiles","kpyr1":"pyramid","kdeal1":"deal","ksow1":"sow","kknight1":"knight","kld1":"lineupduel"};
  function chalGame(){ return (location.pathname.split('/')[1] || '').toLowerCase(); }
  function hasChal(g){ var n = new Date(), D = Math.round((Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) - Date.UTC(2026, 11, 6)) / 864e5), k, m, v;
    try { for (var i = 0; i < localStorage.length; i++) { k = localStorage.key(i) || '';
      if ((m = /^(k[a-z0-9]+)-duel-(-?\d+)-[a-z]+$/.exec(k)) && KA_PRE[m[1]] === g && +m[2] >= D - 6) return true;
      if ((m = /^du-([a-z]+)-duel-(-?\d+)-[a-z]+$/.exec(k)) && m[1] === g && +m[2] >= D - 6) return true;
      if ((m = /^(ks1|kstk3)-(-?\d+)-(easy|medium|hard|insane)$/.exec(k)) && KA_PRE[m[1]] === g && +m[2] >= D - 6) { v = JSON.parse(localStorage.getItem(k) || 'null'); if (v && v.race) return true; } } } catch(e){}
    return false; }
  function addResults(){ var g = chalGame(); if (!g) return;
    var bar = document.getElementById('bDuelHome') || document.getElementById('wDuel');
    document.querySelectorAll('.kaDuRow').forEach(function(w){ if (!w.querySelector('#bDuelHome,#wDuel')) w.remove(); });
    if (!bar || !hasChal(g)) return;
    if (bar.parentNode && bar.parentNode.classList && bar.parentNode.classList.contains('kaDuRow')) return;
    if (!document.getElementById('kaDuCss')) { var st = document.createElement('style'); st.id = 'kaDuCss';
      st.textContent = '.kaDuRow{grid-column:1/-1;display:flex;gap:8px;align-items:stretch;width:100%}.kaDuRow:has(>[hidden]){display:none}.kaDuRow>#bDuelHome,.kaDuRow>#wDuel{flex:1 1 auto;min-width:0;width:auto;margin:0}' +
        '.kaResL{flex:none;display:flex;align-items:center;gap:4px;padding:0 14px;border:2px solid #141414;border-radius:14px;background:#fff;color:#141414;font:900 .9rem/1 var(--body,system-ui,sans-serif);text-decoration:none;box-shadow:0 2px 0 rgba(20,20,20,.28);white-space:nowrap}';
      document.head.appendChild(st); }
    var w = document.createElement('div'); w.className = 'kaDuRow'; bar.parentNode.insertBefore(w, bar); w.appendChild(bar);
    var a = document.createElement('a'); a.className = 'kaResL'; a.href = '/games/#challenges=' + g; a.textContent = '📋 Results';
    a.addEventListener('click', function(){ try { if (window.gtag) gtag('event', 'challenge_results', { game: g }); } catch(e){} });
    w.appendChild(a); }
  var addT = 0;
  /* Name boxes: once the player has a name, show "Playing as FunkyOtter27 · Change" instead of an empty box */
  function compactNames(){ var n = getName(); if (!n) return;
    document.querySelectorAll('input[autocomplete="nickname"]').forEach(function(i){
      if (i.id === 'kaAskIn' || i.dataset.kaNm) return; if (i.closest('#gp,.lbf,#lbForm')) return;
      i.dataset.kaNm = '1'; if (!i.value) i.value = n; if (i.value !== n) return;
      var lab = i.closest('label') || (i.id && document.querySelector('label[for="' + i.id + '"]'));
      var chip = document.createElement('p'); chip.className = 'kaNmChip';
      chip.innerHTML = 'Playing as <b></b> · <button type="button">Change</button>'; chip.querySelector('b').textContent = n;
      chip.style.cssText = 'margin:6px 0;font:700 .85rem/1.3 inherit;opacity:.85;text-align:inherit';
      var bt = chip.querySelector('button'); bt.style.cssText = 'border:0;background:none;padding:2px 4px;font:inherit;font-weight:900;text-decoration:underline;color:inherit;cursor:pointer';
      var hide = [i]; if (lab && lab !== i) hide = lab.contains(i) ? [lab] : [lab, i];
      hide.forEach(function(e){ e.dataset.kaWas = e.style.display; e.style.display = 'none'; });
      (hide[0]).parentNode.insertBefore(chip, hide[0]);
      bt.onclick = function(){ hide.forEach(function(e){ e.style.display = e.dataset.kaWas || ''; }); chip.remove(); try { i.focus(); i.select(); } catch(e){} };
    }); }
  window.addEventListener('ka-name', function(){ setTimeout(compactNames, 0); });
  function watch(){ addShare(); addAll(); addResults(); compactNames(); try { new MutationObserver(function(){ clearTimeout(addT); addT = setTimeout(function(){ addAll(); addResults(); compactNames(); }, 60); }).observe(document.body, { childList: true, subtree: true }); } catch(e){} }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch); else watch();
  /* How to play sheets sized for a phone: /games/howfit.js, loaded straight away on pages that have one */
  function loadHowFit(){ if (window.__kaHowFit || !(document.getElementById('mHow') || document.getElementById('howModal') || document.getElementById('rules'))) return; window.__kaHowFit = true; var h = document.createElement('script'); h.src = '/games/howfit.js?v=1'; h.charset = 'utf-8'; document.body.appendChild(h); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', loadHowFit); else loadHowFit();
  /* cross-promotion and the player sheet: load the game catalog, then /games/more.js (after the page itself) */
  function loadMore(){ if (window.__kaMoreLoad) return; window.__kaMoreLoad = true;
    var c = document.createElement('script'); c.src = '/games/catalog.js'; c.async = true; c.charset = 'utf-8';
    c.onload = function(){ var m = document.createElement('script'); m.src = '/games/more.js'; m.async = true; m.charset = 'utf-8'; document.body.appendChild(m); };
    document.body.appendChild(c); }
  /* Games hub: show the account button at once (it used to wait for two more scripts after the page had loaded) and fetch those scripts straight away */
  var kaHub = /^\/games\/(index\.html)?$/.test(location.pathname);
  function acctEarly(){ try { var sh = document.querySelector('.kaShare'); if (!sh || document.getElementById('kaAcct')) return;
      var n = ''; try { n = localStorage.getItem('hd-name') || ''; if (n.charAt(0) === '"') n = JSON.parse(n); } catch(e){}
      var q = document.createElement('button'); q.type = 'button'; q.id = 'kaAcct'; q.className = 'kaAcct'; q.setAttribute('aria-label', 'You: your name and player code'); q.title = 'You';
      q.style.cssText = 'display:inline-grid;place-items:center;width:32px;height:32px;padding:0;margin-top:4px;border-radius:999px;border:2px solid #141414;background:#ffd23f;color:#141414;font:900 .9rem system-ui,sans-serif;cursor:pointer;box-shadow:0 2px 0 #141414';
      q.textContent = String(n).trim() ? String(n).trim().charAt(0).toUpperCase() : '\uD83D\uDC64';
      q.onclick = function(){ if (window.kaOpenYou) window.kaOpenYou(); else location.hash = '#you'; };
      sh.parentNode.insertBefore(q, sh); } catch(e){} }
  if (kaHub) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function(){ acctEarly(); loadMore(); }); else { acctEarly(); loadMore(); } }
  else if (document.readyState === 'complete') setTimeout(loadMore, 300); else window.addEventListener('load', function(){ setTimeout(loadMore, 300); });
})();

/* xdev (Jan 1 2027): levels finished today on this player's other linked devices count as done here too.
   The server (my_done) answers only for a device that is linked to others; the answer is kept for the day in ka-xdone.
   window.KA_XDONE.has(game, level) / .levels(game); a 'ka-xdone' event fires when the list changes. */
(function(){
  var K='ka-xdone',n=new Date(),DAY=Math.round((Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())-Date.UTC(2026,11,6))/864e5),cur=null;
  try{var o=JSON.parse(localStorage.getItem(K)||'null');if(o&&o.d===DAY&&Array.isArray(o.L))cur=o;}catch(e){}
  window.KA_XDONE={has:function(g,lv){return !!(cur&&cur.L.indexOf(g+':'+lv)>=0);},levels:function(g){var out=[];if(cur)cur.L.forEach(function(x){if(x.indexOf(g+':')===0)out.push(x.slice(g.length+1));});return out;},pull:pull};
  var busy=false;
  function pull(force){var pid='';try{pid=localStorage.getItem('hd-pid')||'';if(pid.charAt(0)==='"')pid=JSON.parse(pid);}catch(e){}
    if(!pid||busy||typeof fetch!=='function'||(!force&&cur&&Date.now()-cur.t<45000))return;busy=true;
    fetch('https://azdlmhgpjdasrcuoboia.supabase.co/rest/v1/rpc/my_done',{method:'POST',headers:{apikey:'sb_publishable_91Slzmuf7Tqwyun2PXTjDg_wrfoVTGv',Authorization:'Bearer sb_publishable_91Slzmuf7Tqwyun2PXTjDg_wrfoVTGv','Content-Type':'application/json'},body:JSON.stringify({p_pid:pid})})
      .then(function(r){return r.ok?r.json():null;}).then(function(rows){busy=false;if(!Array.isArray(rows))return;var L=[];rows.forEach(function(x){if(x&&x.day===DAY&&x.g&&x.level){var k=x.g+':'+x.level;if(L.indexOf(k)<0)L.push(k);}});L.sort();
        var was=cur?cur.L.join('|'):'';cur={d:DAY,t:Date.now(),L:L};try{localStorage.setItem(K,JSON.stringify(cur));}catch(e){}
        if(was!==L.join('|')){try{document.dispatchEvent(new CustomEvent('ka-xdone'));}catch(e){}}}).catch(function(){busy=false;});}
  /* pages whose own script ran before this one repaint from what is already known */if(cur&&cur.L.length)setTimeout(function(){try{document.dispatchEvent(new CustomEvent('ka-xdone'));}catch(e){}},0);
  pull();document.addEventListener('visibilitychange',function(){if(!document.hidden)pull();});window.addEventListener('pageshow',function(e){if(e.persisted)pull();});
})();
/* home2 (Jan 1 2027): the compact game home screen. One layer for every game page: a top bar (All games, How to play, Share),
   a small badge beside the name, the levels as one row of chips, one yellow Challenge a friend button, the family games as a row
   of icons, a one-line pill for a challenge sent to you, and a countdown once every level is done. It only restyles and regroups
   what each game already draws on its home screen; nothing about how a level opens or a challenge is sent changes. */
(function(){
  try{
    var W=document.querySelector('section.welcome');if(!W)return;
    var css='html.kh2 section.welcome{flex-direction:column;align-items:stretch;text-align:left;gap:14px;max-width:460px;width:100%;margin:0 auto auto;padding:16px 20px 28px;box-sizing:border-box;justify-content:flex-start;min-height:0;height:auto}'
    +'html.kh2 section.welcome>*{margin:0;max-width:none}'
    +'html.kh2 .kh2top{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:44px}'
    +'html.kh2 .kh2top #bMore,html.kh2 .kh2top .kaMorePill{position:static!important;margin:0!important;transform:none!important;top:auto;left:auto}'
    +'html.kh2 .kh2top .kh2r{display:flex;gap:10px;align-items:center}'
    +'html.kh2 .kh2top .kh2r>button[hidden]{display:none!important}html.kh2 .kh2top .kh2r>button{position:relative;width:44px;height:44px;min-width:44px;min-height:44px;max-width:44px;padding:0!important;border-radius:999px;font-size:0!important;line-height:0!important;letter-spacing:0;text-indent:0;display:inline-block;box-sizing:border-box;margin:0;flex:none;overflow:hidden}'
    +'html.kh2 .kh2top .kh2r>button::before{content:"";position:absolute;left:50%;top:50%;width:20px;height:20px;margin:-10px 0 0 -10px;background:currentColor;-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%23000%27 stroke-width=%273%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3E%3Cpath d=%27M8.2 8.6a3.9 3.9 0 1 1 5.9 3.3c-1.3.8-2.1 1.6-2.1 3.1%27/%3E%3Cpath d=%27M12 19.2v.1%27/%3E%3C/svg%3E") center/contain no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%23000%27 stroke-width=%273%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3E%3Cpath d=%27M8.2 8.6a3.9 3.9 0 1 1 5.9 3.3c-1.3.8-2.1 1.6-2.1 3.1%27/%3E%3Cpath d=%27M12 19.2v.1%27/%3E%3C/svg%3E") center/contain no-repeat}'
    +'html.kh2 .kh2top .kh2r>button.kaShareW::before,html.kh2 .kh2top .kh2r>button.kaShare::before{-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%23000%27 stroke-width=%272.6%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3E%3Cpath d=%27M12 15V4M8 8l4-4 4 4M5 13v6h14v-6%27/%3E%3C/svg%3E") center/contain no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%23000%27 stroke-width=%272.6%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3E%3Cpath d=%27M12 15V4M8 8l4-4 4 4M5 13v6h14v-6%27/%3E%3C/svg%3E") center/contain no-repeat}'
    +'html.kh2 .kh2top .kh2r>button>*{display:none!important}'
    +'html.kh2 .kh2head{display:flex;align-items:center;gap:14px;min-width:0}'
    +'html.kh2 .kh2head .wlogo{flex:none;margin:0}'
            +'html.kh2 .kh2head .kh2t{display:flex;flex-direction:column;gap:2px;min-width:0}'
    +'html.kh2 .kh2head .kh2n{display:flex;align-items:center;gap:10px;flex-wrap:wrap}'
    +'html.kh2 .kh2head h1{margin:0;font-size:2.05rem;line-height:1}'
    +'html.kh2 .kh2head .tag{margin:0;font-size:.95rem;text-align:left}'
    +'html.kh2 section.welcome>.umb,html.kh2 section.welcome>#wCta,html.kh2 section.welcome>#dateline,html.kh2 .kh2head .umb{display:none!important}'
    +'html.kh2 .kh2today{display:flex;align-items:baseline;justify-content:space-between;font:900 .8rem/1.2 inherit;letter-spacing:.12em;opacity:.8;margin-top:4px}'
    +'html.kh2 .kh2today span:last-child{letter-spacing:0;font-weight:800;font-size:.88rem}'
    +'html.kh2 section.welcome .wlevels,html.kh2 section.welcome #levels{display:grid!important;grid-template-columns:repeat(var(--kh2n,4),minmax(0,1fr))!important;gap:8px;width:100%!important;max-width:none!important;margin:0}'
    +'html.kh2 section.welcome .kh2box>*{grid-column:1/-1;margin:0}'
    +'html.kh2 section.welcome .kh2box>.wl.kh2lv{grid-column:auto;min-height:56px;height:56px;padding:2px 4px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;text-align:center;border-radius:14px;box-shadow:none;transform:none;overflow:hidden}'
    +'html.kh2 .kh2box>.wl.kh2lv>span:first-child{display:flex;flex-direction:column;align-items:center;gap:1px;font-weight:900;font-size:.95rem;line-height:1.15;min-width:0;max-width:100%}'
    +'html.kh2 .kh2box>.wl.kh2lv b{font-size:.95rem;line-height:1.15}'
    +'html.kh2 .kh2box>.wl.kh2lv small{display:none}html.kh2 .kh2box>.wl.kh2lv.kh2long>span:first-child,html.kh2 .kh2box>.wl.kh2lv.kh2long b{font-size:.78rem;letter-spacing:-.01em}html.kh2 .kh2box>.wl.kh2lv.kh2xl>span:first-child,html.kh2 .kh2box>.wl.kh2lv.kh2xl b{font-size:.66rem;letter-spacing:-.02em}'
    +'html.kh2 .kh2box>.wl.kh2lv>span:first-child::after{content:attr(data-kh2);font-weight:800;font-size:.7rem;line-height:1.1;opacity:.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}'
    +'html.kh2 .kh2box>.wl.kh2lv .go,html.kh2 .kh2box>.wl.kh2lv .tick{display:none}'
    +'html.kh2 .kh2box>.wl.kh2lv.kh2done{filter:saturate(.75) brightness(.86)}'
    +'html.kh2 .kh2box>.wl.kh2lv.kh2next{outline:3px solid #ffd23f;outline-offset:1px}'
    +'html.kh2 .kh2box>.kaDuRow{margin-top:4px}html.kh2 .kh2box>.kaDuRow>#bDuelHome{margin-top:0}html.kh2 .kaResL{border-radius:16px!important;min-height:58px;box-sizing:border-box}html.kh2 .kh2box #bDuelHome{min-height:58px;border-radius:16px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;margin-top:4px}'
    +'html.kh2 .kh2box #bDuelHome:not(:has(small))::after{content:"Same puzzle · best result wins";font-weight:800;font-size:.8rem;opacity:.8}'
    +'html.kh2 .kh2box>.wl.kh2prac{grid-column:1/-1!important;justify-self:center!important;width:auto!important;max-width:100%;min-height:44px;height:44px;padding:0 18px;border-radius:999px;background:none transparent!important;color:var(--ink2,#fff)!important;border:2px solid currentColor;box-shadow:none;display:inline-flex;align-items:center;gap:8px;font-size:.9rem;opacity:.9}html.kh2 .kh2box>.wl.kh2prac small,html.kh2 .kh2box>.wl.kh2prac .go,html.kh2 .kh2box>.wl.kh2prac .tick{display:none}html.kh2 .kh2box>.wl.kh2prac>span:first-child,html.kh2 .kh2box>.wl.kh2prac b{font-size:.9rem;font-weight:800}html.kh2 .kh2box>.wl.kh2prac>span:first-child::after{content:" · no score";font-weight:700;opacity:.75}'
    +'html.kh2 .kh2box .frcard{padding:0;border:0;background:none;box-shadow:none}html.kh2 .kh2box .wl.kh2ch{width:100%;min-height:58px;border-radius:16px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:1px;margin-top:4px;background:#ffd23f!important;color:#141414!important}html.kh2 .kh2box .wl.kh2ch .go{display:none}html.kh2 .kh2box .wl.kh2ch>span:first-child{display:block;text-align:center}html.kh2 .kh2box .wl.kh2ch small{display:block;font-weight:700;opacity:.8;color:inherit}'
    +'html.kh2 .kh2box>.kh2lab{font:900 .8rem/1.2 inherit;letter-spacing:.12em;opacity:.8;margin-top:8px}'
    +'html.kh2 .kh2box>.kh2ic{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:6px}'
    +'html.kh2 .kh2box .kh2ic>.wlx{display:flex!important;flex-direction:column;align-items:center;gap:6px;padding:0;margin:0;background:none!important;border:0!important;box-shadow:none!important;min-height:0;text-align:center;color:var(--ink,inherit)!important;text-decoration:none;transform:none}'
    +'html.kh2 .kh2box .kh2ic>.wlx>*:not(.kh2art){display:none!important}html.kh2 .kh2box .kh2ic>.wlx.kh2has::before{display:none}html.kh2 .kh2box .kh2ic>.wlx>.kh2art{width:58px;height:58px;border-radius:16px;border:3px solid #141414;display:grid;place-items:center;overflow:hidden;box-sizing:border-box;font-style:normal}html.kh2 .kh2art .kaArt{display:block;width:118%;margin:0 -9%}html.kh2 .kh2art svg{display:block;width:100%;height:auto}@media(max-width:350px){html.kh2 .kh2box .kh2ic>.wlx>.kh2art{width:50px;height:50px}}'
    +'html.kh2 .kh2box .kh2ic>.wlx::before{content:attr(data-ico);width:58px;height:58px;border-radius:16px;border:3px solid #141414;background:#fff3cf;display:grid;place-items:center;font-size:26px;line-height:1}'
    +'html.kh2 .kh2box .kh2ic>.wlx.vs::before,html.kh2 .kh2box .kh2ic>.wlx.du::before{background:#dfe3ff}'
    +'html.kh2 .kh2box .kh2ic>.wlx::after{content:attr(data-lab);font-weight:800;font-size:.75rem;line-height:1.15}'
    +'html.kh2 #duBan.kh2pill{display:flex;align-items:center;gap:10px;padding:4px 4px 4px 14px;border-radius:999px;border-width:2px;min-height:0;margin:-2px 0}'
    +'html.kh2 #duBan.kh2pill>b{flex:1;min-width:0;font-size:.9rem;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin:0}'
    +'html.kh2 #duBan.kh2pill>small{display:none}'
    +'html.kh2 #duBan.kh2pill button{flex:none;min-height:44px;height:44px;padding:0 16px;margin:0;border-radius:999px;font-size:.9rem}'
    +'html.kh2 .kh2all{display:flex;align-items:center;gap:10px;min-height:44px;padding:8px 14px;border-radius:12px;background:#1d3a2a;color:#d6f5dd;font-weight:800;font-size:.9rem}'
    +'html.kh2 .kh2box #duRaces{gap:6px;font-size:.82rem}html.kh2 .kh2box #duRaces p{position:relative;min-height:44px;padding:8px 104px 8px 12px;border-radius:14px;display:block;box-sizing:content-box;line-height:1.35}html.kh2 .kh2box #duRaces p:not(:has(.kh2act)){padding-right:12px}html.kh2 .kh2act{position:absolute;right:6px;top:50%;margin-top:-22px;height:44px;min-width:84px;padding:0 12px;border-radius:999px;border:2px solid #141414;background:#ffd23f;color:#141414;font:900 .85rem/1 inherit;cursor:pointer}html.kh2 .kh2act.kh2sec{background:transparent;color:inherit;border-color:currentColor}'
    +'.kh2copy{max-width:460px;margin:0 auto;padding:8px 20px 28px;text-align:center;box-sizing:border-box}body:not(.welcoming) .kh2copy{display:none}'
    +'body:not(.welcoming) #kh2below{display:none}#kh2below{max-width:460px;margin:0 auto;padding:0 20px 8px;box-sizing:border-box;display:flex;flex-direction:column;gap:12px;color:var(--ink,#eef3fa);font-family:var(--body,system-ui,sans-serif)}#kh2below .kh2lab{margin:6px 0 0;font:900 .8rem/1.2 inherit;letter-spacing:.12em;opacity:.8}'
    +'#kh2below .kh2d5{display:flex;align-items:center;gap:10px;min-height:48px;padding:6px 14px;border-radius:14px;border:2px solid #141414;background:linear-gradient(135deg,#ff9b3d,#ff5f7e 52%,#7b61ff);color:#141414;text-decoration:none;font-weight:800;font-size:.9rem}#kh2below .kh2d5 b{font-weight:900}#kh2below .kh2d5 span{flex:1;min-width:0}#kh2below .kh2d5 em{font-style:normal;font-weight:900;white-space:nowrap;background:#141414;color:#fff;border-radius:999px;padding:8px 12px}'
    +'#kh2below .kh2cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}#kh2below .kh2card{display:flex;flex-direction:column;border-radius:16px;overflow:hidden;border:2px solid #141414;background:var(--card,#16243b);color:inherit;text-decoration:none;text-align:center;font-weight:900;font-size:.9rem}#kh2below .kh2card i{display:grid;place-items:center;height:76px;overflow:hidden}#kh2below .kh2card .kaArt{display:block;width:84%}#kh2below .kh2card svg{display:block;width:100%;height:auto}#kh2below .kh2card span{padding:8px 4px 10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#kh2below .kh2allg{align-self:center;display:inline-flex;align-items:center;min-height:44px;padding:0 18px;border-radius:999px;border:2px solid currentColor;color:inherit;text-decoration:none;font-weight:800;font-size:.9rem}'
    +'html.kh2 section.welcome>.wrow{justify-content:center}html.kh2 section.welcome>.wrow:not(:has(button:not([hidden]))){display:none}'
    +'html.kh2 section.welcome>.copy{text-align:center;margin-top:10px}'
    +'html.kh2 .kh2head .kh2t{flex:1 1 0}html.kh2 .kh2head .tag{white-space:normal;overflow-wrap:anywhere}@media(max-width:350px){html.kh2 section.welcome{padding-left:14px;padding-right:14px}html.kh2 .kh2box>.wl.kh2lv>span:first-child,html.kh2 .kh2box>.wl.kh2lv b{font-size:.84rem}html.kh2 .kh2box>.wl.kh2lv.kh2long>span:first-child,html.kh2 .kh2box>.wl.kh2lv.kh2long b{font-size:.68rem}html.kh2 .kh2box>.wl.kh2lv.kh2xl>span:first-child,html.kh2 .kh2box>.wl.kh2lv.kh2xl b{font-size:.58rem}html.kh2 .kh2box .kh2ic>.wlx::before{width:50px;height:50px;font-size:22px}html.kh2 .kaResL{padding:0 10px!important;font-size:.8rem!important}html.kh2 .kh2head h1{font-size:1.7rem}html.kh2 .kh2box{gap:6px!important}}'
    +'.sa.kh2clamp>*:not(style):not(h2):not(.kh2more):nth-child(n+5){display:none}.sa .kh2more{display:inline-flex;align-items:center;min-height:44px;padding:0 16px;margin-top:6px;border-radius:999px;border:2px solid currentColor;background:none;color:inherit;font:800 .9rem/1 inherit;cursor:pointer}';
    var st=document.createElement('style');st.id='kh2css';st.textContent=css;document.head.appendChild(st);
    var $=function(s,r){return (r||W).querySelector(s);},box=function(){return $('#levels')||$('.wlevels');};
    function frame(){
      if($('.kh2top'))return;var more=$('#bMore')||$('.kaMorePill'),how=$('#bHow'),sh=$('.kaShareW')||$('.wrow .kaShare'),logo=$('.wlogo')||$('.hero')||$('.wart'),h1=$('h1'),tag=$('.tag')||$('.sub');
      if(!h1||!box())return false;
      var top=document.createElement('div');top.className='kh2top';var r=document.createElement('div');r.className='kh2r';
      if(more){top.appendChild(more);var tx=more.querySelector('span:last-child');if(tx&&/More games/.test(tx.textContent))tx.textContent='All games';}else top.appendChild(document.createElement('span'));
      if(how){how.setAttribute('aria-label','How to play');r.appendChild(how);}if(sh){sh.setAttribute('aria-label','Share');r.appendChild(sh);}top.appendChild(r);
      var head=document.createElement('div');head.className='kh2head';var t=document.createElement('div');t.className='kh2t';var n=document.createElement('div');n.className='kh2n';
      W.insertBefore(top,W.firstChild);W.insertBefore(head,top.nextSibling);if(logo)head.appendChild(logo);head.appendChild(t);t.appendChild(n);n.appendChild(h1);
      var sk=$('#tStreak');if(sk)n.appendChild(sk);if(tag)t.appendChild(tag);
      var td=document.createElement('div');td.className='kh2today';td.innerHTML='<span></span><span></span>';var b=box();b.parentNode.insertBefore(td,b);
      document.documentElement.classList.add('kh2');return true;}
    var SHORT=function(g,t){t=t.replace(/^(Tally|LineUp)\s+/,'');if(/^Play a friend/.test(t))return 'Vs a friend';if(/^Make a/.test(t))return 'Make one';return t;};
    var NAME=function(e){var s=e.querySelector(':scope>span')||e.firstElementChild||e,b=s.querySelector&&s.querySelector('b');if(b)return b.textContent.trim();var t='';[].forEach.call(s.childNodes,function(n){if(n.nodeType===3)t+=n.textContent;});return (t.trim()||s.textContent.trim());};
    var ESC=function(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});};
    /* below the fold, home only: where you are in today's daily set, three more games to try, a way back to all games */
    function below(){try{var G=window.KA_GAMES,sa=document.querySelector('section.sa');if(!G||!sa)return;var me=location.pathname.split('/')[1],cur=G.filter(function(x){return x.g===me;})[0];
      var d5='';try{if(window.KD5&&!document.getElementById('d5Bar')){var st=null;window.KD5.SETS.some(function(S){var q=window.KD5.state(S.id);if(q.rows.some(function(r){return r.g===me;})){st=q;return true;}});
        if(st){var nx=st.rows.filter(function(r){return !r.done&&r.g!==me;})[0];d5=st.all?'<div class="kh2d5"><span><b>'+ESC(st.set.name)+'</b> · all '+st.rows.length+' done</span></div>':'<a class="kh2d5" href="'+(nx?nx.href:'/games/')+'"><span><b>'+ESC(st.set.name)+'</b> · '+st.n+' of '+st.rows.length+' played</span>'+(nx?'<em>Next: '+ESC(nx.n||nx.t)+' ›</em>':'<em>This is the last one</em>')+'</a>';}}}catch(e){}
      var fam={};[].forEach.call(document.querySelectorAll('.kh2ic .wlx'),function(a){fam[(a.getAttribute('href')||'').split('/')[1]]=1;});
      var pool=G.filter(function(x){return x.g!==me&&!fam[x.g]&&cur&&x.s===cur.s;});if(pool.length<3)pool=pool.concat(G.filter(function(x){return x.g!==me&&!fam[x.g]&&pool.indexOf(x)<0;}));
      var n0=new Date(),dn=Math.floor((Date.UTC(n0.getFullYear(),n0.getMonth(),n0.getDate()))/864e5),pick=[];for(var k=0;k<3&&k<pool.length;k++)pick.push(pool[(dn*3+k)%pool.length]);
      var sig=d5+'|'+pick.map(function(x){return x.g;}).join(',');var bx=document.getElementById('kh2below');if(!bx){bx=document.createElement('div');bx.id='kh2below';sa.parentNode.insertBefore(bx,sa);}if(bx.getAttribute('data-sig')===sig)return;bx.setAttribute('data-sig',sig);
      bx.innerHTML=d5+'<p class="kh2lab">YOU MIGHT LIKE</p><div class="kh2cards">'+pick.map(function(x){return '<a class="kh2card" href="/'+x.g+'/"><i aria-hidden="true" style="background:'+ESC(x.bg)+'">'+x.svg+'</i><span>'+ESC(x.t)+'</span></a>';}).join('')+'</div><a class="kh2allg" href="/games/">All games ›</a>';}catch(e){}}
    var busy=false,mo=null;document.addEventListener('ka-xdone',function(){try{apply();}catch(e){}});
    function apply(){
      var b=box();if(!b||busy)return;busy=true;if(mo)mo.disconnect();
      try{
        var lv=[].filter.call(b.children,function(e){return e.classList&&e.classList.contains('wl')&&e.id!=='bDuelHome'&&e.id!=='bPrac'&&!e.dataset.duel&&!e.classList.contains('wlx')&&!e.classList.contains('tslvh')&&!/^\s*Practice/.test(e.textContent)&&!/Play a friend|Challenge a friend/.test(e.textContent);});b.classList.add('kh2box');[].forEach.call(b.querySelectorAll('.kh2lv'),function(e){if(lv.indexOf(e)<0)e.classList.remove('kh2lv','kh2next','kh2done','kh2long','kh2xl');});
        /* a Share button that arrives late joins the top bar */var t0=$('.kh2top'),p0=W.querySelector('section.welcome>#bMore,section.welcome>.kaMorePill,section.welcome>a.hubLink,section.welcome>a.hubIcon');if(t0&&p0){if(t0.firstChild&&t0.firstChild.tagName==='SPAN'&&!t0.firstChild.className)t0.removeChild(t0.firstChild);t0.insertBefore(p0,t0.firstChild);}
        [].forEach.call(W.querySelectorAll('.kh2top a span'),function(x){if(x.textContent==='More games')x.textContent='All games';});
        var lg=$('.kh2head .wlogo');if(lg&&!lg.dataset.kz){var q=lg.getBoundingClientRect();if(q.width>4&&q.height>4){lg.dataset.kz=1;lg.style.zoom=Math.min(1,84/q.width,64/q.height).toFixed(3);}}
        var r0=$('.kh2r');if(r0){[].forEach.call(W.querySelectorAll('.wrow button'),function(x){var t=(x.textContent||'').trim();if(/^How to play$/i.test(t)||x.id==='bHow'){if(r0.querySelector('[aria-label="How to play"]')&&x.parentNode!==r0){x.hidden=true;}else{x.setAttribute('aria-label','How to play');r0.insertBefore(x,r0.firstChild);}}else if(/^Share$/i.test(t)||x.classList.contains('kaShareW')||x.classList.contains('kaShare')){if(r0.querySelector('[aria-label="Share"]')){x.hidden=true;}else{x.setAttribute('aria-label','Share');x.classList.add('kaShareW');r0.appendChild(x);}}});}
        [].forEach.call(b.children,function(e){if(!e.classList||!e.classList.contains('wl')||e.classList.contains('wlx'))return;var t=NAME(e);if(e.id==='bPrac'||/^Practice/.test(t)){e.classList.add('kh2prac');e.style.setProperty('background','transparent','important');e.style.setProperty('color','inherit','important');}else if(e.id!=='bDuelHome'&&/Play a friend/.test(t)){e.classList.add('kh2ch');var bb=e.querySelector('b');if(bb&&!/Challenge/.test(bb.textContent))bb.textContent='🎯 Challenge a friend';}});
        [].forEach.call(b.querySelectorAll('.frrowb'),function(e){e.classList.add('kh2ch');var bb=e.querySelector('b');if(bb&&!/Challenge/.test(bb.textContent))bb.textContent='🎯 Challenge a friend';});
        var ch1=b.querySelector('#bDuelHome:not([hidden]),.kh2ch,.frcard'),pr1=b.querySelector('.kh2prac');while(ch1&&ch1.parentNode&&ch1.parentNode!==b)ch1=ch1.parentNode;if(ch1&&pr1&&pr1.previousElementSibling!==ch1&&!(pr1.compareDocumentPosition(ch1)&2))b.insertBefore(pr1,ch1.nextSibling);
        b.style.setProperty('--kh2n',Math.min(4,Math.max(1,lv.length)));var done=0,next=null;
        lv.forEach(function(e){e.classList.add('kh2lv');var s=e.firstElementChild,sm=e.querySelector('small');var t=sm?sm.textContent.trim():'';/* done: the kit's tick, or (Tally) its 'Solved today' line */var d=!!e.querySelector('.tick')||/Solved today|\u2713|\u2714/.test(t);/* or finished on another linked device */var xk=(e.dataset&&e.dataset.lv)||NAME(e).toLowerCase(),xd=!d&&!!window.KA_XDONE&&/^(easy|medium|hard|insane)$/.test(xk)&&KA_XDONE.has((location.pathname.split('/')[1]||''),xk);if(xd){d=true;t='Done';}
          if(d){done++;var m=t.match(/(\d+:\d\d(?:\.\d+)?|[\d,.]+ (?:of [\d,.]+ )?(?:pts|points|shots|darts|moves|rows|ft|hits)|[+\-−]?\d+(?:\.\d+)?$)/);t=/Revealed/.test(t)?'Revealed':'✓ '+(m?m[1].replace(/ of [\d,.]+ points/,' pts').replace(' points',' pts'):'Done');}
          else{if(!next&&!/In progress/.test(t))next=e;t=/In progress/.test(t)?'In progress':t.split(' · ')[0];}
          var nm=NAME(e).length;e.classList.toggle('kh2long',nm>8&&nm<=11);e.classList.toggle('kh2xl',nm>11);e.classList.toggle('kh2done',d);e.classList.remove('kh2next');if(s)s.setAttribute('data-kh2',t);});
        if(!next)next=lv.filter(function(e){return !e.querySelector('.tick')&&!e.classList.contains('kh2done');})[0];
        if(next&&done<lv.length){next.classList.add('kh2next');}
        /* family games as a row of icons */
        var old=b.querySelector('.kh2ic'),xs=[].filter.call(b.querySelectorAll('.wlx'),function(e){return true;});
        if(xs.length){var ic=old||document.createElement('div');if(!old){ic.className='kh2ic';}
          var lab=b.querySelector('.kh2lab');if(!lab){lab=document.createElement('p');lab.className='kh2lab';}
          var h1=$('h1'),fam=h1?h1.textContent.trim().split(' ')[0]:'';lab.textContent='MORE '+fam.toUpperCase();
          xs.forEach(function(e){if(e.parentNode!==ic)ic.appendChild(e);var t=NAME(e),m=t.match(/^(\S+)\s+(.*)$/);
            if(m&&/[^\x00-\x7F]/.test(m[1])){e.setAttribute('data-ico',m[1]);e.setAttribute('data-lab',SHORT(fam,m[2]));}else{e.setAttribute('data-ico','▶');e.setAttribute('data-lab',SHORT(fam,t));}
            e.setAttribute('aria-label',t);
            /* the game's own icon from the catalog, when the link goes to a game */if(!e.querySelector('.kh2art')&&window.KA_GAMES){var sl=(e.getAttribute('href')||'').replace(/^https?:\/\/[^\/]+/,'').split('/')[1]||'',hs=(e.getAttribute('href')||'');var cg=(/[#?]/.test(hs)||hs.replace(/^https?:\/\/[^\/]+/,'').split('/').filter(Boolean).length!==1)?null:window.KA_GAMES.filter(function(x){return x.g===sl;})[0];if(cg){var ia=document.createElement('i');ia.className='kh2art';ia.setAttribute('aria-hidden','true');ia.style.background=cg.bg;ia.innerHTML=cg.svg;e.insertBefore(ia,e.firstChild);e.classList.add('kh2has');}}if(/Duel/.test(t))e.classList.add('du');});
          b.appendChild(lab);b.appendChild(ic);ic.style.gridTemplateColumns='repeat('+Math.min(5,Math.max(3,xs.length))+',minmax(0,1fr))';}
        else{if(old)old.remove();var l2=b.querySelector('.kh2lab');if(l2)l2.remove();}
        /* today line and the all-done countdown */
        var td=$('.kh2today'),dl=$('#dateline'),num=dl?(dl.textContent.match(/#\s*(\d+)/)||[])[1]:'';
        if(td){td.firstChild.textContent='TODAY'+(num?' · #'+num:'');td.lastChild.textContent=lv.length?done+' of '+lv.length+' done':'';}
        var ad=$('.kh2all');if(lv.length&&done===lv.length){if(!ad){ad=document.createElement('div');ad.className='kh2all';b.parentNode.insertBefore(ad,b.nextSibling);}
          var n=new Date(),mid=new Date(n.getFullYear(),n.getMonth(),n.getDate()+1),mins=Math.max(1,Math.round((mid-n)/6e4));ad.textContent='✓ All '+lv.length+' done. New puzzles in '+(mins>=60?Math.floor(mins/60)+' h ':'')+(mins%60)+' min.';}
        else if(ad)ad.remove();
        /* today's challenges: the kit's own result lines, with a label and one action each */
        var dr=b.querySelector('#duRaces');var l3=b.querySelector('.kh2lab3');
        if(dr){if(!l3){l3=document.createElement('p');l3.className='kh2lab kh2lab3';l3.textContent='TODAY\u2019S CHALLENGES';}if(l3.nextSibling!==dr)b.insertBefore(l3,dr);
          [].forEach.call(dr.children,function(p){if(p.querySelector('.kh2act'))return;var t=p.textContent.trim(),bt=p.querySelector('b'),ln=bt?bt.textContent.replace(/^[^A-Za-z0-9]*/,'').replace(/ race.*$/,'').trim():'';
            var kind=/Your turn|Not played yet/.test(t)?'Play':/Waiting for|hasn.t finished|Nobody has played|on its way/.test(t)?'Remind':(/\u2026$/.test(t)||/aren.t available/.test(t))?'':'Rematch';if(!kind)return;
            var a=document.createElement('button');a.type='button';a.className='kh2act'+(kind==='Play'?'':' kh2sec');a.textContent=kind;a.setAttribute('data-lvn',ln);a.setAttribute('aria-label',kind==='Remind'?'Remind: send the '+ln+' challenge link again':kind==='Rematch'?'Rematch: challenge on another level':'Play '+ln);p.appendChild(a);});
          if(!dr.__kh2){dr.__kh2=1;dr.addEventListener('click',function(e){var a=e.target.closest&&e.target.closest('.kh2act');if(!a)return;e.stopPropagation();var ln=a.getAttribute('data-lvn'),box2=box(),le=[].filter.call(box2.querySelectorAll('.kh2lv'),function(x){return NAME(x)===ln;})[0];
            if(a.textContent==='Play'){if(le)le.click();return;}var ch=box2.querySelector('#bDuelHome,.kh2ch');if(!ch)return;ch.click();
            if(a.textContent==='Remind'&&le){var key=le.getAttribute('data-lv')||le.getAttribute('data-wlv'),sb=key&&document.querySelector('#duMenu [data-dsend="'+key+'"]');if(sb)sb.click();}});}
        }else if(l3)l3.remove();
        below();
        /* the copyright line belongs at the very bottom of the page, after the About text */var cp=W.querySelector('.copy'),sa0=document.querySelector('section.sa');if(cp&&sa0&&sa0.parentNode){cp.classList.add('kh2copy');sa0.parentNode.insertBefore(cp,sa0.nextSibling);}
        var bn=document.getElementById('duBan');if(bn){var hasBtn=!!bn.querySelector('button');bn.classList.toggle('kh2pill',hasBtn&&/challenged you/.test(bn.textContent));}
      }catch(e){}
      busy=false;if(mo){mo.observe(b,{childList:true,subtree:true,characterData:true});if(b.parentNode)mo.observe(b.parentNode,{childList:true});}}
    function go(){if(frame()===false)return;mo=new MutationObserver(function(){if(!busy)apply();});apply();[60,400,1500,3500].forEach(function(t){setTimeout(apply,t);});
      /* gamenav: if you were inside a level and come back to this page with Back, Forward or a reload, open that level again (the game's own save has your progress). Going home clears it. */
      (function(){var K='ka-lv:'+location.pathname,was=null,type='navigate';try{was=JSON.parse(sessionStorage.getItem(K)||'null');}catch(e){}try{type=(performance.getEntriesByType('navigation')[0]||{}).type||'navigate';}catch(e){}
        var keyOf=function(e){return e.getAttribute('data-lv')||e.getAttribute('data-wlv')||('#'+[].indexOf.call(box().querySelectorAll('.kh2lv'),e));};
        document.addEventListener('click',function(e){var c=e.target.closest&&e.target.closest('.kh2lv');if(c&&box()&&box().contains(c)){try{sessionStorage.setItem(K,JSON.stringify({k:keyOf(c),t:Date.now()}));}catch(x){}}},true);
        var watch=function(){var inPlay=!document.body.classList.contains('welcoming');new MutationObserver(function(){var now=!document.body.classList.contains('welcoming');if(inPlay&&!now){try{sessionStorage.removeItem(K);}catch(x){}}inPlay=now;}).observe(document.body,{attributes:true,attributeFilter:['class']});};
        if(was&&Date.now()-was.t<2*3600e3&&(type==='back_forward'||type==='reload')&&!location.hash&&!/[?&](challenge|c|d5)=/.test(location.search)){var tr=0,ti=setInterval(function(){var b=box(),c=b&&[].filter.call(b.querySelectorAll('.kh2lv'),function(e){return keyOf(e)===was.k;})[0];
          if(c&&document.body.classList.contains('welcoming')&&!document.querySelector('.modal.on')){clearInterval(ti);c.click();setTimeout(watch,400);}else if(++tr>30){clearInterval(ti);watch();}},150);}
        else{try{if(type==='navigate')sessionStorage.removeItem(K);}catch(x){}watch();}})();
      /* from the hub's Challenge a friend: open this game's own challenge menu once it is drawn */if(location.hash==='#challenge-friend'){try{history.replaceState(null,'',location.pathname+location.search);}catch(e){}var tr=0,ti=setInterval(function(){var c=box()&&box().querySelector('#bDuelHome:not([hidden]),.kh2ch');if(c&&document.body.classList.contains('welcoming')){clearInterval(ti);c.click();}else if(++tr>40)clearInterval(ti);},150);}setInterval(function(){if(!document.hidden&&$('.kh2all'))apply();},60000);setInterval(function(){if(!document.hidden&&document.body.classList.contains('welcoming'))below();},4000);}
    if(box()&&box().children.length)go();else{var tries=0,iv=setInterval(function(){if((box()&&box().children.length)||++tries>80){clearInterval(iv);go();}},50);}
    /* About text: three lines, then Read more (the full text stays in the page) */
    var sa=document.querySelector('section.sa');if(sa&&!sa.querySelector('.kh2more')){sa.classList.add('kh2clamp');var rm=document.createElement('button');rm.type='button';rm.className='kh2more';rm.textContent='Read more';rm.onclick=function(){sa.classList.remove('kh2clamp');rm.remove();};sa.appendChild(rm);}
  }catch(e){}
})();
