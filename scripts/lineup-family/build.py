#!/usr/bin/env python3
"""Builds LineUp Run, LineUp Duel and LineUp Levels into the site repo.
Usage (from the repo root): python3 scripts/lineup-family/build.py .
Source lives next to this file: core.js + <game>.js, base.css (LineUp's stylesheet) + extra.css."""
import sys, os, json, html
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/kiwisart-website'
rd = lambda n: open(os.path.join(HERE, n), encoding='utf-8').read()

KIWI = '''<g class="kiwi"><circle cx="130" cy="58" r="40" fill="#8a6a43" stroke="#141414" stroke-width="6"/><circle cx="130" cy="58" r="30" fill="#b6dc74"/><circle cx="130" cy="58" r="17" fill="#fffdf6" stroke="#141414" stroke-width="3"/><g class="eyes"><circle cx="124" cy="55" r="3.4" fill="#141414"/><circle cx="136" cy="55" r="3.4" fill="#141414"/></g><path d="M124 63 Q130 69 136 63" fill="none" stroke="#141414" stroke-width="2.8" stroke-linecap="round"/><circle class="cheek" cx="114" cy="64" r="4" fill="#f5a04c"/><circle class="cheek" cx="146" cy="64" r="4" fill="#f5a04c"/></g>'''
def tiles(rows):
    """rows: list of list of (letter, fill)"""
    out = ['<g class="tiles" font-family="\'Libre Franklin\',system-ui,sans-serif" font-weight="900" font-size="22" text-anchor="middle" stroke="#141414" stroke-width="4">']
    txt = []
    for ri, row in enumerate(rows):
        n = len(row); w = 40; gap = 6; x0 = 130 - (n * w + (n - 1) * gap) / 2; y = 112 + ri * 38
        for ci, (ch, fill) in enumerate(row):
            x = x0 + ci * (w + gap)
            out.append(f'<rect x="{x:.0f}" y="{y}" width="{w}" height="34" rx="8" fill="{fill}"/>')
            if ch: txt.append(f'<text x="{x + w / 2:.0f}" y="{y + 25}">{ch}</text>')
    out.append('<g fill="#141414" stroke="none">' + ''.join(txt) + '</g></g>')
    return ''.join(out)
def logo(rows, label):
    return f'''<div class="wlogo" role="img" aria-label="{label}"><svg viewBox="0 0 260 200" aria-hidden="true"><ellipse cx="130" cy="188" rx="96" ry="8" fill="rgba(20,20,20,.16)"/>{tiles(rows)}{KIWI}</svg>
<svg viewBox="0 0 260 200" aria-hidden="true" class="sp"><g><circle cx="22" cy="40" r="6" fill="#46bfae"/><circle cx="240" cy="34" r="5" fill="#f5a04c"/><circle cx="62" cy="14" r="5" fill="#ee7aa9"/><path d="M226 80 l7 -12 l7 12 z" fill="#a78bea"/></g></svg></div>'''
MLOGO = '''<svg class="mlogo" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="34" r="26" fill="#8a6a43" stroke="currentColor" stroke-width="6"/><circle cx="50" cy="34" r="19" fill="#b6dc74"/><circle cx="50" cy="34" r="10" fill="#fffdf6" stroke="#141414" stroke-width="3"/><circle cx="46" cy="32" r="2.2" fill="#141414"/><circle cx="54" cy="32" r="2.2" fill="#141414"/><path d="M46 38 Q50 42 54 38" fill="none" stroke="#141414" stroke-width="2" stroke-linecap="round"/><g stroke="currentColor" stroke-width="4"><rect x="10" y="52" width="26" height="26" rx="5" fill="%s"/><rect x="38" y="52" width="26" height="26" rx="5" fill="%s"/><rect x="66" y="52" width="26" height="26" rx="5" fill="%s"/></g></svg>'''
HOME_SVG = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M3 11.5 12 4l9 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 10.5V20h12v-9.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
HUB_SVG = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="2.4"/><rect x="13.5" y="3.5" width="7" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="2.4"/><rect x="3.5" y="13.5" width="7" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="2.4"/><rect x="13.5" y="13.5" width="7" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>'
HOWCSS = '<style>.hs{list-style:none;margin:12px 0 8px;padding:0;display:flex;flex-direction:column;gap:8px}.hs li{display:flex;align-items:center;gap:10px;padding:9px 11px;border:2px solid var(--ink);border-radius:14px;background:var(--card);font:700 .95rem/1.3 var(--body);color:var(--ink);text-align:left}.hs .n{flex:none;width:24px;height:24px;border-radius:50%;background:var(--ink);color:var(--card);display:grid;place-items:center;font:900 .8rem var(--body)}.hs .e{flex:none;width:30px;text-align:center;font-size:1.45rem;line-height:1}.hk{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:6px 0 12px}.hk span{padding:5px 10px;border-radius:999px;background:color-mix(in srgb,var(--ink) 7%,transparent);font:700 .8rem/1.2 var(--body);color:var(--mute)}.hi{margin:2px 0 4px;font:600 .95rem/1.4 var(--body);color:var(--ink);text-align:left}.hi b{font-weight:800}</style>'
SACSS = '<style>.sa{max-width:560px;margin:0 auto;padding:8px 24px 48px;color:var(--ink);font:400 15px/1.55 var(--body)}.sa h2{font:900 1.25rem/1.2 var(--body);margin:18px 0 6px;letter-spacing:-.01em}.sa h3{font:800 .78rem/1.2 var(--body);letter-spacing:.14em;text-transform:uppercase;color:var(--mute);margin:22px 0 8px}.sa p{margin:0 0 10px}.sa ol{margin:0 0 10px;padding-left:1.3em}.sa li{margin:0 0 4px}.sa ul.sam{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:8px}.sa ul.sam a{display:block;height:100%;padding:10px 12px;border:2px solid var(--ink);border-radius:14px;background:var(--card);color:var(--ink);text-decoration:none;font:700 .92rem/1.25 var(--body)}.sa ul.sam a span{display:block;margin-top:2px;font:400 .78rem/1.3 var(--body);color:var(--mute)}.sa .sall{margin:12px 0 0}.sa .sall a{color:inherit;font-weight:800}body:not(.welcoming) .sa{display:none}@media (max-width:330px){.sa ul.sam{grid-template-columns:1fr}}</style>'
FAMILY = [('lineup/', 'LineUp', 'Guess the rows. Never repeat.'), ('lineuprun/', 'LineUp Run', 'Solve a row. Earn the next.'), ('lineupduel/', 'LineUp Duel', 'Find the greens. Beat the bot.'), ('lineup/levels/', 'LineUp Levels', 'Fifty levels. Five worlds.'), ('make/?g=lineup', 'Make a LineUp', 'Build one. Stump a friend.'), ('make/?vs=showdown', 'LineUp Duel vs a friend', 'Same rules. Take turns from anywhere.')]

def how(title, goal, steps, chips, vis=''):
    li = ''.join(f'<li><span class="n">{i + 1}</span><span class="e">{e}</span><span>{t}</span></li>' for i, (e, t) in enumerate(steps))
    return f'''<div class="modal" id="mHow"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="howTitle">
  <div class="eyebrow">How to play</div><h2 id="howTitle">{title}</h2>{vis}{HOWCSS}
  <p class="hi"><b>Goal:</b> {goal}</p><ol class="hs">{li}</ol>
  <div class="hk">{''.join(f'<span>{c}</span>' for c in chips)}</div>
  <button class="btn primary" onclick="closeM('mHow')">Got it</button></div></div>'''

def page(g):
    url = 'https://kiwisart.com/' + g['path']
    img = 'https://kiwisart.com/games/share/' + g['img']
    ld = [{"@context": "https://schema.org", "@type": "VideoGame", "name": g['name'], "url": url, "description": g['desc'], "genre": ["Puzzle", "Word puzzle"], "gamePlatform": "Web browser", "applicationCategory": "GameApplication", "operatingSystem": "Any", "isAccessibleForFree": True, "inLanguage": "en", "image": img, "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"}, "author": {"@type": "Organization", "name": "Kiwi’s Art", "url": "https://kiwisart.com"}, "isPartOf": {"@type": "CollectionPage", "name": "Kiwi’s Art Games", "url": "https://kiwisart.com/games/"}},
          {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "Games", "item": "https://kiwisart.com/games/"}, {"@type": "ListItem", "position": 2, "name": g['name'], "item": url}]}]
    e = html.escape
    more = ''.join(f'<li><a href="https://kiwisart.com/{p}">{t}<span>{s}</span></a></li>' for p, t, s in FAMILY if p != g['path'])
    steps = ''.join(f'<li>{t}</li>' for _, t in g['steps'])
    return f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#e6f2fd" media="(prefers-color-scheme: light)"><meta name="theme-color" content="#0f1b2e" media="(prefers-color-scheme: dark)"><meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="{e(g['name'])}"><meta name="description" content="{e(g['desc'])}"><meta property="og:title" content="{e(g['seo'])}"><meta property="og:description" content="{e(g['tag'])} {e(g['og'])}"><meta property="og:type" content="website"><meta name="google-adsense-account" content="ca-pub-1918382369099424">
<!-- {g['name']}, part of Games on kiwisart.com. Copyright (c) 2026 Kiwi’s Art, kiwisart.com. All rights reserved. -->
<link rel="icon" href="/games/icons/icon.svg" type="image/svg+xml"><link rel="icon" href="/games/icons/icon-192.png" sizes="192x192" type="image/png"><link rel="apple-touch-icon" href="/games/icons/apple-touch-icon.png"><title>{e(g['name'])} · {e(g['kind'])} | Kiwi’s Art Games</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Libre+Franklin:wght@400;500;700;800;900&display=swap">
<style>{rd('base.css')}</style><style>{rd('extra.css')}</style>
<link rel="canonical" href="{url}"><meta property="og:url" content="{url}"><meta property="og:site_name" content="Kiwi’s Art Games"><meta property="og:image" content="{img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="{e(g['name'])}: {e(g['tag'])}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{e(g['seo'])}"><meta name="twitter:description" content="{e(g['desc'])}"><meta name="twitter:image" content="{img}">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
<script>/* kaboot1: nothing shows until the game’s home screen is fully drawn, so a half-built screen never flashes. Leaderboard buttons stay hidden from the first paint. */(function(){{var d=document.documentElement,t0=Date.now();d.classList.add('ka-boot');try{{if(localStorage.getItem('ka-lb-owner')!=='1')d.classList.add('ka-lboff');}}catch(e){{d.classList.add('ka-lboff');}}function go(){{d.classList.remove('ka-boot');}}function chk(){{var l=document.getElementById('levels');if(!l||l.children.length||Date.now()-t0>2500)go();else setTimeout(chk,40);}}document.addEventListener('DOMContentLoaded',chk);setTimeout(go,4000);}})();</script><style id="kaBoot">html.ka-boot body{{opacity:0}}html.ka-lboff #bLb,html.ka-lboff #bLbOpen,html.ka-lboff #gp,html.ka-lboff #postedNote,html.ka-lboff #mLb,html.ka-lboff #wBoard,html.ka-lboff #lbWrap,html.ka-lboff #lbModal,html.ka-lboff .lbask,html.ka-lboff [data-openboard],html.ka-lboff p.lbn{{display:none!important}}</style>
</head>
<body class="welcoming">
<section class="welcome" id="home" aria-label="Welcome">
  <a class="hubIcon" id="bMore" href="https://kiwisart.com/games/" aria-label="More games" title="More games">{HUB_SVG}</a>
  {g['logo']}
  <p class="umb">Games</p><h1>{g['name']}</h1>
  <p class="tag">{g['tag']}<span class="tstreak" id="tStreak" hidden title="Day streak">🔥 <span id="streak">0</span></span></p>
  {g['home']}
  <div class="wrow"><button class="btn" id="bHow" type="button">How to play</button>{g.get('homebtn', '')}</div>
  <div class="ad" id="ad1"></div>
  <p class="wday" id="dateline" hidden></p>
  <p class="copy">&copy; 2026 Kiwi&rsquo;s Art &middot; <a href="https://kiwisart.com" target="_blank" rel="noopener">kiwisart.com</a> &middot; <a href="https://kiwisart.com/games/privacy.html" target="_blank" rel="noopener">Privacy</a> &middot; <a href="https://kiwisart.com/games/terms.html" target="_blank" rel="noopener">Terms</a></p>
</section>
<!-- seo-about -->
<section class="sa" aria-labelledby="saT">{SACSS}
<h2 id="saT">About {g['name']}</h2>
<p>{g['about']}</p>
<h3>How to play</h3>
<p>Goal: {g['goal']}</p>
<ol>{steps}</ol>
<h3>More from the LineUp family</h3><ul class="sam">{more}</ul>
<p class="sall"><a href="https://kiwisart.com/games/">See all games &rsaquo;</a></p>
</section>
<!-- /seo-about -->
<div class="wrap" id="game">
  <header class="top">
    <button class="btn help" id="bBack" type="button" aria-label="Home" title="Home">{HOME_SVG}</button>
    <div class="brand">{MLOGO % g['mcol']}<div><p class="umb">Games</p><h1>{g['name']}</h1><p class="day" id="dayChip"></p></div></div>
    <button class="btn help" id="bHelp" type="button" aria-label="How to play" title="How to play">?</button>
  </header>
  <main class="play">
  {g['bar']}
  <p class="status" id="msg" aria-live="polite"></p>
  <div class="rgrid" id="grid" role="grid" aria-label="Word grid"></div>
  <div class="rhist" id="hist" aria-label="Guesses for this row"></div>
  <div class="rkb" id="kb" aria-label="Keyboard"></div>
  {g.get('afterkb', '')}
  <div class="ad" id="ad2"></div>
  </main>
</div>
{how(g['howtitle'], g['goal'], g['steps'], g['chips'])}
{g['modals']}
<div class="toast" id="toast"></div>
<script src="/tally/config.js" onerror="void 0"></script>
<script src="/lineup/config.js" onerror="void 0"></script>
<script src="/lineup/data.js"></script>
<script>
(function(){{
{rd('core.js')}
{''.join(rd(f) + chr(10) for f in g['js'].split('+'))}
}})();
</script>
<script src="/games/app.js"></script>
<script src="/names.js"></script>
</body></html>
'''

LB = '''<div class="modal" id="mLb"><div class="sheet" role="dialog" aria-modal="true" aria-label="Leaderboard">
  <div class="eyebrow" style="text-align:center">Today’s leaderboard</div>
  <div class="lbtabs" id="lbLv"></div>
  <div id="lbBody" style="min-height:80px"></div>
  <button class="btn" onclick="closeM('mLb')">Close</button></div></div>'''
POST = '''<div class="lbask" id="gp"><h3>🏆 Get on today's leaderboard</h3>
    <div class="lbf"><input id="nm" maxlength="16" placeholder="Your name" autocomplete="nickname" aria-label="Your name"><button class="btn" id="bPost" type="button">Post</button></div></div>
  <p class="postedNote" id="postedNote" hidden></p>'''
G, Y, I, B, P = '#6cc36c', '#f6c344', '#fffdf6', '#5aa9ee', '#ee7aa9'

RUN = dict(path='lineuprun/', name='LineUp Run', js='run.js', img='lineuprun.jpg?v=1', kind='Free Endless Word Guessing Game',
    seo='LineUp Run – Free Endless Word Guessing Game', tag='Solve a row. Earn the next.', og='One daily run, the same words for everyone.',
    desc='An endless word run. Guess each five-letter row with color clues, win guesses back when you solve it, and never repeat a letter in a column. Free, no sign-up.',
    about='One run a day, the same words for everyone. Free, no sign-up.',
    goal='Solve as many rows as you can before your guesses run out.',
    logo=logo([[('R', G), ('U', G), ('N', G), ('', Y), ('', I)], [('', I), ('', I), ('', I), ('', I), ('', I)]], 'LineUp Run logo: a smiling kiwi above rows of letter tiles'), mcol=(G, G, Y),
    home='<div class="chal" id="chalBox" hidden></div><div class="wlevels" id="levels"></div>', homebtn='<button class="btn" id="bLb" type="button">Leaderboard</button>',
    bar='''<div class="bar" id="bar"><div class="meter"><b id="gRows">0</b><span>Rows</span></div><div class="meter"><b id="gPts">0</b><span>Points</span></div>
    <button class="btn" id="bEnd" type="button">End run</button><button class="btn primary" id="bRes" type="button" hidden>Result</button><button class="btn" id="bAgain" type="button" hidden>New run</button></div>
  <div class="bankw"><span>Guesses</span><div id="bank" aria-hidden="true"></div><b id="bankN">8</b><span class="stk" id="gStreak" hidden></span></div>''',
    howtitle='Keep the run alive',
    steps=[('⌨️', 'Guess the hidden five-letter word'), ('🟩', 'Solve it and you win guesses back'), ('🚫', 'No letter repeats in a column of locked rows'), ('⛽', 'Out of guesses? The run ends')],
    chips=['Green = right spot', 'Yellow = wrong spot', 'Red = that column already has it', 'Fewer guesses = more points', '🔥 Quick rows in a row multiply points', 'Later rows pay back less'],
    modals='''<div class="modal" id="mWin"><div class="sheet center">
  <div class="eyebrow" id="wEyebrow">Run over</div><h2 id="wTitle">Good run</h2><p class="wsent" id="wSent" hidden></p>
  <div class="big" id="wBig">0</div><span class="badge">Rows solved</span><p class="wmiss" id="wMiss"></p>
  <div class="cstats"><div class="cstat"><b id="wPts">0</b><span>Points</span></div><div class="cstat"><b id="wUsed">0</b><span>Guesses</span></div><div class="cstat"><b id="wAvg">–</b><span>Per row</span></div><div class="cstat"><b id="wBest">–</b><span>Best rows</span></div></div>
  ''' + POST + '''
  <div class="acts"><button class="btn primary" id="bSend" type="button">Send this run</button><button class="btn" id="bShare" type="button">Share</button><button class="btn" id="bSeeBoard" type="button">👀 See the board</button>
    <button class="btn" id="bLbOpen" type="button">Leaderboard</button><button class="btn" id="bWAgain" type="button">New run</button><button class="btn" id="bWPrac" type="button">Practice run</button>
    <a class="btn mkbtn" href="/lineupduel/">⚔️ LineUp Duel</a><button class="btn" id="bWHome" type="button">Home</button></div>
  <div class="ad" id="ad3"></div></div></div>''' + LB)

DUEL = dict(path='lineupduel/', name='LineUp Duel', js='duel.js+duel-chal-a.js+../sports3d/chal.js+duel-chal-b.js', img='lineupduel.jpg?v=1', kind='Free Word Duel Game vs a Bot',
    seo='LineUp Duel – Free Word Duel Game vs a Bot', tag='Find the greens. Beat the bot.', og='A new duel every day.',
    desc='Take turns with a bot on one hidden word grid. Every green square you find is yours, and solving a row scores three more. Free, no sign-up.',
    about='A new duel every day at three bot levels, or take turns with a friend on the same rules. Free, no sign-up.',
    goal='Score more than the bot on one shared grid of five hidden words.',
    logo=logo([[('D', B), ('U', P), ('E', B), ('L', P), ('', I)], [('', I), ('', B), ('', I), ('', I), ('', P)]], 'LineUp Duel logo: a smiling kiwi above blue and pink letter tiles'), mcol=(B, P, I),
    home='<div class="wlevels" id="levels"></div>', homebtn='<button class="btn" id="bLb" type="button">Leaderboard</button><a class="btn frn" id="bFriend" href="/make/?vs=showdown">🆚 Play a friend</a>',
    bar='''<div class="sbd"><div class="sp me" id="sbMe"><span>You</span><b id="sMe">0</b></div><span class="vs">vs</span><div class="sp bot" id="sbBot"><span id="botName">Bot</span><b id="sBot">0</b></div></div>
  <div class="bar" id="bar" style="margin:4px 0"><button class="btn primary" id="bRes" type="button" hidden>Result</button><button class="btn" id="bAgain" type="button" hidden>New duel</button></div>''',
    afterkb='<div class="quitrow"><button class="btn reveal" id="bQuit" type="button">Resign</button></div>',
    howtitle='Claim the grid',
    steps=[('👆', 'Tap a row and guess a five-letter word'), ('🟦', 'Each new green square is yours: +1'), ('✅', 'Solve the row for +3 more'), ('🤖', 'Then the bot guesses. It sees what you see')],
    chips=['Blue = yours', 'Pink = the bot’s', 'Yellow = in that row, wrong spot', 'No letter repeats in a column', 'All five rows solved ends it'],
    modals='''<div class="modal" id="mWin"><div class="sheet center">
  <div class="eyebrow" id="wEyebrow">Duel over</div><h2 id="wTitle">You win!</h2>
  <div class="big" id="wBig">0–0</div><span class="badge">Final score</span>
  <div class="cstats"><div class="cstat"><b id="wRows">0</b><span>Rows you solved</span></div><div class="cstat"><b id="wSq">0</b><span>Your squares</span></div><div class="cstat"><b id="wRec">0–0</b><span>Won–lost</span></div></div>
  ''' + POST + '''
  <div class="acts"><button class="btn primary" id="bShare" type="button">Share</button><button class="btn" id="bSeeBoard" type="button">👀 See the board</button><button class="btn" id="bNext" type="button">Next bot</button>
    <button class="btn" id="bLbOpen" type="button">Leaderboard</button><button class="btn" id="bWAgain" type="button">New duel</button>
    <a class="btn frn" id="bWFriend" href="/make/?vs=showdown">🆚 Now duel a friend</a><button class="btn" id="bWHome" type="button">Home</button></div>
  <div class="ad" id="ad3"></div></div></div>''' + LB)

LEVELS = dict(path='lineup/levels/', name='LineUp Levels', js='lvdefs.js+lvstars.js+levels.js', img='lineuplevels.jpg?v=1', kind='Free Word Grid Game with 50 Levels',
    seo='LineUp Levels – Free Word Grid Game with 50 Levels', tag='Fifty levels. Five worlds.', og='Earn stars for fewer guesses.',
    desc='Climb fifty levels of LineUp across five worlds. Each level adds a twist to the hidden word grid: fewer clues, a guess budget, a clock, greens only, bigger grids. Earn stars for fewer guesses and streaks for quick rows. Free, no sign-up.',
    about='Fifty levels in five worlds, with a new grid on every try. Free, no sign-up.',
    goal='Every row is a hidden word. Solve the grid in as few guesses as you can.',
    logo=logo([[('L', G), ('E', G), ('V', Y), ('E', I), ('L', I)], [('★', Y), ('★', Y), ('★', Y)]], 'LineUp Levels logo: a smiling kiwi above letter tiles and three stars'), mcol=(G, Y, I),
    home='<p class="lvtot" id="lvTot"></p><div class="lvw" id="lvGrid"></div><button class="btn primary" id="bResume" type="button" hidden>Resume</button>', homebtn='<a class="btn" href="/lineup/">Daily LineUp</a>',
    bar='''<div class="bar" id="bar"><div class="meter"><b id="gUsed">0</b><span>Guesses</span></div><div class="meter"><b id="gStars">★★★</b><span>On track for</span></div><div class="meter" ><b id="gClock" hidden></b></div>
    <button class="btn reveal" id="bGive" type="button">Reveal</button><button class="btn primary" id="bRes" type="button" hidden>Result</button></div>
  <div class="lvrow"><div class="lvbar"><i id="lvFill"></i><u id="lvT3"></u><u id="lvT2"></u></div><span class="stk" id="gStreak" hidden></span></div>''',
    howtitle='Climb the ladder',
    steps=[('👆', 'Tap a row and type a word'), ('🟩', 'Colors show how close that row is'), ('🚫', 'No letter twice in a column or box'), ('⭐', 'Fewer guesses earn more stars'), ('🔥', 'Two quick rows running wins a guess back')],
    chips=['Gold letters are given', 'Red = a repeated letter', '🎯 Ace = solved on the first guess', 'Clear a level to unlock the next', 'Every try is a new grid'],
    modals='''<div class="modal" id="mIntro"><div class="sheet center"><div class="inhead"><div class="inbig" id="inBig" aria-hidden="true"></div><div class="eyebrow" id="inNum" style="color:#141414">Level 1</div><h2 id="inName">Warm Up</h2><div class="inlv" id="inLv"></div></div>
  <p class="hi" id="inNew" style="font:700 1rem/1.4 var(--body);margin:0;text-align:center"></p><div class="hk" id="inChips" style="margin:0"></div><p class="wnext" id="inGoal"></p><button class="btn primary" id="bInGo" type="button">Start</button></div></div>
<div class="modal" id="mWin"><div class="sheet center">
  <div class="eyebrow" id="wEyebrow">Level</div><h2 id="wTitle">Level cleared</h2>
  <div class="wstars" id="wStars" role="img">★★★</div><p class="wmed" id="wMed" hidden></p>
  <div class="cstats"><div class="cstat"><b id="wUsed">0</b><span>Guesses</span></div><div class="cstat"><b id="wTime">0:00</b><span>Time</span></div><div class="cstat"><b id="wBest">–</b><span>Best</span></div></div>
  <p class="wnext" id="wNext"></p>
  <div class="acts"><button class="btn primary" id="bNext" type="button">Next level</button><button class="btn" id="bRetry" type="button">Replay</button>
    <button class="btn" id="bShare" type="button">Share</button><button class="btn" id="bSeeBoard" type="button">👀 See the board</button><button class="btn" id="bWHome" type="button">All levels</button></div>
  <div class="ad" id="ad3"></div></div></div>''')

for g in (RUN, DUEL, LEVELS):
    d = os.path.join(OUT, g['path']); os.makedirs(d, exist_ok=True)
    open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(page(g)); print('built', g['path'])
# lineup/data.js (LINEUP_BANK + LINEUP_DICT) lives in the repo and is shared with lineup/index.html; it is not rebuilt here.
