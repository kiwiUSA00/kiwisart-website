#!/usr/bin/env python3
"""Builds /guides/ (hub + one page per guide) from scripts/guides_content.py and adds them to sitemap.xml.
The look is copied from games/privacy.html (its <style> block and its header), so the guides always match the games.
Usage: python3 scripts/build-guides.py .      (safe to re-run)"""
import sys, os, re, json, html
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from guides_content import GUIDES
root = sys.argv[1] if len(sys.argv) > 1 else '.'
BASE = 'https://kiwisart.com'
DATE = '2026-12-25'
e = lambda s: html.escape(s, quote=True)

priv = open(os.path.join(root, 'games', 'privacy.html'), encoding='utf-8').read()
STYLE = re.search(r'<style>[\s\S]*?</style>', priv).group(0)
STYLE = STYLE.replace('</style>', '''
.card h3{margin:14px 0 4px;font-size:.95rem;font-weight:900}
.card h3:first-child{margin-top:0}
.fam{display:inline-block;margin:0 0 6px;padding:2px 10px;border-radius:999px;background:var(--tile);font:800 .72rem var(--body);letter-spacing:.1em;text-transform:uppercase;color:var(--mute)}
.lede{font-size:1.02rem}
.glist{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px;margin:0 0 14px}
.gcard{display:flex;flex-direction:column;gap:3px;background:var(--card);border-radius:20px;box-shadow:var(--shadow);padding:14px 16px;text-decoration:none}
.gcard strong{font-size:1.05rem;font-weight:900}
.gcard span{color:var(--mute);font-size:.88rem}
.crumb{margin:0;color:var(--mute);font-size:.85rem}
.crumb a{text-decoration:none}
</style>''')
HEADER = re.search(r'<header>[\s\S]*?</header>', priv).group(0)
FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n'
         '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Libre+Franklin:wght@400;500;700;800;900&display=swap">')

def header(h1, tagline, kicker="Kiwi&rsquo;s Art Games"):
    h = re.sub(r'<p class="kicker">[\s\S]*?</p>', f'<p class="kicker">{kicker}</p>', HEADER)
    h = re.sub(r'<h1>[\s\S]*?</h1>', f'<h1>{e(h1)}</h1>', h)
    h = re.sub(r'<p class="updated">[\s\S]*?</p>', f'<p class="updated">{tagline}</p>', h)
    links = ''.join(f'<a href="/guides/{g["slug"]}.html">{e(g["game"])}</a>' for g in GUIDES) + '<a href="/guides/">All guides</a>'
    h = re.sub(r'<nav class="games"[^>]*>[\s\S]*?</nav>', f'<nav class="games" aria-label="Guides">{links}</nav>', h)
    return h

def shell(title, desc, url, ld, hdr, body, og='article'):
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{e(title)} &middot; Kiwi&#39;s Art Games</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="{og}">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{BASE}/games/share/games.jpg">
<meta property="og:site_name" content="Kiwi's Art">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="{BASE}/games/share/games.jpg">
<link rel="icon" href="/games/icons/icon-v2.svg" type="image/svg+xml"><link rel="icon" href="/games/icons/icon-192-v2.png" sizes="192x192" type="image/png"><link rel="apple-touch-icon" href="/games/icons/apple-touch-icon-v2.png">
{FONTS}
{STYLE}
<script type="application/ld+json">
{ld}
</script>
</head>
<body>
<main>
{hdr}

{body}
<footer>&copy; 2026 Kiwi&rsquo;s Art &middot; <a href="/games/privacy.html">Privacy</a> &middot; <a href="/games/terms.html">Terms</a></footer>
</main>
<script src="/games/app.js"></script>
</body>
</html>
'''

def blocks(items):
    out = []
    for it in items:
        if isinstance(it, list):
            out.append('<ul>' + ''.join(f'<li>{e(x)}</li>' for x in it) + '</ul>')
        else:
            out.append(f'<p>{e(it)}</p>')
    return '\n  '.join(out)

def card(h, inner):
    return f'<section class="card">\n  <h2><span class="pip"></span>{e(h)}</h2>\n  {inner}\n</section>\n'

def page(g):
    url = f'{BASE}/guides/{g["slug"]}.html'
    ld = json.dumps([
        {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Home", "item": BASE + "/"},
            {"@type": "ListItem", "position": 2, "name": "Games", "item": BASE + "/games/"},
            {"@type": "ListItem", "position": 3, "name": "Guides", "item": BASE + "/guides/"},
            {"@type": "ListItem", "position": 4, "name": g['game'], "item": url}]},
        {"@context": "https://schema.org", "@type": "Article", "headline": g['title'], "description": g['desc'],
         "datePublished": DATE, "dateModified": DATE, "mainEntityOfPage": url,
         "author": {"@type": "Organization", "name": "Kiwi's Art", "url": BASE + "/"},
         "publisher": {"@type": "Organization", "name": "Kiwi's Art", "url": BASE + "/"}},
        {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
            {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in g['faq']]},
    ], indent=1, ensure_ascii=False)
    by = {x['slug']: x for x in GUIDES}
    b = [f'<section class="card intro">\n  <p class="crumb"><a href="/games/">Games</a> &rsaquo; <a href="/guides/">Guides</a> &rsaquo; {e(g["game"])}</p>\n'
         f'  <span class="fam">{e(g["family"])} &middot; {e(g["tag"])}</span>\n  <p class="lede">{e(g["intro"])}</p>\n</section>\n']
    for h, items in g['sections']:
        b.append(card(h, blocks(items)))
    faq = '\n  '.join(f'<h3>{e(q)}</h3>\n  <p>{e(a)}</p>' for q, a in g['faq'])
    b.append(card('Questions', faq))
    rel = ''.join(f'<li><a href="/guides/{r}.html">{e(by[r]["game"])}: {e(by[r]["tag"])}</a></li>' for r in g['related'])
    b.append(card('More guides', f'<ul>{rel}<li><a href="/guides/">All guides</a></li></ul>'))
    b.append(f'<div class="btns">\n  <a class="btn primary" href="{BASE}/{g["slug"]}/">Play {e(g["game"])} free</a>\n'
             '  <a class="btn" href="/games/">All games</a>\n</div>\n')
    return shell(g['title'], g['desc'], url, ld, header(g['title'], 'Free, no sign-up &middot; New puzzle every day'), '\n'.join(b))

def hub():
    url = f'{BASE}/guides/'
    desc = "Plain-English guides to Kiwi's Art Games: the rules, a solving order and tips for the daily puzzles and sports games. Free, no sign-up."
    title = "How to play Kiwi's Art Games"
    ld = json.dumps([
        {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Home", "item": BASE + "/"},
            {"@type": "ListItem", "position": 2, "name": "Games", "item": BASE + "/games/"},
            {"@type": "ListItem", "position": 3, "name": "Guides", "item": url}]},
        {"@context": "https://schema.org", "@type": "CollectionPage", "name": title, "url": url, "description": desc,
         "hasPart": [{"@type": "Article", "headline": g['title'], "url": f'{BASE}/guides/{g["slug"]}.html'} for g in GUIDES]}],
        indent=1, ensure_ascii=False)
    cards = ''.join(f'<a class="gcard" href="/guides/{g["slug"]}.html"><span class="fam">{e(g["family"])}</span>'
                    f'<strong>{e(g["game"])}</strong><span>{e(g["tag"])}</span></a>' for g in GUIDES)
    b = ['<section class="card intro">\n  <p class="crumb"><a href="/games/">Games</a> &rsaquo; Guides</p>\n  <p class="lede">Kiwi\'s Art Games is a collection of free daily puzzles and short sports games that you play in your browser on a phone or a computer. Each game has a new puzzle every day and nothing to download or sign up for. These guides explain the rules in plain English and suggest ways to get better.</p>\n</section>\n',
         f'<div class="glist">{cards}</div>\n',
         card('About the games', '<p>Every game has a short How to play screen, and these guides go a step further. For each game you will find the rules, a sensible order for solving or playing, and the mistakes people tend to make. The rules in each guide match the game\'s own How to play screen.</p>\n  <p>The games come in a few families: word puzzles, number puzzles, brain puzzles and 3D sports games. The collection also includes card, board and other puzzle games. You can see them all on the <a href="/games/">games page</a>.</p>'),
         card('How daily puzzles work', '<p>A daily puzzle changes once a day, at midnight in your own time zone. Players with the same date get the same puzzle, so you can compare your result with a friend. The sports games work the same way: each day has one rival, and everyone faces that rival.</p>\n  <p>Many games have a leaderboard, a way to share your result, and a Challenge a friend mode. There is also a <a href="/make/">Make a puzzle</a> page where you can build one and send it to someone.</p>'),
         card('Also from Kiwi\'s Art', '<p>Kiwi\'s Art is also an artist\'s website. You can see the <a href="/gallery.html">original paintings</a> and download free <a href="/colouring/">coloring pages</a> based on them.</p>'),
         '<div class="btns">\n  <a class="btn primary" href="/games/">Play the games</a>\n  <a class="btn" href="/colouring/">Coloring pages</a>\n</div>\n']
    return shell(title, desc, url, ld, header(title, 'Rules, tips and a solving order for every guide'), '\n'.join(b), og='website')

os.makedirs(os.path.join(root, 'guides'), exist_ok=True)
open(os.path.join(root, 'guides', 'index.html'), 'w', encoding='utf-8').write(hub())
for g in GUIDES:
    open(os.path.join(root, 'guides', g['slug'] + '.html'), 'w', encoding='utf-8').write(page(g))

sp = os.path.join(root, 'sitemap.xml')
s = open(sp, encoding='utf-8').read()
urls = [(BASE + '/guides/', '0.8')] + [(f'{BASE}/guides/{g["slug"]}.html', '0.7') for g in GUIDES]
add = ''
for u, p in urls:
    if f'<loc>{u}</loc>' not in s:
        add += f'  <url>\n    <loc>{u}</loc>\n    <lastmod>{DATE}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>{p}</priority>\n  </url>\n'
if add:
    open(sp, 'w', encoding='utf-8').write(s.replace('</urlset>', add + '</urlset>'))
print('built', len(GUIDES) + 1, 'pages; sitemap entries added:', add.count('<url>'))
