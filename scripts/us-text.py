#!/usr/bin/env python3
"""American spelling for the text players see (Troy, Dec 23 2026).
Changes words only in page text, a few readable attributes, and sentence-like strings inside scripts.
It leaves code names, CSS classes, word lists and puzzle banks alone. Usage: python3 scripts/us-text.py [--write]"""
import re,glob,sys,collections
WORDS={'centre':'center','centres':'centers','centred':'centered','metre':'meter','metres':'meters','kilometre':'kilometer','kilometres':'kilometers','litre':'liter','litres':'liters','fibre':'fiber','theatre':'theater','theatres':'theaters',
 'grey':'gray','greys':'grays','greyed':'grayed','tyre':'tire','tyres':'tires','practise':'practice','practised':'practiced','practising':'practicing','analyse':'analyze','analysed':'analyzed','cancelled':'canceled','travelled':'traveled','travelling':'traveling',
 'labelled':'labeled','jewellery':'jewelry','pyjamas':'pajamas','maths':'math','whilst':'while','learnt':'learned','anticlockwise':'counterclockwise','draughts':'checkers','aluminium':'aluminum','organise':'organize','organised':'organized','recognise':'recognize','realise':'realize',
 'favourite':'favorite','favourites':'favorites','programme':'program','catalogue':'catalog','licence':'license','defence':'defense','cosy':'cozy','mould':'mold','storey':'story','lorry':'truck','petrol':'gas','liquorice':'licorice','sledge':'sled','bobsleigh':'bobsled','omelette':'omelet','chilli':'chili'}
OUR=re.compile(r'\b(\w*?)(col|fav|flav|hon|hum|lab|harb|arm|neighb|behavi|rum|od|vap|sav)our',re.I)
WRX=re.compile(r'\b('+'|'.join(sorted(WORDS,key=len,reverse=True))+r')\b',re.I)
def case(a,b): return b.upper() if a.isupper() and len(a)>1 else (b[0].upper()+b[1:] if a[0].isupper() else b)
def fix(t):
    t=WRX.sub(lambda m:case(m.group(0),WORDS[m.group(0).lower()]),t)
    return OUR.sub(lambda m:m.group(1)+m.group(2)+('OR' if m.group(0).isupper() else 'or'),t)
LIT=re.compile(r'''"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`''')
CLASSY=re.compile(r'^[\s\w\-.#\[\]=":>,*()$@{}|/+]*$')
def script(code,log):
    def lit(m):
        s=m.group(0);body=s[1:-1]
        if ' ' not in body or len(body)>900: return s
        pre=code[max(0,m.start()-16):m.start()]
        if re.search(r'class(Name|List)?\W*(=|:|\.\w+\()?\s*$',pre) or re.search(r'(querySelector(All)?|getElementById|closest|matches)\(\s*$',pre): return s
        toks=body.split()
        if all(re.fullmatch(r'[a-z0-9_\-]+',t) for t in toks) and len(toks)<=5 and not re.search(r'[.!?,:]',body): return s          # class lists, keys
        if len(toks)>25 and all(re.fullmatch(r"[a-z']+",t) for t in toks): return s                                                 # word lists
        if body.count('","')+body.count("','")>3: return s
        n=fix(body)
        if n!=body: log.append((body[:90],n[:90]))
        return s[0]+n+s[-1]
    return LIT.sub(lit,code)
ATTR=re.compile(r'\b(content|aria-label|title|alt|placeholder)=("[^"]*"|\'[^\']*\')')
def markup(h,log):
    out=[];pos=0
    for m in re.finditer(r'<[^>]*>',h):
        txt=h[pos:m.start()];n=fix(txt)
        if n!=txt: log.append((txt.strip()[:90],n.strip()[:90]))
        tag=m.group(0)
        def at(a):
            v=a.group(2);n2=fix(v)
            if n2!=v: log.append((v[:90],n2[:90]))
            return a.group(1)+'='+n2
        out.append(n);out.append(ATTR.sub(at,tag) if not tag.startswith('<!') else tag);pos=m.end()
    t=h[pos:];out.append(fix(t));return ''.join(out)
def html(s,log):
    res=[];pos=0
    for m in re.finditer(r'(<script\b[^>]*>)(.*?)(</script>)|(<style\b[^>]*>)(.*?)(</style>)',s,re.S):
        res.append(markup(s[pos:m.start()],log))
        if m.group(1): res.append(m.group(1)+script(m.group(2),log)+m.group(3))
        else: res.append(m.group(0))
        pos=m.end()
    res.append(markup(s[pos:],log));return ''.join(res)
ART=('index.html','gallery.html','about.html','commission.html','404.html','contact.html','shop.html')
files=sorted(set(glob.glob('*/index.html')+glob.glob('*/*/index.html')+glob.glob('*/*/*/index.html')+glob.glob('games/*.html')+glob.glob('games/*.js')+['names.js']+glob.glob('daily5/*.js')+glob.glob('*.js')+glob.glob('scripts/sports3d/*.py')+glob.glob('scripts/sports3d/*.js')+glob.glob('scripts/sports3d/*/*.js')+glob.glob('scripts/lineup-family/*.js')+glob.glob('scripts/lineup-family/*.py')+glob.glob('scripts/lineup-family/*.html')))
files=[f for f in files if not f.startswith(('colouring','gallery','images','css','js/','data')) and 'three' not in f and not f.endswith('s3d.js') and f not in ART and not f.startswith('scripts/banks')]
write='--write' in sys.argv;seen=collections.OrderedDict();nfiles=0
for f in files:
    try:s=open(f,encoding='utf-8').read()
    except Exception: continue
    log=[];n=html(s,log) if f.endswith('.html') else script(s,log)
    if n!=s:
        nfiles+=1
        for a,b in log: seen.setdefault((a,b),set()).add(f.split('/')[0])
        if write: open(f,'w',encoding='utf-8').write(n)
for (a,b),fs in seen.items():
    i=next((k for k in range(min(len(a),len(b))) if a[k]!=b[k]),0);print(f"{','.join(sorted(fs))[:26]:26s}| …{a[max(0,i-38):i+26]!r}")
print('files changed' if write else 'files that would change',nfiles,'distinct edits',len(seen))
