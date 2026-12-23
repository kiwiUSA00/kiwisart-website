#!/usr/bin/env python3
"""Share preview images (1200x630) for the LineUp family, in the style of the site's other previews.
Usage: python3 mk.py /path/to/kiwisart-website
Needs: playwright + Chrome, and `npm i @fontsource/libre-franklin` in this folder (fonts are read from node_modules)."""
import sys, os, asyncio, base64
from playwright.async_api import async_playwright
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/kiwisart-website'
def font(w):
    b = open(f'{HERE}/node_modules/@fontsource/libre-franklin/files/libre-franklin-latin-{w}-normal.woff2', 'rb').read()
    return f"@font-face{{font-family:'LF';font-weight:{w};src:url(data:font/woff2;base64,{base64.b64encode(b).decode()}) format('woff2')}}"
FONTS = ''.join(font(w) for w in (500, 700, 800, 900))
KIWI = '<g><circle cx="130" cy="58" r="40" fill="#8a6a43" stroke="#141414" stroke-width="6"/><circle cx="130" cy="58" r="30" fill="#b6dc74"/><circle cx="130" cy="58" r="17" fill="#fffdf6" stroke="#141414" stroke-width="3"/><circle cx="124" cy="55" r="3.4" fill="#141414"/><circle cx="136" cy="55" r="3.4" fill="#141414"/><path d="M124 63 Q130 69 136 63" fill="none" stroke="#141414" stroke-width="2.8" stroke-linecap="round"/><circle cx="114" cy="64" r="4" fill="#f5a04c"/><circle cx="146" cy="64" r="4" fill="#f5a04c"/></g>'
G, Y, I, B, P = '#6cc36c', '#f6c344', '#fffdf6', '#5aa9ee', '#ee7aa9'
def tiles(rows, kiwi=True, y0=112):
    out = ['<svg viewBox="0 0 260 200"><ellipse cx="130" cy="190" rx="96" ry="7" fill="rgba(20,20,20,.14)"/><g font-family="LF" font-weight="900" font-size="22" text-anchor="middle">']
    for ri, row in enumerate(rows):
        n = len(row); x0 = 130 - (n * 40 + (n - 1) * 6) / 2; y = y0 + ri * 38
        for ci, (ch, fill) in enumerate(row):
            x = x0 + ci * 46
            out.append(f'<rect x="{x:.0f}" y="{y}" width="40" height="34" rx="8" fill="{fill}" stroke="#141414" stroke-width="4"/>' + (f'<text x="{x + 20:.0f}" y="{y + 25}" fill="#141414">{ch}</text>' if ch else ''))
    out.append('</g>' + (KIWI if kiwi else '') + '</svg>')
    return ''.join(out)
def duelgrid():
    cells = {(0, 0): ('G', B), (0, 1): ('R', B), (0, 3): ('V', P), (1, 0): ('L', P), (1, 4): ('R', B), (3, 0): ('R', B), (3, 1): ('O', P), (3, 2): ('U', P), (4, 2): ('P', B)}
    return tiles([[cells.get((r, c), ('', I)) for c in range(5)] for r in range(5)], kiwi=False, y0=6)
CARDS = {
 'coil': dict(kind='Daily snake race · 3D', title='Coil', tag='Snake, remade as a race.', url='kiwisart.com/coil', pill='🐍 Beat the rival to the apples', sticker='🧠 Brain game', kcol='#2c8a3a', bg='linear-gradient(135deg,#e3f3d8 0%,#f1f7e4 55%,#fdf3e0 100%)',
   art='<svg viewBox="0 0 260 200"><ellipse cx="130" cy="196" rx="96" ry="6" fill="rgba(20,20,20,.14)"/><g stroke="#141414" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"><path d="M64 176 H128 V140 H176 V112" fill="none" stroke-width="22" stroke="#141414"/><path d="M64 176 H128 V140 H176 V112" fill="none" stroke-width="15" stroke="#3fae4a"/><circle cx="176" cy="108" r="13" fill="#3fae4a"/><circle cx="171" cy="104" r="2.5" fill="#141414"/><circle cx="181" cy="104" r="2.5" fill="#141414"/><circle cx="92" cy="124" r="12" fill="#d62828"/></g>'+KIWI+'</svg>'),
 'labyrinth': dict(kind='Daily tilting maze · 3D', title='Labyrinth', tag='Tilt the board. Mind the holes.', url='kiwisart.com/labyrinth', pill='🟤 Race the ghost ball', sticker='🧠 Brain game', kcol='#8a5a2b', bg='linear-gradient(135deg,#f3e6cf 0%,#f6efe0 55%,#e6efe4 100%)',
   art='<svg viewBox="0 0 260 200"><ellipse cx="130" cy="196" rx="96" ry="6" fill="rgba(20,20,20,.14)"/><g stroke="#141414" stroke-width="4" stroke-linejoin="round"><rect x="58" y="100" width="144" height="92" rx="8" fill="#e8cfa0"/><path d="M58 130 H130 M100 160 H202 M160 100 V136 M100 160 V192" stroke-width="6" stroke-linecap="round"/><circle cx="178" cy="178" r="8" fill="#141414"/><circle cx="82" cy="116" r="9" fill="#dfe3e8"/></g>'+KIWI+'</svg>'),
 'break': dict(kind='Daily pool table · 3D', title='Break', tag='Plan the pot. Leave the next one.', url='kiwisart.com/break', pill='🎱 Beat the rival', sticker='🏅 Sports game', kcol='#1f7a4d', bg='linear-gradient(135deg,#dff0e4 0%,#f1f6e6 55%,#e4f1fd 100%)',
   art='<svg viewBox="0 0 260 200"><ellipse cx="130" cy="194" rx="96" ry="6" fill="rgba(20,20,20,.14)"/><g stroke="#141414" stroke-width="4"><rect x="52" y="112" width="156" height="78" rx="12" fill="#1f7a4d"/><circle cx="60" cy="120" r="7" fill="#141414"/><circle cx="200" cy="120" r="7" fill="#141414"/><circle cx="60" cy="182" r="7" fill="#141414"/><circle cx="200" cy="182" r="7" fill="#141414"/><circle cx="104" cy="160" r="11" fill="#fffdf6"/><circle cx="150" cy="142" r="11" fill="#f2c311"/><circle cx="174" cy="166" r="11" fill="#d62828"/></g>'+KIWI+'</svg>'),
 'penalty': dict(kind='Daily penalty shootout · 3D', title='Penalty', tag='Pick your corner. Read the run-up.', url='kiwisart.com/penalty', pill='⚽ Five kicks each', sticker='🏅 Sports game', kcol='#2e6b2a', bg='linear-gradient(135deg,#e3f3d8 0%,#eef7e6 55%,#dcecf8 100%)',
   art='<svg viewBox="0 0 260 200"><ellipse cx="130" cy="194" rx="96" ry="6" fill="rgba(20,20,20,.14)"/><g stroke="#141414" stroke-width="4" stroke-linejoin="round"><path d="M56 190 V118 H204 V190" fill="none" stroke-width="9"/><path d="M56 190 V118 H204 V190" fill="none" stroke="#fafafa" stroke-width="4"/><path d="M70 134 H190 M70 152 H190 M70 170 H190 M88 124 V190 M112 124 V190 M136 124 V190 M160 124 V190 M184 124 V190" stroke-width="1.5" opacity=".4"/><circle cx="176" cy="142" r="13" fill="#fffdf6"/></g>'+KIWI+'</svg>'),
 'darts': dict(kind='Daily darts leg · 3D', title='Darts', tag='Find the pull. Finish on a double.', url='kiwisart.com/darts', pill='🎯 101 to 501', sticker='🏅 Sports game', kcol='#b3261e', bg='linear-gradient(135deg,#f3e9dc 0%,#e6efe4 55%,#fdf6ec 100%)',
   art='<svg viewBox="0 0 260 200"><ellipse cx="130" cy="190" rx="96" ry="7" fill="rgba(20,20,20,.14)"/><g stroke="#141414" stroke-width="4"><circle cx="130" cy="150" r="46" fill="#17181b"/><circle cx="130" cy="150" r="33" fill="#e9dcb8"/><circle cx="130" cy="150" r="20" fill="#1d8a4c"/><circle cx="130" cy="150" r="8" fill="#c9262b"/><path d="M196 96 L140 144" stroke-linecap="round" stroke-width="6"/><path d="M196 96 l16 -4 -4 16 z" fill="#f2b705"/></g>'+KIWI+'</svg>'),
 'archery': dict(kind='Daily archery round · 3D', title='Archery', tag='Draw. Settle. Read the wind.', url='kiwisart.com/archery', pill='🏹 Nine arrows a day', sticker='🏅 Sports game', kcol='#1f6fa8', bg='linear-gradient(135deg,#e4f1fd 0%,#e3f3dc 55%,#fdf8e4 100%)',
   art='<svg viewBox="0 0 260 200"><ellipse cx="130" cy="190" rx="96" ry="7" fill="rgba(20,20,20,.14)"/><g stroke="#141414" stroke-width="4"><circle cx="118" cy="150" r="46" fill="#f4f4f0"/><circle cx="118" cy="150" r="36" fill="#1c1c1c"/><circle cx="118" cy="150" r="26" fill="#3fb4d4"/><circle cx="118" cy="150" r="16" fill="#e23b3b"/><circle cx="118" cy="150" r="7" fill="#ffd83d"/><path d="M206 92 L124 146" stroke-linecap="round" stroke-width="5"/><path d="M206 92 l4 16 M206 92 l-16 2" stroke-linecap="round"/></g>'+KIWI+'</svg>'),
 'spare': dict(kind='Daily bowling game · 3D', title='Spare', tag='Read the oil. Pick up the spare.', url='kiwisart.com/spare', pill='🎳 New lane every day', sticker='🏅 Sports game', kcol='#8a4b00', bg='linear-gradient(135deg,#fde7c2 0%,#e6ecfb 55%,#d6e9fb 100%)',
   art='<svg viewBox="0 0 260 200"><ellipse cx="130" cy="190" rx="96" ry="7" fill="rgba(20,20,20,.14)"/><g stroke="#141414" stroke-width="4"><path d="M70 196 L104 112 H156 L190 196 Z" fill="#e9c98a"/><g fill="#fffdf6"><rect x="104" y="100" width="14" height="30" rx="7"/><rect x="123" y="94" width="14" height="30" rx="7"/><rect x="142" y="100" width="14" height="30" rx="7"/></g><circle cx="150" cy="170" r="17" fill="#2d4fd8"/></g><g><circle cx="130" cy="58" r="40" fill="#8a6a43" stroke="#141414" stroke-width="6"/><circle cx="130" cy="58" r="30" fill="#b6dc74"/><circle cx="130" cy="58" r="17" fill="#fffdf6" stroke="#141414" stroke-width="3"/><g><circle cx="124" cy="55" r="3.4" fill="#141414"/><circle cx="136" cy="55" r="3.4" fill="#141414"/></g><path d="M124 63 Q130 69 136 63" fill="none" stroke="#141414" stroke-width="2.8" stroke-linecap="round"/><circle cx="114" cy="64" r="4" fill="#f5a04c"/><circle cx="146" cy="64" r="4" fill="#f5a04c"/></g></svg>'),
 'skijump': dict(kind='Daily ski jumping · 3D', title='Ski Jump', tag='Time the take-off. Ride the wind.', url='kiwisart.com/skijump', pill='⛷️ Two jumps a day', sticker='🏅 Sports game', kcol='#1f4fb8', bg='linear-gradient(135deg,#e4f1fd 0%,#f4f8fd 55%,#dfeaf7 100%)',
   art='<svg viewBox="0 0 260 200"><ellipse cx="130" cy="190" rx="96" ry="7" fill="rgba(20,20,20,.14)"/><g stroke="#141414" stroke-width="4" stroke-linejoin="round"><path d="M40 110 L120 150 L120 196 L40 196 Z" fill="#eaf3fb"/><path d="M120 162 Q170 176 232 196 L120 196 Z" fill="#cfe2f3"/><path d="M150 118 l46 -16" stroke-width="7" stroke-linecap="round" stroke="#f2b705"/></g><g><circle cx="130" cy="58" r="40" fill="#8a6a43" stroke="#141414" stroke-width="6"/><circle cx="130" cy="58" r="30" fill="#b6dc74"/><circle cx="130" cy="58" r="17" fill="#fffdf6" stroke="#141414" stroke-width="3"/><g><circle cx="124" cy="55" r="3.4" fill="#141414"/><circle cx="136" cy="55" r="3.4" fill="#141414"/></g><path d="M124 63 Q130 69 136 63" fill="none" stroke="#141414" stroke-width="2.8" stroke-linecap="round"/><circle cx="114" cy="64" r="4" fill="#f5a04c"/><circle cx="146" cy="64" r="4" fill="#f5a04c"/></g></svg>'),
 'biathlon': dict(kind='Daily biathlon race · 3D', title='Biathlon', tag='Ski hard. Shoot steady.', url='kiwisart.com/biathlon', pill='🎯 Ski and shoot', sticker='🏅 Sports game', kcol='#1f7a45', bg='linear-gradient(135deg,#e9f3fb 0%,#dcefe0 55%,#f4f8fd 100%)',
   art='<svg viewBox="0 0 260 200"><ellipse cx="130" cy="190" rx="96" ry="7" fill="rgba(20,20,20,.14)"/><g stroke="#141414" stroke-width="4"><rect x="62" y="118" width="136" height="44" rx="8" fill="#fffdf6"/><g fill="#141414"><circle cx="84" cy="140" r="9"/><circle cx="107" cy="140" r="9"/><circle cx="153" cy="140" r="9"/><circle cx="176" cy="140" r="9"/></g><circle cx="130" cy="140" r="9" fill="#fffdf6"/><path d="M40 190 H220" stroke-width="6" stroke-linecap="round" stroke="#d62828"/></g><g><circle cx="130" cy="58" r="40" fill="#8a6a43" stroke="#141414" stroke-width="6"/><circle cx="130" cy="58" r="30" fill="#b6dc74"/><circle cx="130" cy="58" r="17" fill="#fffdf6" stroke="#141414" stroke-width="3"/><g><circle cx="124" cy="55" r="3.4" fill="#141414"/><circle cx="136" cy="55" r="3.4" fill="#141414"/></g><path d="M124 63 Q130 69 136 63" fill="none" stroke="#141414" stroke-width="2.8" stroke-linecap="round"/><circle cx="114" cy="64" r="4" fill="#f5a04c"/><circle cx="146" cy="64" r="4" fill="#f5a04c"/></g></svg>'),

 'lineuprun': dict(kind='Endless word guessing game', title='LineUp Run', tag='Solve a row. Earn the next.', url='kiwisart.com/lineuprun', pill='🗓️ New run every day', sticker='🔤 Word game', kcol='#2f8f4e', bg='linear-gradient(135deg,#e6f6d3 0%,#d3ecf3 55%,#fdeebf 100%)',
   art=tiles([[('R', G), ('U', G), ('N', G), ('', Y), ('', I)], [('', I), ('', I), ('', I), ('', I), ('', I)]])),
 'lineupduel': dict(kind='Word duel · bot or friend', title='LineUp Duel', tag='Find the greens. Beat the bot.', url='kiwisart.com/lineupduel', pill='🗓️ New duel every day', sticker='⚔️ Word duel', kcol='#2a6fc0', bg='linear-gradient(135deg,#dcecfd 0%,#e6e4fb 55%,#fcdcea 100%)',
   art=tiles([[('D', B), ('U', P), ('E', B), ('L', P), ('', I)], [('', I), ('', B), ('', I), ('', I), ('', P)]])),
 'lineuplevels': dict(kind='Word grid game · 50 levels', title='LineUp Levels', tag='Fifty levels. Five worlds.', url='kiwisart.com/lineup/levels', pill='⭐ Earn up to 150 stars', sticker='🔤 Word game', kcol='#b06a00', bg='linear-gradient(135deg,#fdf0c4 0%,#e2f3d6 55%,#d6e9fb 100%)',
   art=tiles([[('L', G), ('E', G), ('V', Y), ('E', I), ('L', I)], [('★', Y), ('★', Y), ('★', Y)]])),
 'showdown': dict(kind='Play a friend · take turns', title='LineUp Duel', tag='Five hidden words. Guess a row. Claim the greens.', url='kiwisart.com/play', pill='🆚 Your move!', sticker='🔠 Most squares wins', kcol='#7a3fd0', bg='linear-gradient(135deg,#fdebcf 0%,#dfe0fb 55%,#c9ecdf 100%)',
   art=duelgrid(), small=True),
}
def page(c):
    tsize = int(min(104, 464 / (len(c['title']) * 0.56)))
    tag = 27 if len(c['tag']) > 34 else 31
    return f'''<!doctype html><meta charset="utf-8"><style>{FONTS}
*{{box-sizing:border-box}}html,body{{margin:0}}body{{width:1200px;height:630px;overflow:hidden;position:relative;font-family:'LF','Noto Color Emoji',sans-serif;background:{c['bg']}}}
.dots{{position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.75) 2px,transparent 2.4px);background-size:26px 26px}}
.blob{{position:absolute;left:-180px;top:250px;width:720px;height:720px;border-radius:50%;background:rgba(160,225,200,.5)}}
.cf{{position:absolute;width:12px;height:22px;border-radius:4px;border:2px solid rgba(20,20,20,.55)}}
.pill{{position:absolute;left:68px;top:42px;transform:rotate(-4deg);background:#141414;color:#fff;font-weight:800;font-size:27px;padding:12px 22px;border-radius:999px;box-shadow:0 6px 0 rgba(20,20,20,.18)}}
.frame{{position:absolute;left:72px;top:118px;width:440px;height:366px;transform:rotate(-3deg);background:radial-gradient(circle at 30% 20%,#fff,#e9f6ee 60%,#dbeef5);border:6px solid #141414;border-radius:28px;box-shadow:0 10px 0 #141414;display:grid;place-items:center}}
.frame svg{{width:{'300px' if c.get('small') else '380px'};height:auto}}
.stick{{position:absolute;left:250px;top:476px;transform:rotate(3deg);background:#fff;border:5px solid #141414;border-radius:18px;font-weight:800;font-size:29px;padding:12px 20px;box-shadow:0 6px 0 #141414;white-space:nowrap}}
.card{{position:absolute;left:584px;top:98px;width:556px;height:398px;background:#fff;border:6px solid #141414;border-radius:30px;box-shadow:0 12px 0 #141414;padding:44px 46px}}
.kind{{color:{c['kcol']};font-weight:800;font-size:23px;letter-spacing:.14em;text-transform:uppercase;line-height:1.15}}
h1{{margin:14px 0 16px;font-weight:900;font-size:{tsize}px;line-height:1;letter-spacing:-.03em;color:#141414;white-space:nowrap}}
.tag{{font-weight:500;font-size:{tag}px;line-height:1.25;color:#44546b}}
.row{{position:absolute;left:46px;bottom:40px;display:flex;align-items:center;gap:22px}}
.btn{{background:#141414;color:#fff;font-weight:800;font-size:28px;padding:14px 30px;border-radius:999px;white-space:nowrap;flex:none}}.url{{font-weight:800;font-size:{'21px' if len(c['url'])>21 else '25px'};color:#44546b;white-space:nowrap}}
.sp{{position:absolute;font-size:44px}}</style>
<div class="dots"></div><div class="blob"></div>
<i class="cf" style="left:118px;top:16px;background:#f6c344;transform:rotate(18deg)"></i><i class="cf" style="left:952px;top:26px;background:#6cc36c;transform:rotate(-50deg)"></i><i class="cf" style="left:506px;top:86px;background:#a78bea;transform:rotate(12deg)"></i><i class="cf" style="left:1034px;top:528px;background:#a78bea;transform:rotate(30deg)"></i><i class="cf" style="left:504px;top:496px;background:#ee7aa9;transform:rotate(-40deg)"></i><i class="cf" style="left:46px;top:218px;background:#a78bea;transform:rotate(70deg)"></i>
<div class="frame">{c['art']}</div><div class="pill">{c['pill']}</div><div class="stick">{c['sticker']}</div>
<span class="sp" style="left:472px;top:96px">✨</span><span class="sp" style="left:44px;top:428px">✨</span>
<div class="card"><div class="kind">{c['kind']}</div><h1>{c['title']}</h1><div class="tag">{c['tag']}</div><div class="row"><span class="btn">Play free</span><span class="url">{c['url']}</span></div></div>'''
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width': 1200, 'height': 630})
        for name, c in CARDS.items():
            if len(sys.argv) > 2 and name not in sys.argv[2:]: continue
            await pg.set_content(page(c)); await pg.wait_for_timeout(400)
            png = f'/tmp/share_{name}.png'; await pg.screenshot(path=png)
            Image.open(png).convert('RGB').save(os.path.join(OUT, 'games', 'share', name + '.jpg'), quality=88, optimize=False); print('wrote', name + '.jpg')
        await b.close()
asyncio.run(main())
