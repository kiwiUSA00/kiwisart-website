#!/usr/bin/env python3
"""Builds /guides/ (hub + one page per guide) from scripts/guides_content.py and adds them to sitemap.xml.
Usage: python3 scripts/build-guides.py .      (safe to re-run)"""
import sys, os, re, json, html
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__))))
from guides_content import GUIDES
root = sys.argv[1] if len(sys.argv) > 1 else '.'
BASE = 'https://kiwisart.com'
DATE = '2026-12-25'
e = lambda s: html.escape(s, quote=True)

HEAD = '''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>{title} | Kiwi's Art</title>
<meta name="description" content="{desc}">
<meta name="author" content="Kiwi's Art">
<link rel="canonical" href="{url}">
<meta property="og:type" content="article">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="https://kiwisart.com/games/share/games.jpg">
<meta property="og:site_name" content="Kiwi's Art">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="https://kiwisart.com/games/share/games.jpg">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Playfair+Display:wght@600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/css/style.css">
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-VX9PJ92T7J"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){{dataLayer.push(arguments);}}
  gtag('js', new Date());
  gtag('config', 'G-VX9PJ92T7J');
  gtag('config', 'GT-P845MC3M');
</script>
<script type="application/ld+json">
{ld}
</script>
</head>
<body>
<a class="skip-link" href="#main">Skip to content</a>

<header class="site-header">
  <div class="wrap">
    <a class="brand" href="/"><img src="/images/kiwi-icon.png" alt="Kiwi's Art logo" class="brand-icon">Kiwi's Art</a>
    <button class="nav-toggle" aria-label="Toggle navigation" aria-expanded="false">&#9776;</button>
    <nav class="main-nav" aria-label="Primary">
      <ul>
        <li><a href="/">Home</a></li>
        <li><a href="/gallery.html">Gallery</a></li>
        <li><a href="/colouring/">Coloring</a></li>
        <li><a href="/commission.html">Commission</a></li>
        <li><a href="/events.html">Events</a></li>
        <li><a href="/games/">Games</a></li>
        <li><a href="/guides/" aria-current="page">Guides</a></li>
        <li><a href="/about.html">About</a></li>
        <li><a href="/contact.html">Contact</a></li>
      </ul>
    </nav>
  </div>
</header>
'''
FOOT = '''
<footer class="site-footer">
  <div class="wrap">
    <span>&copy; 2026 Kiwi's Art. All rights reserved.</span>
    <nav aria-label="Footer">
      <a href="/gallery.html">Gallery</a> &middot; <a href="/colouring/">Coloring</a> &middot;
      <a href="/commission.html">Commission</a> &middot;
      <a href="/events.html">Events</a> &middot;
      <a href="/games/">Games</a> &middot;
      <a href="/guides/">Guides</a> &middot;
      <a href="/about.html">About</a> &middot;
      <a href="/contact.html">Contact</a>
    </nav>
  </div>
</footer>

<script src="/js/nav.js"></script>
</body>
</html>
'''

def paras(items):
    out = []
    for it in items:
        if isinstance(it, list):
            out.append('<ul>' + ''.join(f'<li>{e(x)}</li>' for x in it) + '</ul>')
        else:
            out.append(f'<p>{e(it)}</p>')
    return '\n'.join(out)

def page(g):
    url = f'{BASE}/guides/{g["slug"]}.html'
    ld = json.dumps([
        {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Home", "item": BASE + "/"},
            {"@type": "ListItem", "position": 2, "name": "Guides", "item": BASE + "/guides/"},
            {"@type": "ListItem", "position": 3, "name": g['game'], "item": url}]},
        {"@context": "https://schema.org", "@type": "Article", "headline": g['title'], "description": g['desc'],
         "datePublished": DATE, "dateModified": DATE, "mainEntityOfPage": url,
         "author": {"@type": "Organization", "name": "Kiwi's Art", "url": BASE + "/"},
         "publisher": {"@type": "Organization", "name": "Kiwi's Art", "url": BASE + "/"}},
        {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
            {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in g['faq']]},
    ], indent=1, ensure_ascii=False)
    by = {x['slug']: x for x in GUIDES}
    body = [f'<main id="main">\n  <section class="tight">\n    <div class="wrap guide">',
            f'      <p class="guide-crumb"><a href="/guides/">Guides</a> &rsaquo; {e(g["game"])}</p>',
            f'      <div class="eyebrow">{e(g["family"])} &middot; {e(g["tag"])}</div>',
            f'      <h1>{e(g["title"])}</h1>',
            f'      <p class="lede">{e(g["intro"])}</p>',
            f'      <p><a class="btn btn-primary" href="{BASE}/{g["slug"]}/">Play {e(g["game"])} free</a></p>']
    for h, items in g['sections']:
        body.append(f'      <h2>{e(h)}</h2>\n{paras(items)}')
    body.append('      <h2>Questions</h2>')
    for q, a in g['faq']:
        body.append(f'      <h3>{e(q)}</h3>\n      <p>{e(a)}</p>')
    body.append('      <h2>More guides</h2>\n      <ul class="guide-more">')
    for r in g['related']:
        x = by[r]
        body.append(f'        <li><a href="/guides/{r}.html">{e(x["game"])}: {e(x["tag"])}</a></li>')
    body.append('        <li><a href="/guides/">All guides</a></li>\n      </ul>')
    body.append(f'      <p class="guide-note">Written by Kiwi\'s Art. The rules here match the in-game How to play screen for {e(g["game"])}. '
                f'Tips are suggestions. All games are free with no sign-up. <a href="/games/">See all games</a>.</p>')
    body.append('    </div>\n  </section>\n</main>')
    return HEAD.format(title=e(g['title']), desc=e(g['desc']), url=url, ld=ld) + '\n'.join(body) + FOOT

def hub():
    url = f'{BASE}/guides/'
    desc = 'Plain-English guides to Kiwi\'s Art Games: the rules, a solving order and tips for the daily puzzles and sports games. Free, no sign-up.'
    title = 'Game Guides: How to Play Kiwi\'s Art Daily Puzzles'
    ld = json.dumps([
        {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Home", "item": BASE + "/"},
            {"@type": "ListItem", "position": 2, "name": "Guides", "item": url}]},
        {"@context": "https://schema.org", "@type": "CollectionPage", "name": title, "url": url, "description": desc,
         "hasPart": [{"@type": "Article", "headline": g['title'], "url": f'{BASE}/guides/{g["slug"]}.html'} for g in GUIDES]}],
        indent=1, ensure_ascii=False)
    cards = ''.join(
        f'\n      <a class="guide-card" href="/guides/{g["slug"]}.html"><span class="guide-fam">{e(g["family"])}</span>'
        f'<strong>{e(g["game"])}</strong><span>{e(g["tag"])}</span></a>' for g in GUIDES)
    body = f'''<main id="main">
  <section class="tight">
    <div class="wrap guide">
      <div class="eyebrow">Game guides</div>
      <h1>How to play Kiwi's Art Games</h1>
      <p class="lede">Kiwi's Art Games is a collection of free daily puzzles and short sports games that you play in your browser on a phone or a computer. Each game has a new puzzle every day and nothing to download or sign up for. These guides explain the rules in plain English and suggest ways to get better.</p>
      <h2>About the games</h2>
      <p>Every game has a short How to play screen, and these guides go a step further. For each game you will find the rules, a sensible order for solving or playing, and the mistakes people tend to make. The rules in each guide match the game's own How to play screen.</p>
      <p>The games come in a few families: word puzzles, number puzzles, brain puzzles and 3D sports games. The collection also includes card, board and other puzzle games. You can see them all on the <a href="/games/">games page</a>.</p>
      <h2>Guides</h2>
      <div class="guide-grid">{cards}
      </div>
      <h2>How daily puzzles work</h2>
      <p>A daily puzzle changes once a day, at midnight in your own time zone. Players with the same date get the same puzzle, so you can compare your result with a friend. The sports games work the same way: each day has one rival, and everyone faces that rival.</p>
      <p>Many games have a leaderboard, a way to share your result, and a Challenge a friend mode. There is also a <a href="/make/">Make a puzzle</a> page where you can build one and send it to someone.</p>
      <h2>Also from Kiwi's Art</h2>
      <p>Kiwi's Art is also an artist's website. You can see the <a href="/gallery.html">original paintings</a> and download free <a href="/colouring/">coloring pages</a> based on them.</p>
    </div>
  </section>
</main>'''
    return HEAD.format(title=e(title), desc=e(desc), url=url, ld=ld).replace(
        '<meta property="og:type" content="article">', '<meta property="og:type" content="website">') + body + FOOT

os.makedirs(os.path.join(root, 'guides'), exist_ok=True)
open(os.path.join(root, 'guides', 'index.html'), 'w', encoding='utf-8').write(hub())
for g in GUIDES:
    open(os.path.join(root, 'guides', g['slug'] + '.html'), 'w', encoding='utf-8').write(page(g))

# sitemap
sp = os.path.join(root, 'sitemap.xml')
s = open(sp, encoding='utf-8').read()
urls = [(BASE + '/guides/', '0.8')] + [(f'{BASE}/guides/{g["slug"]}.html', '0.7') for g in GUIDES]
add = ''
for u, p in urls:
    if f'<loc>{u}</loc>' not in s:
        add += f'  <url>\n    <loc>{u}</loc>\n    <lastmod>{DATE}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>{p}</priority>\n  </url>\n'
if add:
    s = s.replace('</urlset>', add + '</urlset>')
    open(sp, 'w', encoding='utf-8').write(s)
print('built', len(GUIDES) + 1, 'pages; sitemap entries added:', add.count('<url>'))
