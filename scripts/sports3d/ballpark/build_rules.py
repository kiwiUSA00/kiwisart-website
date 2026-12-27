import json,os,re
here=os.path.dirname(os.path.abspath(__file__))
facts=[]
for line in open(os.path.join(here,'facts.txt'),encoding='utf-8'):
    line=line.rstrip('\n')
    if not line.strip() or line.startswith('#'): continue
    q,a,u,k=line.split('|');facts.append([q.strip(),float(a) if '.' in a else int(a),u.strip(),k.strip()])
src=open(os.path.join(here,'rules.src.js'),encoding='utf-8').read()
geo=json.load(open(os.path.join(here,'geo.json'),encoding='utf-8'))
open(os.path.join(here,'rules.js'),'w',encoding='utf-8').write(src.replace('__FACTS__',json.dumps(facts,ensure_ascii=False,separators=(',',':'))).replace('__CITIES__',json.dumps(geo['cities'],ensure_ascii=False,separators=(',',':'))).replace('__COUNTRIES__',json.dumps(geo['countries'],ensure_ascii=False,separators=(',',':'))))
print('facts',len(facts),'cities',len(geo['cities']),'countries',len(geo['countries']))
