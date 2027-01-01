#!/usr/bin/env python3
"""Builds the 3D sports games (Spare, Ski Jump, Biathlon) into the site.
Usage (from the repo root): python3 scripts/sports3d/build.py . [game ...]
Each page = lineup-family/base.css + sports.css, and lineup-family/core.js + shell.js + <game>/rules.js + <game>/ui.js.
The 3D comes from /games/three-sport.js and /games/s3d.js."""
import sys, os, json, html
HERE = os.path.dirname(os.path.abspath(__file__)); LF = os.path.join(HERE, '..', 'lineup-family')
OUT = sys.argv[1] if len(sys.argv) > 1 else '.'; ONLY = sys.argv[2:]
rd = lambda *p: open(os.path.join(*p), encoding='utf-8').read()
KIWI = '<g class="kiwi"><circle cx="130" cy="58" r="40" fill="#8a6a43" stroke="#141414" stroke-width="6"/><circle cx="130" cy="58" r="30" fill="#b6dc74"/><circle cx="130" cy="58" r="17" fill="#fffdf6" stroke="#141414" stroke-width="3"/><g class="eyes"><circle cx="124" cy="55" r="3.4" fill="#141414"/><circle cx="136" cy="55" r="3.4" fill="#141414"/></g><path d="M124 63 Q130 69 136 63" fill="none" stroke="#141414" stroke-width="2.8" stroke-linecap="round"/><circle class="cheek" cx="114" cy="64" r="4" fill="#f5a04c"/><circle class="cheek" cx="146" cy="64" r="4" fill="#f5a04c"/></g>'
def logo(art, label): return f'<div class="wlogo" role="img" aria-label="{label}"><svg viewBox="0 0 260 200" aria-hidden="true"><ellipse cx="130" cy="188" rx="96" ry="8" fill="rgba(20,20,20,.16)"/>{art}{KIWI}</svg></div>'
def mlogo(art): return f'<svg class="mlogo" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="34" r="26" fill="#8a6a43" stroke="currentColor" stroke-width="6"/><circle cx="50" cy="34" r="19" fill="#b6dc74"/><circle cx="50" cy="34" r="10" fill="#fffdf6" stroke="#141414" stroke-width="3"/><circle cx="46" cy="32" r="2.2" fill="#141414"/><circle cx="54" cy="32" r="2.2" fill="#141414"/><path d="M46 38 Q50 42 54 38" fill="none" stroke="#141414" stroke-width="2" stroke-linecap="round"/>{art}</svg>'
HOME_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M3 11.5 12 4l9 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 10.5V20h12v-9.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
HUB_SVG = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="2.4"/><rect x="13.5" y="3.5" width="7" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="2.4"/><rect x="3.5" y="13.5" width="7" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="2.4"/><rect x="13.5" y="13.5" width="7" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>'
HOWCSS = '<style>.hs{list-style:none;margin:12px 0 8px;padding:0;display:flex;flex-direction:column;gap:8px}.hs li{display:flex;align-items:center;gap:10px;padding:9px 11px;border:2px solid var(--ink);border-radius:14px;background:var(--card);font:700 .95rem/1.3 var(--body);color:var(--ink);text-align:left}.hs .n{flex:none;width:24px;height:24px;border-radius:50%;background:var(--ink);color:var(--card);display:grid;place-items:center;font:900 .8rem var(--body)}.hs .e{flex:none;width:30px;text-align:center;font-size:1.45rem;line-height:1}.hk{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:6px 0 12px}.hk span{padding:5px 10px;border-radius:999px;background:color-mix(in srgb,var(--ink) 7%,transparent);font:700 .8rem/1.2 var(--body);color:var(--mute)}.hi{margin:2px 0 4px;font:600 .95rem/1.4 var(--body);color:var(--ink);text-align:left}.hi b{font-weight:800}</style>'
SACSS = '<style>.sa{max-width:560px;margin:0 auto;padding:8px 24px 48px;color:var(--ink);font:400 15px/1.55 var(--body)}.sa h2{font:900 1.25rem/1.2 var(--body);margin:18px 0 6px;letter-spacing:-.01em}.sa h3{font:800 .78rem/1.2 var(--body);letter-spacing:.14em;text-transform:uppercase;color:var(--mute);margin:22px 0 8px}.sa p{margin:0 0 10px}.sa ol{margin:0 0 10px;padding-left:1.3em}.sa li{margin:0 0 4px}.sa ul.sam{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:8px}.sa ul.sam a{display:block;height:100%;padding:10px 12px;border:2px solid var(--ink);border-radius:14px;background:var(--card);color:var(--ink);text-decoration:none;font:700 .92rem/1.25 var(--body)}.sa ul.sam a span{display:block;margin-top:2px;font:400 .78rem/1.3 var(--body);color:var(--mute)}.sa .sall{margin:12px 0 0}.sa .sall a{color:inherit;font-weight:800}body:not(.welcoming) .sa{display:none}@media (max-width:330px){.sa ul.sam{grid-template-columns:1fr}}</style>'
SPORTS = [('higher/', 'Higher or Lower', 'Two things. Which one is bigger?'), ('connect/', 'Connect', 'Four clues. One hidden link.'), ('whoami/', 'Who Am I', 'Five clues. How few do you need?'), ('siege/', 'Siege', 'Load the trebuchet. Bring the castle down.'), ('plink/', 'Plink', 'Drop the ball. Read the bounce.'), ('drift/', 'Drift', 'One lap. One rival. Real car physics.'), ('timeline/', 'Timeline', 'Which came first? Put history in order.'), ('stackem/', "Stack 'Em", 'Work the crane. Build the tallest tower that stands.'), ('globe/', 'Globe', 'Drop a pin on the world. How close can you get?'), ('ballpark/', 'Ballpark', 'Guess the number. Bet on how sure you are.'), ('outlier/', 'Outlier', 'Five prompts. The less obvious, the better.'), ('pyramid/', 'Pyramid', 'Pair cards to 13. Clear the pyramid.'), ('cipher/', 'Cipher', 'Crack the code. Read the saying.'), ('hoops/', 'Hoops', 'Five spots. Fifteen balls.'), ('slugger/', 'Slugger', 'Ten pitches. Swing for the fence.'), ('toss/', 'Toss', 'Read the breeze. Find the hole.'), ('ramp/', 'Ramp', 'Stop the meter. Land the lit ring.'), ('skeet/', 'Skeet', 'Call pull. Lead the clay.'), ('sow/', 'Sow', 'Sow the stones. Fill your store.'), ('chain/', 'Chain', 'Every word starts where the last one ended.'), ('shove/', 'Shove', 'Slide four pucks. Deepest wins.'), ('knight/', 'Knight', 'Take every pawn in the fewest jumps.'), ('wordfall/', 'Wordfall', 'Letters fall. Words clear.'), ('jam/', 'Jam', 'Slide the cars. Free the red one.'), ('hive/', 'Hive', 'Seven letters. How many words?'), ('pinball/', 'Pinball', 'Same table. Top score wins.'), ('crowns/', 'Crowns', 'One crown per row, column and color.'), ('deal/', 'Deal', 'Play poker hands. Beat the targets.'), ('merge/', 'Merge', 'Drop fruit. Same fruit merge.'), ('tiles/', 'Tiles', 'Match the free tiles. Clear the stack.'), ('sweep/', 'Sweep', 'A minefield on a cube. No guessing.'), ('crossing/', 'Crossing', 'Learn the traffic. Hop the gaps.'), ('puck/', 'Puck', 'One finger. One table. One rival.'), ('brick/', 'Brick', 'Aim off the paddle. Clear the wall.'), ('coil/', 'Coil', 'Snake, remade as a race.'), ('labyrinth/', 'Labyrinth', 'Tilt the board. Mind the holes.'), ('break/', 'Break', 'Plan the pot. Leave the next one.'), ('penalty/', 'Penalty', 'Pick your corner. Read the run-up.'), ('darts/', 'Darts', 'Find the pull. Finish on a double.'), ('archery/', 'Archery', 'Draw. Settle. Read the wind.'), ('pinround/', 'Pin Round', 'Nine greens. One hidden read.'), ('spare/', 'Spare', 'Read the oil. Pick up the spare.'), ('skijump/', 'Ski Jump', 'Time the take-off. Ride the wind.'), ('biathlon/', 'Biathlon', 'Ski hard. Shoot steady.'), ('posts/', 'Posts', 'Read the conditions. Kick the goal.'), ('sticky/', 'Sticky', 'Read the batter. Set the trap.'), ('stones/', 'Stones', 'Read the ice.'), ('bowls/', 'Bowls', 'Read the green.'), ('slalom/', 'Slalom', 'Read the river.')]
# games in a daily set (see /daily5.js) get the small 'next game' bar
SETGAMES = {'outlier', 'globe', 'ballpark', 'timeline', 'connect', 'cipher', 'siege', 'plink', 'stackem', 'pinball', 'brick', 'wordfall', 'hive', 'posts', 'pin', 'archery', 'biathlon', 'darts', 'deal', 'crowns', 'jam', 'sweep', 'tiles', 'merge'}
D5 = '\n<script src="/daily5.js" defer></script>'
# games with a first-run lesson load the shared lesson kit before the game script
LESSONS = {'wordfall', 'crowns', 'deal'}
def page(g):
    url = 'https://kiwisart.com/' + g['path']; img = 'https://kiwisart.com/games/share/' + g['img']; e = html.escape
    ld = [{"@context": "https://schema.org", "@type": "VideoGame", "name": g['name'], "url": url, "description": g['desc'], "genre": ["Sports", "Puzzle"], "gamePlatform": "Web browser", "applicationCategory": "GameApplication", "operatingSystem": "Any", "isAccessibleForFree": True, "inLanguage": "en", "image": img, "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"}, "author": {"@type": "Organization", "name": "Kiwi’s Art", "url": "https://kiwisart.com"}, "isPartOf": {"@type": "CollectionPage", "name": "Kiwi’s Art Games", "url": "https://kiwisart.com/games/"}},
          {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "Games", "item": "https://kiwisart.com/games/"}, {"@type": "ListItem", "position": 2, "name": g['name'], "item": url}]}]
    # About block: six games, never the whole list (Jan 1 2027). The live pages pick six from the same hub category; see scripts/qa/about_six_games.py
    _o = [x for x in SPORTS if x[0] != g['path']]; _k = next((i for i, x in enumerate(SPORTS) if x[0] == g['path']), 0) % max(1, len(_o))
    more = ''.join(f'<li><a href="https://kiwisart.com/{p}">{t}<span>{s}</span></a></li>' for p, t, s in (_o[_k:] + _o[:_k])[:6])
    steps = ''.join(f'<li>{t}</li>' for _, t in g['steps']); li = ''.join(f'<li><span class="n">{i + 1}</span><span class="e">{em}</span><span>{t}</span></li>' for i, (em, t) in enumerate(g['steps']))
    return f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#e6f2fd" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#0f1b2e" media="(prefers-color-scheme: dark)"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="{e(g['name'])}"><meta name="description" content="{e(g['desc'])}"><meta property="og:title" content="{e(g['seo'])}"><meta property="og:description" content="{e(g['tag'])} {e(g['og'])}"><meta property="og:type" content="website"><meta name="google-adsense-account" content="ca-pub-1918382369099424">
<!-- {g['name']}, part of Games on kiwisart.com. Copyright (c) 2026 Kiwi’s Art, kiwisart.com. All rights reserved. -->
<link rel="icon" href="/games/icons/icon-v2.svg" type="image/svg+xml"><link rel="icon" href="/games/icons/icon-192-v2.png" sizes="192x192" type="image/png"><link rel="apple-touch-icon" href="/games/icons/apple-touch-icon-v2.png"><title>{e(g['name'])} · {e(g['kind'])} | Kiwi’s Art Games</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Libre+Franklin:wght@400;500;700;800;900&display=swap">
<style>{rd(LF, 'base.css')}</style><style>{rd(LF, 'extra.css')}</style><style>{rd(HERE, 'sports.css')}</style>
<link rel="canonical" href="{url}"><meta property="og:url" content="{url}"><meta property="og:site_name" content="Kiwi’s Art Games"><meta property="og:image" content="{img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="{e(g['name'])}: {e(g['tag'])}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{e(g['seo'])}"><meta name="twitter:description" content="{e(g['desc'])}"><meta name="twitter:image" content="{img}">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
<script>/* kaboot1: nothing shows until the game’s home screen is fully drawn, so a half-built screen never flashes. Leaderboard buttons stay hidden from the first paint. */(function(){{var d=document.documentElement,t0=Date.now();d.classList.add('ka-boot');try{{if(localStorage.getItem('ka-lb-owner')!=='1')d.classList.add('ka-lboff');}}catch(e){{d.classList.add('ka-lboff');}}function go(){{d.classList.remove('ka-boot');}}function chk(){{var l=document.getElementById('levels');if(!l||l.children.length||Date.now()-t0>2500)go();else setTimeout(chk,40);}}document.addEventListener('DOMContentLoaded',chk);setTimeout(go,4000);}})();</script><style id="kaBoot">html.ka-boot body{{opacity:0}}html.ka-lboff #bLb,html.ka-lboff #bLbOpen,html.ka-lboff #gp,html.ka-lboff #postedNote,html.ka-lboff #mLb,html.ka-lboff #wBoard,html.ka-lboff #lbWrap,html.ka-lboff #lbModal,html.ka-lboff .lbask,html.ka-lboff [data-openboard],html.ka-lboff p.lbn{{display:none!important}}</style>
</head>
<body class="welcoming">
<section class="welcome" id="home" aria-label="Welcome">
  <a class="hubIcon" id="bMore" href="https://kiwisart.com/games/" aria-label="More games" title="More games">{HUB_SVG}</a>
  {logo(g['art'], g['name'] + ' logo')}
  <p class="umb">Games</p><h1>{g['name']}</h1>
  <p class="tag">{g['tag']}<span class="tstreak" id="tStreak" hidden title="Day streak">🔥 <span id="streak">0</span></span></p>
  <div class="wlevels" id="levels"></div>
  <div class="wrow"><button class="btn" id="bHow" type="button">How to play</button><button class="btn" id="bLb" type="button">Leaderboard</button></div>
  <div class="ad" id="ad1"></div>
  <p class="wday" id="dateline" hidden></p>
  <p class="copy">&copy; 2026 Kiwi&rsquo;s Art &middot; <a href="https://kiwisart.com/games/privacy.html" target="_blank" rel="noopener">Privacy</a> &middot; <a href="https://kiwisart.com/games/terms.html" target="_blank" rel="noopener">Terms</a></p>
</section>
<!-- seo-about -->
<section class="sa" aria-labelledby="saT">{SACSS}
<h2 id="saT">About {g['name']}</h2>
<p>{g['about']}</p>
<h3>How to play</h3>
<p>Goal: {g['goal']}</p>
<ol>{steps}</ol>
<h3>More sports games</h3><ul class="sam">{more}</ul>
<p class="sall"><a href="https://kiwisart.com/games/">See all games &rsaquo;</a></p>
</section>
<!-- /seo-about -->
<div class="wrap" id="game">
  <header class="top">
    <button class="btn help" id="bBack" type="button" aria-label="Home" title="Home">{HOME_SVG}</button>
    <div class="brand">{mlogo(g['mart'])}<div><p class="umb">Games</p><h1>{g['name']}</h1><p class="day" id="dayChip"></p></div></div>
    <button class="btn help" id="bHelp" type="button" aria-label="How to play" title="How to play">?</button>
  </header>
  <main class="play">
  {g['bar']}
  <div class="g3wrap" id="g3wrap"><canvas class="g3cv" id="cv" role="img" aria-label="{e(g['cvlabel'])}"></canvas>{g.get('overlay', '')}<div class="g3big" id="big"></div><button class="g3snd" id="bSnd" type="button" aria-label="Sound" title="Sound">🔊</button></div>
  <p class="status" id="msg" aria-live="polite"></p>
  <div class="g3ctl" id="ctl">{g['ctl']}</div>
  <div class="ad" id="ad2"></div>
  </main>
</div>
<div class="modal" id="mHow"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="howTitle">
  <div class="eyebrow">How to play</div><h2 id="howTitle">{g['howtitle']}</h2>{HOWCSS}
  <p class="hi"><b>Goal:</b> {g['goal']}</p><ol class="hs">{li}</ol>
  <div class="hk">{''.join(f'<span>{c}</span>' for c in g['chips'])}</div>
  <button class="btn primary" onclick="closeM('mHow')">Got it</button></div></div>
<div class="modal" id="mWin"><div class="sheet center">
  <div class="eyebrow" id="wEyebrow"></div><h2 id="wTitle"></h2>
  <div class="big" id="wBig">0</div><span class="badge" id="wBadge"></span>
  <div class="cstats" id="wStats"></div><p class="wnext" id="wNote" hidden></p>
  <div class="lbask" id="gp"><h3>🏆 Get on today's leaderboard</h3><div class="lbf"><input id="nm" maxlength="16" placeholder="Your name" autocomplete="nickname" aria-label="Your name"><button class="btn" id="bPost" type="button">Post</button></div></div>
  <p class="postedNote" id="postedNote" hidden></p>
  <div class="acts"><button class="btn primary" id="bNext" type="button" hidden>Next level</button><button class="btn" id="bShare" type="button">Share</button><button class="btn" id="bSeeBoard" type="button">👀 Look again</button>
    <button class="btn" id="bLbOpen" type="button">Leaderboard</button><button class="btn" id="bWAgain" type="button" hidden>Practice</button><button class="btn" id="bWHome" type="button">Home</button></div>
  <div class="ad" id="ad3"></div></div></div>
<div class="modal" id="mLb"><div class="sheet" role="dialog" aria-modal="true" aria-label="Leaderboard">
  <div class="eyebrow" style="text-align:center">Today’s leaderboard</div><div class="lbtabs" id="lbLv"></div><div id="lbBody" style="min-height:80px"></div>
  <button class="btn" onclick="closeM('mLb')">Close</button></div></div>
<div class="toast" id="toast"></div>
<script src="/tally/config.js" onerror="void 0"></script>
{'<script src="/lesson.js?v=2"></script>' if g["dir"] in LESSONS else ""}<script src="/games/three-sport.js?v=1"></script><script src="/games/s3d.js?v=13"></script>{''.join(f'<script src="/games/{l}"></script>' for l in g.get("libs", []))}
<script>
(function(){{
{rd(LF, 'core.js')}
{rd(HERE, 'shell.js')}
{rd(HERE, 'chal.js')}
{rd(HERE, g['dir'], 'rules.js')}
{rd(HERE, g['dir'], 'ui.js')}
}})();
</script>
<script src="/games/app.js"></script>
<script src="/names.js"></script>{D5 if g["dir"] in SETGAMES else ""}
</body></html>
'''
GAMES = {}
exec(rd(HERE, 'games.py'))
for k, g in GAMES.items():
    if ONLY and k not in ONLY: continue
    d = os.path.join(OUT, g['path']); os.makedirs(d, exist_ok=True); open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(page(g)); print('built', g['path'])
