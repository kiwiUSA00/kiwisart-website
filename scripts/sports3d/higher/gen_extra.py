# One-off (Jan 2 2027): builds extra Higher or Lower subjects from data the site already holds, and appends them to facts.txt.
#   city latitudes and metro populations: Globe's place list (Natural Earth map data)
#   events: Timeline's events.txt      births: the first clue of Who Am I's people
import re,json,os,subprocess
here=os.path.dirname(os.path.abspath(__file__));up=os.path.dirname(here)
P=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('%s/globe/rules.js').PLACES.slice(0,1207)))"%up]))
have={}
for l in open(here+'/facts.txt',encoding='utf-8'):
    if l.startswith('@'): k=l[1:].split('|')[0].strip();have[k]=set()
    elif '|' in l and not l.startswith('#'): have[k].add(l.rsplit('|',1)[0].strip())
assert not any(k in have for k in('north','south','metro','event','born2')),'already added'
seen=set();cities=[]
for p in P:
    if (p[4]<=2 or (p[4]==3 and p[5])) and p[0] not in seen: seen.add(p[0]);cities.append(p)
out=['','# ---- added Jan 2 2027, second pass (in play from Jan 3): built by gen_extra.py from Globe, Timeline and Who Am I data ----']
out.append('@ north | Which city is farther north? | ° north | diff:20,10,4,1.5');out+=['%s|%.1f'%(p[0],p[2]) for p in cities if p[2]>=1]
out.append('@ south | Which city is farther south? | ° south | diff:12,6,3,1.5');out+=['%s|%.1f'%(p[0],-p[2]) for p in cities if p[2]<=-1]
# City populations were tried and dropped: the map data's figures are years old and several cities have since overtaken others (Chengdu, Lagos, Kinshasa).
ev=[]
for l in open(up+'/timeline/events.txt',encoding='utf-8'):
    l=l.strip()
    if l and not l.startswith('#') and '|' in l:
        n,y=l.rsplit('|',1)
        if n not in have['later'] and int(y)>0: ev.append((n,int(y)))
out.append('@ event | Which happened later? | year | diff:150,50,15,3');out+=['%s|%d'%e for e in ev]
bn=[]
for l in open(up+'/whoami/subjects.txt',encoding='utf-8'):
    f=l.rstrip('\n').split('|')
    if f[0]!='person' or len(f)<7 or f[1] in have['born'] or ' and ' in f[1]: continue
    m=re.search(r'born\b[^.]*?\bin (\d{4})(?!s)\b(?! BC)',f[2])
    if m and 'around' not in f[2] and 'about' not in f[2]: bn.append((f[1],int(m.group(1))))
out.append('@ born2 | Who was born later? | year | diff:150,50,15,3');out+=['%s|%d'%b for b in bn]
open(here+'/facts.txt','a',encoding='utf-8').write('\n'.join(out)+'\n')
print('north',sum(1 for p in cities if p[2]>=1),'south',sum(1 for p in cities if p[2]<=-1),'events',len(ev),'births',len(bn))
