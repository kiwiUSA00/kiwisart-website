# Add answers to Outlier lists. Reads lines "cat: Name; Name|other name; ..." from a file (or stdin), skips anything already
# on that list under any spelling, and appends the rest at the end of the list (after a ">>" marker on lists that were live
# before Jan 3 2027, so days already played are judged by the list as it was).
#   python3 add_answers.py more.txt
import sys,re,unicodedata,os
here=os.path.dirname(os.path.abspath(__file__))
def norm(s):
    s=unicodedata.normalize('NFD',s.lower());s=''.join(ch for ch in s if unicodedata.category(ch)!='Mn');s=s.replace('&','and');s=re.sub(r'^the\s+','',s);return re.sub(r'[^a-z0-9]','',s)
L=open(here+'/data.txt',encoding='utf-8').read().split('\n')
heads=[i for i,l in enumerate(L) if l.startswith('#')];order=[L[i][1:].split('|')[0] for i in heads]
src=open(sys.argv[1],encoding='utf-8').read() if len(sys.argv)>1 else sys.stdin.read()
tot=0
for line in src.split('\n'):
    line=line.strip()
    if not line or line.startswith('//'): continue
    k,rest=line.split(':',1);k=k.strip();assert k in order,k
    i=heads[order.index(k)]+1;cur=[x.strip() for x in L[i].split(';') if x.strip()]
    have=set()
    for x in cur:
        if x=='>>': continue
        for a in x.split('|'): have.add(norm(a.split('@')[0].lstrip('~')))
    add=[]
    for x in rest.split(';'):
        x=x.strip()
        if not x: continue
        names=[a.strip() for a in x.split('|')];assert '@' not in x and all(2<=len(a)<=40 for a in names),x
        if norm(names[0]) in have: continue
        names=[names[0]]+[a for a in names[1:] if norm(a) not in have]
        for a in names: have.add(norm(a))
        add.append('|'.join(names))
    if not add: print(k,'nothing new');continue
    if order.index(k)<27 and '>>' not in cur: cur.append('>>')
    L[i]=';'.join(cur+add);tot+=len(add);print(k,'+%d'%len(add),'->',len([x for x in cur+add if x!='>>']))
open(here+'/data.txt','w',encoding='utf-8').write('\n'.join(L));print('added',tot)
