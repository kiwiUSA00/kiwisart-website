import json,os
here=os.path.dirname(os.path.abspath(__file__))
ev=[]
for line in open(os.path.join(here,'events.txt'),encoding='utf-8'):
    line=line.rstrip('\n')
    if not line.strip() or line.startswith('#'): continue
    n,y=line.split('|');ev.append([n.strip(),int(y)])
src=open(os.path.join(here,'rules.src.js'),encoding='utf-8').read()
open(os.path.join(here,'rules.js'),'w',encoding='utf-8').write(src.replace('__EVENTS__',json.dumps(ev,ensure_ascii=False,separators=(',',':'))))
print('events',len(ev))
