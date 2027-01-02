import json,os
here=os.path.dirname(os.path.abspath(__file__))
cats=[];cur=None
for line in open(os.path.join(here,'facts.txt'),encoding='utf-8'):
    line=line.rstrip('\n')
    if not line.strip() or line.startswith('#'): continue
    if line.startswith('@'):
        k,q,u,m=[x.strip() for x in line[1:].split('|')]
        cur={'k':k,'q':q,'u':u,'m':1.0,'it':[]}
        if m.startswith('diff:'): cur['d']=[float(x) for x in m[5:].split(',')]
        else: cur['m']=float(m)
        cats.append(cur)
    else:
        n,v=line.rsplit('|',1);v=float(v);cur['it'].append([n.strip(),int(v) if v==int(v) else v])
for c in cats:
    names=[x[0] for x in c['it']];assert len(set(names))==len(names),c['k']
src=open(os.path.join(here,'rules.src.js'),encoding='utf-8').read()
open(os.path.join(here,'rules.js'),'w',encoding='utf-8').write(src.replace('__CATS__',json.dumps(cats,ensure_ascii=False,separators=(',',':'))))
print('categories',len(cats),'things',sum(len(c['it']) for c in cats))
