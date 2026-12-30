import json,random,re,collections,sys,itertools
sys.path.insert(0,'/tmp/herd');from fam import F,BAD,COLORISH
from soft import ALSO,MOREBAD,CRISP,famfit
R='/home/claude/kiwisart-website/herd/index.html'
s=open(R,encoding='utf-8').read()
i=s.find('HERD_BANK=');j=s.find('};',i);B=json.loads(s[i+10:j+1])
cat=collections.defaultdict(set)
for lv in B:
    for p in B[lv]:
        for c,w in zip(p['c'],p['w']): cat[c].update(w)
declared=set()
for l in open('/tmp/herd/links.txt'):
    w,cs=l.strip().split(':');a,b=cs.split(',');cat[a].add(w);cat[b].add(w);declared.add((w,frozenset((a,b))))
F['Swimming strokes']='play'
MAXL=8;N=5
w2c=collections.defaultdict(set)
for c,ws in cat.items():
    for w in ws: w2c[w].add(c)
USABLE=set(c for c in cat if sum(1 for w in cat[c] if len(w)<=MAXL)>=N+1)
links=[(w,a,b) for w,cs in w2c.items() if len(w)<=MAXL for a in cs for b in cs if a!=b and a in USABLE and b in USABLE]
PEN=collections.Counter();WHY=collections.Counter()
badp=set(frozenset(x) for x in BAD+MOREBAD);crisp=set(frozenset(x) for x in CRISP)
def clash(a,b):
    k=frozenset((a,b))
    if k in crisp: return False
    return F[a]==F[b] or k in badp
def soft(w,c): return w not in cat[c] and (w in ALSO.get(c,()) or famfit(w,c))
def fits(w,c): return w in cat[c] or soft(w,c)
def twins(a,b):
    if a==b: return False
    x,y=sorted((a,b),key=len);return len(x)>=4 and y.startswith(x)
PERMS=list(itertools.permutations(range(N)))
def inv(col,pi):
    x=[pi[g] for g in col];return sum(1 for a in range(N) for b in range(a+1,N) if x[a]>x[b])
def par(G,cl,rl):   # sort each column (when every column holds all five groups) or each row; best relabeling
    best=99
    if cl:
        cols=[[G[r][c] for r in range(N)] for c in range(N)];best=min(best,min(sum(inv(c,pi) for c in cols) for pi in PERMS))
    if rl: best=min(best,min(sum(inv(r,pi) for r in G) for pi in PERMS))
    return best
def latin(rng):
    while True:
        G=[];ok=True
        for r in range(N):
            for _ in range(60):
                row=list(range(N));rng.shuffle(row)
                if all(row[c]!=G[k][c] for k in range(r) for c in range(N)): G.append(row);break
            else: ok=False;break
        if ok: return G
def semi(rng):   # every column holds all five groups; no row has more than two of one group
    while True:
        cols=[rng.sample(range(N),N) for _ in range(N)]
        G=[[cols[c][r] for c in range(N)] for r in range(N)]
        if max(row.count(g) for row in G for g in range(N))==2 and not any(len(set(row))==N for row in G): return G
def board(rng,kind,lo,hi):
    while True:
        if kind=='latin': G=latin(rng);t=par(G,1,1)
        else:
            G=semi(rng);t=par(G,1,0)
            if rng.random()<.5: G=[[G[c][r] for c in range(N)] for r in range(N)]
        if lo<=t<=hi: break
    slots={}
    for g in range(N):
        x=list(range(g*N,g*N+N));rng.shuffle(x);slots[g]=x
    return [slots[G[r][c]].pop() for r in range(N) for c in range(N)],t
FAIL=collections.Counter()
def make(rng,nlinks,used,catused,cap,wcap,recent):
    for _ in range(150):
        chosen=[];decoys=[]
        for step in range(nlinks):
            feas=[]
            for w,a,b in links:
                if any(d[0]==w for d in decoys): continue
                if step==2: WHY['seen']+=1
                if used[w]>=wcap or catused[a]>=cap or catused[b]>=cap or a in recent or b in recent: continue
                if nlinks>3 and step>0 and a not in chosen and b not in chosen: continue
                if step==2: WHY['touch']+=1
                cs=list(chosen)
                for c in (a,b):
                    if c not in cs: cs.append(c)
                if len(cs)>N: continue
                if any(d[1]==b and d[2]==a for d in decoys): continue
                if step==2: WHY['preclash']+=1
                if any(clash(x,y) for x in cs for y in cs if x<y): continue
                if step==2: WHY['presoft']+=1
                if any(soft(x,o) for x,h in [(w,a)]+[(d[0],d[1]) for d in decoys] for o in cs if o!=h): continue
                feas.append((used[w]*.12+catused[a]*.06+catused[b]*.06+PEN[w]+rng.random()*3,w,a,b,cs))
            if not feas: break
            k,w,a,b,cs=min(feas);decoys.append((w,a,b));chosen=cs
        if len(decoys)<nlinks:
            FAIL['links%d'%len(decoys)]+=1
            continue
        rest=[c for c in cat if c not in chosen and c not in recent and catused[c]<cap and sum(1 for w in cat[c] if len(w)<=MAXL)>=N];rng.shuffle(rest)
        rest.sort(key=lambda c:catused[c]+rng.random()*3)
        for c in rest:
            if len(chosen)>=N: break
            if any(clash(c,x) for x in chosen): continue
            chosen.append(c)
        if len(chosen)<N: continue
        forced=collections.defaultdict(list)
        for w,a,b in decoys: forced[a].append(w)
        taken=set(d[0] for d in decoys);groups={};ok=True
        # a trick word may fit exactly the groups the bank lists for it, nothing looser
        if any(soft(w,o) for w,h,_ in decoys for o in chosen if o!=h):
            FAIL['softtrick']+=1
            continue
        for c in chosen:
            if len(forced[c])>2: ok=False;break
            cand=[w for w in cat[c] if len(w)<=MAXL and w not in taken and not any(fits(w,o) for o in chosen if o!=c) and not any(twins(w,t) for t in taken)]
            rng.shuffle(cand);pick=[]
            for w in cand:
                if len(pick)>=N-len(forced[c]): break
                if any(twins(w,t) for t in pick): continue
                pick.append(w)
            if len(pick)<N-len(forced[c]): ok=False;FAIL['cand:'+c]+=1;break
            groups[c]=forced[c]+pick;taken.update(groups[c])
        if not ok:
            for d in decoys: PEN[d[0]]+=.2
            continue
        # every word that fits a second group in this puzzle = an arrow home -> other. No loops => one answer only
        edges=set()
        for c in chosen:
            for w in groups[c]:
                for o in chosen:
                    if o!=c and w in cat[o]: edges.add((c,o))
        def cyc():
            col={}
            def dfs(u):
                col[u]=1
                for a,b in edges:
                    if a==u:
                        if col.get(b)==1: return True
                        if b not in col and dfs(b): return True
                col[u]=2;return False
            return any(c not in col and dfs(c) for c in chosen)
        if cyc(): FAIL['cycle']+=1;continue
        tricks=[(w,c,o) for c in chosen for w in groups[c] for o in chosen if o!=c and w in cat[o]]
        if len(set(t[0] for t in tricks))!=nlinks: FAIL['trickcount']+=1;continue
        order=chosen[:];rng.shuffle(order);ws=[]
        for c in order:
            x=groups[c][:];rng.shuffle(x);ws.append(x)
        return {'N':N,'c':order,'w':ws},tricks
    return None,None
if __name__=='__main__':
    keep=int(sys.argv[1]);rep={}
    for lv,nl,kind,lo,hi,seed in (('hard',2,'semi',15,18,7101),('insane',4,'latin',20,23,7102)):
        rng=random.Random(seed);used=collections.Counter();catused=collections.Counter();new=B[lv][:keep];sig=set();dc=collections.Counter();T=[]
        cap,wcap=(11,4) if lv=='hard' else (13,9);relax=0
        while len(new)<406:
            recent=set(c for q in new[keep:][-2:] for c in q['c'])
            p=None
            for n_ in ((4,3) if nl==4 else (nl,)):
                p,tr=make(rng,n_,used,catused,cap,wcap,recent)
                if p is not None and tuple(sorted(p['c'])) in sig: p=None
                if p is not None: break
            if p is None:
                cap+=1;wcap+=1;relax+=1;continue
            k=tuple(sorted(p['c']))
            sig.add(k);p['g'],p['t']=board(rng,kind,lo,hi);new.append(p);T.append(tr)
            for c in p['c']: catused[c]+=1
            for w in set(d[0] for d in tr): used[w]+=1;dc[w]+=1
        print(lv,'caps ended at',cap,wcap)
        B[lv]=new;rep[lv]=T
        print(lv,'different trick words',len(dc),'most used',dc.most_common(4),'categories used',len(catused),'max',catused.most_common(2),'targets',collections.Counter(p['t'] for p in new[keep:]).most_common())
        for p,tr in list(zip(new[keep:],T))[:3]: print('  ',[ (c,w) for c,w in zip(p['c'],p['w'])],'\n     TRICKS',tr,'t',p['t'])
    json.dump(B,open('/tmp/herd/bank.json','w'),separators=(',',':'),ensure_ascii=False)
    json.dump(rep,open('/tmp/herd/tricks.json','w'))
