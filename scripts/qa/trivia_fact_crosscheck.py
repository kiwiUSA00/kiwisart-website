# Checks the hand-written trivia against map data that did not come from the same author (Natural Earth town list and country
# populations already in the repo). It can only check what that data covers: capitals, which country or state a city is in,
# and country populations. Everything else in the trivia files is still unverified.
#   python3 scripts/qa/trivia_fact_crosscheck.py
import json,os,re,unicodedata
here=os.path.dirname(os.path.abspath(__file__));S=os.path.join(here,'..','sports3d')
def nm(s): s=unicodedata.normalize('NFD',s.lower());return re.sub(r'[^a-z]','',''.join(c for c in s if unicodedata.category(c)!='Mn'))
NE=json.load(open(os.path.join(here,'..','data','ne_places.json'),encoding='utf-8'))
C0={'unitedstatesofamerica':'unitedstates','usa':'unitedstates','congokinshasa':'drcongo','ivorycoast':'ivorycoast','cotedivoire':'ivorycoast','thebahamas':'bahamas','czechia':'czechrepublic','republicofthecongo':'congo','congobrazzaville':'congo'}
cn=lambda s:C0.get(nm(s),nm(s))
caps={};by={}
for n,a,c,r,cap,a1,pop in NE:
    for k in {nm(n),nm(a)}:
        by.setdefault(k,[]).append((cn(c),nm(r),cap,a1,pop))
        if cap: caps.setdefault(k,set()).add(cn(c))
ALT={'washingtondc':'washington','kyiv':'kiev','nursultan':'astana','mexicocity':'mexicocity','panamacity':'panamacity'}
key=lambda s:ALT.get(nm(s),nm(s))
bad=[];checked=0;skipped=[]
# Capitals the map data does not mark but which are right: official or newer capitals (looked at by hand, Jan 2 2027)
OKCAP={nm(x) for x in ['Dodoma','Porto-Novo','Juba','Gitega','Sri Jayawardenepura Kotte','Putrajaya','Ramallah']}
def is_cap(city,country=None):
    k=key(city)
    if k not in caps: return None if k not in by else False
    return True if country is None else (cn(country) in caps[k])
def in_country(city,country):
    k=key(city)
    if k not in by: return None
    return any(c==cn(country) for c,_,_,_,_ in by[k])
# ---- Connect ----
for line in open(os.path.join(S,'connect','links.txt'),encoding='utf-8'):
    if line.startswith('#') or '|' not in line: continue
    k,t,it=line.strip().split('|');items=[x.strip() for x in it.split(';')]
    m=re.match(r'Capital cities in ',t)
    if m:
        for x in items:
            r=is_cap(x);checked+=1
            if r is None: skipped.append('Connect / '+t+': '+x)
            elif not r: bad.append('Connect / '+t+': '+x+' is not a national capital in the map data')
    m=re.match(r'Cities in (.+) that are not the capital',t)
    if m:
        for x in items:
            r=in_country(x,m.group(1));checked+=1
            if r is None: skipped.append('Connect / '+t+': '+x)
            elif not r: bad.append('Connect / '+t+': '+x+' is not in '+m.group(1)+' in the map data')
            elif is_cap(x,m.group(1)): bad.append('Connect / '+t+': '+x+' IS the capital')
    if t=='US state capitals' or t=='Cities in Texas':
        for x in items:
            k2=key(x);checked+=1
            if k2 not in by: skipped.append('Connect / '+t+': '+x);continue
            ok=any(c=='unitedstates' and (a1 if t=='US state capitals' else r=='texas') for c,r,_,a1,_ in by[k2])
            if not ok: bad.append('Connect / '+t+': '+x+' does not check out')
    if t.startswith('Biggest city in its country') or t.startswith('Hosted the Summer Olympics'):
        for x in items:
            k2=key(x);checked+=1
            if k2 in caps and all(c2 in caps[k2] for c2,_,_,_,_ in by[k2] if _ is not None) and len(by[k2])==1: bad.append('Connect / '+t+': '+x+' is a national capital')
# ---- Who Am I: "My capital is X." ----
for line in open(os.path.join(S,'whoami','subjects.txt'),encoding='utf-8'):
    p=line.strip().split('|')
    if len(p)!=7 or p[0]!='country': continue
    for c in p[2:]:
        m=re.match(r'My capital is ([^.]+?)\.?$',c.replace('Washington, D.C.','Washington'))
        if m:
            r=is_cap(m.group(1),p[1]);checked+=1
            if r is None: skipped.append('Who Am I / '+p[1]+': '+m.group(1))
            elif not r: bad.append('Who Am I / '+p[1]+': '+m.group(1)+' is not its capital in the map data')
# ---- Outlier: the capital cities list ----
L=open(os.path.join(S,'outlier','data.txt'),encoding='utf-8').read().split('\n')
for i,l in enumerate(L):
    if l.startswith('#capital|'):
        for it in L[i+1].split(';'):
            name=it.split('|')[0]
            if '@X' in name or not name.strip(): continue
            name=name.split('@')[0];r=is_cap(name);checked+=1
            if r is None: skipped.append('Outlier / capital cities: '+name)
            elif not r and nm(name) not in OKCAP: bad.append('Outlier / capital cities: '+name+' is not a national capital in the map data')
    if l.startswith('#statecap|'):
        for it in L[i+1].split(';'):
            name=it.split('|')[0]
            if not name.strip(): continue
            dec='@X' in name;name=name.split('@')[0];k2=key(name);checked+=1
            if k2 not in by: skipped.append('Outlier / state capitals: '+name);continue
            isc=any(c=='unitedstates' and a1 for c,r,_,a1,_ in by[k2])
            if isc==dec: bad.append('Outlier / US state capitals: '+name+(' is listed as NOT a capital but the map data says it is' if dec else ' is not a state capital in the map data'))
# ---- Higher or Lower: country populations against the 2019 figures used by Ballpark ----
pop={cn(n):v for n,v in json.load(open(os.path.join(S,'ballpark','geo.json'),encoding='utf-8'))['countries']}
mine=[];cur=None
for l in open(os.path.join(S,'higher','facts.txt'),encoding='utf-8'):
    if l.startswith('@'): cur=l[1:].split('|')[0].strip();continue
    if cur=='pop' and '|' in l and not l.startswith('#'): n,v=l.rsplit('|',1);mine.append((n.strip(),float(v)))
for i,(a,va) in enumerate(mine):
    for b,vb in mine[i+1:]:
        if cn(a) in pop and cn(b) in pop and max(va,vb)/min(va,vb)>=1.3:
            checked+=1
            if (va>vb)!=(pop[cn(a)]>pop[cn(b)]): bad.append('Higher or Lower / population: %s (%s) vs %s (%s) disagrees with the map data (%s vs %s)'%(a,va,b,vb,pop[cn(a)],pop[cn(b)]))
for n,v in mine:
    if cn(n) in pop and not(0.8<=v/pop[cn(n)]<=1.25): bad.append('Higher or Lower / population of %s: %s million here, %s in the map data'%(n,v,pop[cn(n)]))
print('facts checked against map data:',checked,'| could not be looked up:',len(skipped),'| disagreements:',len(bad))
for b in bad: print('  ✗',b)
if skipped: print('  not found in the map data:',', '.join(s.split(': ')[-1] for s in skipped[:30]))
