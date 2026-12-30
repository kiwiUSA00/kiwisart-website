import json,sys,itertools,collections,random
sys.path.insert(0,'/tmp/herd');from soft import ALSO,C,famfit
B=json.load(open('/tmp/herd/bank.json'));N=5
def fits(w,c): return w in C[c] or w in ALSO.get(c,()) or famfit(w,c)
def count_solutions(p):
    words=[w for g in p['w'] for w in g];cs=p['c']
    opts=[[k for k,c in enumerate(cs) if k==i//N or fits(w,c)] for i,w in enumerate(words)]
    order=sorted(range(25),key=lambda i:len(opts[i]));left=[N]*N;n=0
    def go(i):
        nonlocal n
        if i==25: n+=1;return
        for k in opts[order[i]]:
            if left[k]:
                left[k]-=1;go(i+1);left[k]+=1
                if n>1: return
    go(0);return n
def play(p):
    # the game's own rules: swap neighbors, a finished row or column locks, swaps jump over locked cells
    grid=p['g'][:];lock=[];sw=0
    grp=lambda i:i//N
    def lc():
        s=set()
        for t,k,g in lock:
            for j in range(N): s.add(k*N+j if t=='r' else j*N+k)
        return s
    def check():
        L=lc()
        for t in 'rc':
            for k in range(N):
                cells=[k*N+j if t=='r' else j*N+k for j in range(N)]
                if any(q in L for q in cells): continue
                g=grp(grid[cells[0]])
                if all(grp(grid[q])==g for q in cells): lock.append((t,k,g));L|=set(cells)
    assert not lock
    check();assert not lock,'starts with a finished line'
    G=[[grp(grid[r*N+c]) for c in range(N)] for r in range(N)]
    best=None
    for orient in 'cr':
        lines=[[ (r*N+c if orient=='c' else c*N+r) for r in range(N)] for c in range(N)]   # each line gets sorted
        if any(len(set(grp(grid[q]) for q in ln))!=N for ln in lines): continue
        for pi in itertools.permutations(range(N)):
            cost=sum(sum(1 for a in range(N) for b in range(a+1,N) if pi[grp(grid[ln[a]])]>pi[grp(grid[ln[b]])]) for ln in lines)
            if best is None or cost<best[0]: best=(cost,orient,pi,lines)
    cost,orient,pi,lines=best
    for ln in lines:      # bubble sort this line; other-direction lines lock as they complete, which only removes work
        done=False
        while not done:
            done=True
            L=lc();free=[q for q in ln if q not in L]
            for a in range(len(free)-1):
                x,y=free[a],free[a+1]
                if pi[grp(grid[x])]>pi[grp(grid[y])]:
                    grid[x],grid[y]=grid[y],grid[x];sw+=1;check();done=False;break
    return len(lock)==N,sw
keep=25;bad=[];stats=collections.Counter()
for lv in ('hard','insane'):
    seen=set()
    for i,p in enumerate(B[lv][keep:],keep):
        ws=[w for g in p['w'] for w in g]
        if len(set(ws))!=25 or any(len(w)>8 for w in ws): bad.append((lv,i,'words'))
        if sorted(p['g'])!=list(range(25)): bad.append((lv,i,'grid'))
        n=count_solutions(p)
        if n!=1: bad.append((lv,i,'answers=%d'%n))
        ok,sw=play(p)
        if not ok or sw>p['t']: bad.append((lv,i,'par',sw,p['t']))
        stats[lv,'under' if sw<p['t'] else 'exact']+=1
        k=tuple(sorted(p['c']))
        if k in seen: bad.append((lv,i,'repeat set'))
        seen.add(k)
        G=[x//N for x in p['g']];mx=max(max(G[r*N:r*N+N].count(g) for g in range(N)) for r in range(N));mc=max(max(G[c::N].count(g) for g in range(N)) for c in range(N))
        stats[lv,'most of one group in a line',max(mx,mc)]+=1
print('problems',len(bad),bad[:10]);print(sorted(stats.items(),key=str))
