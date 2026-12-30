#!/usr/bin/env python3
"""Adds the crawlable "About / How to play / More games" block under each game's welcome screen.
Run from the repo root after adding a game (it must already be on the games hub, games/index.html):
    python3 scripts/add-game-seo-block.py .            # all games
    python3 scripts/add-game-seo-block.py . newgame    # one game
Safe to re-run: it replaces its own block (between the seo-about comment markers).
"""
import re, sys, html, os
repo=sys.argv[1]; only=sys.argv[2:]
hub=open(f'{repo}/games/index.html',encoding='utf-8').read()
# static shelves in hub order: (slug,name,tagline)
order=[]
for m in re.finditer(r'<a class="game[^"]*" href="https://kiwisart\.com/([a-z0-9]+)/"[^>]*>[\s\S]*?<h[23]>([^<]+)</h[23]>[\s\S]*?<p>([^<]*)</p>',hub):
    slug,name,tag=m.group(1),html.unescape(m.group(2)).strip(),html.unescape(m.group(3)).strip()
    if slug not in [o[0] for o in order]: order.append((slug,name,tag))
idx={s:i for i,(s,_,_) in enumerate(order)}
N=len(order)
# Game families: a family member's "More" list starts with its siblings (Dec 22, 2026).
FAMILIES=[['tally','overlap','slide','slideduel'],['lineup','lineuprun','lineupduel']]
# Family pages that have no hub card of their own: (path, name, tagline), shown to members of the family named by the key.
FAM_EXTRA={'lineup':[('lineup/levels','LineUp Levels','Fifty levels. Five worlds.')]}
def related(slug):
    i=idx[slug]; rest=[order[(i+k)%N] for k in range(1,N)]
    fam=next((f for f in FAMILIES if slug in f),None)
    if not fam: return [r for r in rest if r[0]!=slug][:6]
    sib=[order[idx[g]] for g in fam if g!=slug and g in idx]+FAM_EXTRA.get(fam[0],[])
    others=[r for r in rest if r[0]!=slug and r[0] not in fam]
    return (sib+others)[:max(6,len(sib))]
def txt(s):
    s=re.sub(r'<(?:br|/p|/li|/div)[^>]*>',' ',s)
    s=re.sub(r'<[^>]+>','',s)
    s=re.sub(r'\s+',' ',html.unescape(s)).strip()
    return re.sub(r'\s+([.,;:!?])',r'\1',s)
CSS=('<style>.sa{max-width:560px;margin:0 auto;padding:8px 24px 48px;color:var(--ink);font:400 15px/1.55 var(--body)}'
 '.sa h2{font:900 1.25rem/1.2 var(--body);margin:18px 0 6px;letter-spacing:-.01em}.sa h3{font:800 .78rem/1.2 var(--body);letter-spacing:.14em;text-transform:uppercase;color:var(--mute);margin:22px 0 8px}'
 '.sa p{margin:0 0 10px}.sa ol{margin:0 0 10px;padding-left:1.3em}.sa li{margin:0 0 4px}'
 '.sa ul.sam{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:8px}'
 '.sa ul.sam a{display:block;height:100%;padding:10px 12px;border:2px solid var(--ink);border-radius:14px;background:var(--card);color:var(--ink);text-decoration:none;font:700 .92rem/1.25 var(--body)}'
 '.sa ul.sam a span{display:block;margin-top:2px;font:400 .78rem/1.3 var(--body);color:var(--mute)}'
 '.sa .sall{margin:12px 0 0}.sa .sall a{color:inherit;font-weight:800}'
 'body:not(.welcoming) .sa{display:none}@media (max-width:330px){.sa ul.sam{grid-template-columns:1fr}}</style>')
import json as _json
try: ALIASES=_json.load(open(f'{repo}/scripts/game-aliases.json',encoding='utf-8'))
except Exception: ALIASES={}
def orig_line(slug,name):
    # classic names people search for (kept in scripts/game-aliases.json, the same list the hub search uses)
    d=ALIASES.get(slug)
    if not d: return ''
    e=lambda x: html.escape(x,quote=False); o=d.get('original') or ''
    al=[x for x in d.get('aliases',[]) if x.lower()!=name.lower()][:6]
    if o and d.get('sport'): a=(f'{e(name)} is a free daily <b>{e(o.lower() if o not in("Skee-Ball","Home Run Derby") else o)}</b> game.' if o.lower()!=name.lower() else '')
    elif o: a=f'Looking for <b>{e(o)}</b>? {e(name)} is our own daily take on it.'
    else: a=''
    b='Also searched as: '+', '.join(e(x) for x in al)+'.' if al else ''
    return '<p class="saOrig">'+(a+' '+b).strip()+'</p>'
def block(slug,s):
    name=order[idx[slug]][1] if slug in idx else slug.title()
    desc=re.search(r'<meta name="description" content="([^"]*)"',s)
    desc=html.unescape(desc.group(1)).strip() if desc else ''
    goal=re.search(r'<p class="hi">([\s\S]*?)</p>',s)
    goal=txt(goal.group(1)) if goal else ''
    g2=re.sub(r'^Goal:\s*','',goal)
    if g2 and g2.rstrip('.') in desc: goal=''
    steps=[]
    hs=re.search(r'<ol class="hs">([\s\S]*?)</ol>',s)
    if hs:
        for li in re.findall(r'<li>([\s\S]*?)</li>',hs.group(1)):
            spans=re.findall(r'<span[^>]*>([\s\S]*?)</span>',li)
            if spans: steps.append(txt(spans[-1]))
    e=lambda x: html.escape(x,quote=False)
    out=['<!-- seo-about -->','<section class="sa" aria-labelledby="saT">',CSS,f'<h2 id="saT">About {e(name)}</h2>']
    intro=desc
    if desc and (goal or steps):
        first=re.split(r'(?<=[.!?])\s',desc,maxsplit=1)[0]
        intro=first+' Free, no sign-up.' if 'sign-up' in desc else first
    if intro: out.append(f'<p>{e(intro)}</p>')
    ol=orig_line(slug,name)
    if ol: out.append(ol)
    if goal or steps:
        out.append('<h3>How to play</h3>')
        if goal: out.append(f'<p>{e(goal)}</p>')
        if steps: out.append('<ol>'+''.join(f'<li>{e(x)}</li>' for x in steps)+'</ol>')
    if os.path.exists(f'guides/{slug}.html'):
        out.append(f'<p class="sall"><a href="https://kiwisart.com/guides/{slug}.html">Read the full {e(name)} guide &rsaquo;</a></p>')
    if slug in idx:
        rel=related(slug)
        out.append('<h3>More free daily puzzles</h3><ul class="sam">'+''.join(
            f'<li><a href="https://kiwisart.com/{r[0]}/">{e(r[1])}<span>{e(r[2])}</span></a></li>' for r in rel)+'</ul>')
        out.append('<p class="sall"><a href="https://kiwisart.com/games/">See all games &rsaquo;</a></p>')
    out+=['</section>','<!-- /seo-about -->']
    return '\n'.join(out)
slugs=only or [s for s,_,_ in order]
done=skipped=0
for slug in slugs:
    f=f'{repo}/{slug}/index.html'
    if not os.path.exists(f): print('no file',slug); skipped+=1; continue
    s=open(f,encoding='utf-8').read()
    s=re.sub(r'<!-- seo-about -->[\s\S]*?<!-- /seo-about -->\n?','',s)
    m=re.search(r'<section class="welcome"[^>]*>[\s\S]*?</section>\n?',s)
    if not m: print('NO WELCOME SECTION',slug); skipped+=1; continue
    s=s[:m.end()]+block(slug,s)+'\n'+s[m.end():]
    open(f,'w',encoding='utf-8').write(s); done+=1
print('done',done,'skipped',skipped,'| hub order',N)
