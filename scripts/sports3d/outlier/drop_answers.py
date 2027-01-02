# Remove named answers from Outlier lists (only ones added after the ">>" marker, or in lists that went live Jan 3).  Lines: "cat: Name; Name"
import sys,os
here=os.path.dirname(os.path.abspath(__file__));L=open(here+'/data.txt',encoding='utf-8').read().split('\n')
heads={l[1:].split('|')[0]:i for i,l in enumerate(L) if l.startswith('#')};order=[l[1:].split('|')[0] for l in L if l.startswith('#')]
for line in open(sys.argv[1],encoding='utf-8').read().split('\n'):
    if ':' not in line: continue
    k,rest=line.split(':',1);k=k.strip();i=heads[k]+1;cur=L[i].split(';');m=cur.index('>>') if '>>' in cur else (0 if order.index(k)>=27 else len(cur))
    gone=[x.strip() for x in rest.split(';') if x.strip()];keep=cur[:m+1 if '>>' in cur else m]+[x for x in cur[(m+1 if '>>' in cur else m):] if x.split('|')[0] not in gone]
    miss=[g for g in gone if g not in [x.split('|')[0] for x in cur[m:]]];print(k,'-%d'%(len(cur)-len(keep)),'not found:' if miss else '',miss or '');L[i]=';'.join(keep)
open(here+'/data.txt','w',encoding='utf-8').write('\n'.join(L))
