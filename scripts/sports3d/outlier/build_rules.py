import json,os
here=os.path.dirname(os.path.abspath(__file__))
cats=[];cur=None
for line in open(os.path.join(here,'data.txt'),encoding='utf-8').read().split('\n'):
    line=line.strip()
    if not line: continue
    if line.startswith('#'):
        k,a,p,lv=line[1:].split('|');cur=dict(k=k,a=a,p=p,lv=['easy','medium','hard','insane'].index(lv),it=[]);cats.append(cur)
    else:
        # ">>" in a list marks where answers added later begin: days already played keep judging by the list as it was (n0 answers)
        for x in line.split(';'):
            x=x.strip()
            if not x: continue
            if x=='>>': cur['n0']=sum(1 for y in cur['it'] if '@X' not in y.split('|')[0]);continue
            cur['it'].append(x)
# other names that should be understood when typed but never judged by their own letters (short forms, long official names)
MATCH_ONLY=set('usa us uk uae drc dc vw mma ufc bjj afl f1 formulaone formula1 nascar america states unitedstatesofamerica greatbritain britain england republicofkorea korea republicofthecongo republicofcongo congobrazzaville drcongo democraticrepublicofcongo congokinshasa washingtondc luxembourgcity djibouticity emirates federatedstatesofmicronesia au asl bsl motogp superbike wolves mice geese oxen lice octopi octopuses lillies lilly fuschia feet fettucine gingko vermillion brusselsprout brusselsprouts associationfootball americanfootball beans lentils chickpeas kronor kroner bells toms pawpaw dobermann aluminium'.split())-set(['pawpaw','aluminium'])
import re,unicodedata
def norm(s):
    s=unicodedata.normalize('NFD',s.lower());s=''.join(ch for ch in s if unicodedata.category(ch)!='Mn');s=s.replace('&','and');s=re.sub(r'^the\s+','',s);return re.sub(r'[^a-z0-9]','',s)
for c in cats:
    if c['k']=='shakespeare': c['only']=['none','has']
    whole=c['k'] in ('president','shakespeare')
    out=[]
    for it in c['it']:
        bang='!' if it.startswith('!') else '';it=it.lstrip('!')
        p=it.split('|');out.append(bang+'|'.join([p[0]]+[('~'+a.lstrip('~')) if (whole or a.startswith('~') or norm(a) in MATCH_ONLY or norm(a) in (norm(p[0].split('@')[0])+'s',norm(p[0].split('@')[0])+'es')) else a for a in p[1:]]))
    c['it']=';'.join(out)
src=open(os.path.join(here,'rules.src.js'),encoding='utf-8').read()
open(os.path.join(here,'rules.js'),'w',encoding='utf-8').write(src.replace('__CATS__',json.dumps(cats,ensure_ascii=False,separators=(',',':'))))
print('rules.js',os.path.getsize(os.path.join(here,'rules.js')))
