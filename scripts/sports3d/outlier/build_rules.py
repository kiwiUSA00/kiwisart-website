import json,os
here=os.path.dirname(os.path.abspath(__file__))
cats=[];cur=None
for line in open(os.path.join(here,'data.txt'),encoding='utf-8').read().split('\n'):
    line=line.strip()
    if not line: continue
    if line.startswith('#'):
        k,a,p,lv=line[1:].split('|');cur=dict(k=k,a=a,p=p,lv=['easy','medium','hard','insane'].index(lv),it=[]);cats.append(cur)
    else: cur['it']+=[x.strip() for x in line.split(';') if x.strip()]
for c in cats:
    if c['k']=='shakespeare': c['only']=['none','has']
    c['it']=';'.join(c['it'])
src=open(os.path.join(here,'rules.src.js'),encoding='utf-8').read()
open(os.path.join(here,'rules.js'),'w',encoding='utf-8').write(src.replace('__CATS__',json.dumps(cats,ensure_ascii=False,separators=(',',':'))))
print('rules.js',os.path.getsize(os.path.join(here,'rules.js')))
