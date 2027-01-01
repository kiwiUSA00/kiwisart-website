import json,os,re
here=os.path.dirname(os.path.abspath(__file__))
subs=[];notes=[]
for line in open(os.path.join(here,'subjects.txt'),encoding='utf-8'):
    line=line.strip()
    if not line or line.startswith('#'): continue
    p=[x.strip() for x in line.split('|')];assert len(p)==7,line[:60]
    k,a,cl=p[0],p[1],p[2:]
    # a clue must not give the answer away by name
    words=[w for w in re.findall(r"[A-Za-zÀ-ÿ']+",a) if len(w)>3 and w.lower() not in('the','great','mount','giant','queen','brothers','river','island','house','tower','games','white','gray','blue')]
    for i,c in enumerate(cl):
        for w in words:
            if re.search(r'\b'+re.escape(w)+r'\b',c,re.I): notes.append('clue %d names the answer: %s / %s'%(i+1,a,c))
        if len(c)>92: notes.append('long clue (%d): %s / %s'%(len(c),a,c))
    subs.append({'k':k,'a':a,'c':cl})
assert len(set(s['a'] for s in subs))==len(subs)
src=open(os.path.join(here,'rules.src.js'),encoding='utf-8').read()
open(os.path.join(here,'rules.js'),'w',encoding='utf-8').write(src.replace('__SUBS__',json.dumps(subs,ensure_ascii=False,separators=(',',':'))))
print('subjects',len(subs));print('\n'.join(notes))
