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
 'lineuprun': dict(kind='Endless word guessing game', title='LineUp Run', tag='Solve a row. Earn the next.', url='kiwisart.com/lineuprun', pill='🗓️ New run every day', sticker='🔤 Word game', kcol='#2f8f4e', bg='linear-gradient(135deg,#e6f6d3 0%,#d3ecf3 55%,#fdeebf 100%)',
   art=tiles([[('R', G), ('U', G), ('N', G), ('', Y), ('', I)], [('', I), ('', I), ('', I), ('', I), ('', I)]])),
 'lineupduel': dict(kind='Word duel · bot or friend', title='LineUp Duel', tag='Find the greens. Beat the bot.', url='kiwisart.com/lineupduel', pill='🗓️ New duel every day', sticker='⚔️ Word duel', kcol='#2a6fc0', bg='linear-gradient(135deg,#dcecfd 0%,#e6e4fb 55%,#fcdcea 100%)',
   art=tiles([[('D', B), ('U', P), ('E', B), ('L', P), ('', I)], [('', I), ('', B), ('', I), ('', I), ('', P)]])),
 'lineuplevels': dict(kind='Word grid game · 10 levels', title='LineUp Levels', tag='Ten levels. One new twist each.', url='kiwisart.com/lineup/levels', pill='⭐ Earn up to 30 stars', sticker='🔤 Word game', kcol='#b06a00', bg='linear-gradient(135deg,#fdf0c4 0%,#e2f3d6 55%,#d6e9fb 100%)',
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
            await pg.set_content(page(c)); await pg.wait_for_timeout(400)
            png = f'/tmp/share_{name}.png'; await pg.screenshot(path=png)
            Image.open(png).convert('RGB').save(os.path.join(OUT, 'games', 'share', name + '.jpg'), quality=88, optimize=False); print('wrote', name + '.jpg')
        await b.close()
asyncio.run(main())
