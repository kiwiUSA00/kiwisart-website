# Mark everyday answers among the later additions with a leading "!" so they score like everyday answers, not like deep pulls.
#   python3 mark_common.py common.txt      lines:  cat: Name; Name
import sys,os
here=os.path.dirname(os.path.abspath(__file__));L=open(here+'/data.txt',encoding='utf-8').read().split('\n')
order=[l[1:].split('|')[0] for l in L if l.startswith('#')];heads={l[1:].split('|')[0]:i for i,l in enumerate(L) if l.startswith('#')};tot=0
for line in open(sys.argv[1],encoding='utf-8').read().split('\n'):
    if ':' not in line: continue
    k,rest=line.split(':',1);k=k.strip();i=heads[k]+1;cur=L[i].split(';');m=cur.index('>>')+1 if '>>' in cur else None
    if m is None: print(k,'has no later additions; skipped');continue
    want={x.strip() for x in rest.split(';') if x.strip()};n=0
    for j in range(m,len(cur)):
        nm=cur[j].split('|')[0]
        if nm in want: cur[j]='!'+cur[j];n+=1
    L[i]=';'.join(cur);tot+=n;print(k,'marked',n,'of',len(want))
open(here+'/data.txt','w',encoding='utf-8').write('\n'.join(L));print('marked',tot)
