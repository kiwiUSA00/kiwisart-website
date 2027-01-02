import json,os,re,sys
here=os.path.dirname(os.path.abspath(__file__));root=os.path.join(here,'..','..','..')
links=[]
for line in open(os.path.join(here,'links.txt'),encoding='utf-8'):
    line=line.strip()
    if not line or line.startswith('#'): continue
    k,t,it=line.split('|');it=[x.strip() for x in it.split(';') if x.strip()]
    assert 4<=len(it)<=8,(t,len(it));assert len(set(x.lower() for x in it))==len(it),t
    links.append({'k':k,'t':t,'it':it})
# dictionary (Wordfall's list) for checking the word links
m=re.search(r'const WORDS="([^"]+)"',open(os.path.join(root,'wordfall','index.html'),encoding='utf-8').read());DICT=set(m.group(1).split());MAXL=99
# a bigger word list when it is installed (pip install english-words); plus a few everyday compounds it lacks
try:
    from english_words import get_english_words_set
    DICT|=get_english_words_set(['web2','gcide'],lower=True,alpha=True)
except Exception: print('note: english-words not installed, checking against the Wordfall list only')
DICT|=set('birdbrain carpool carwash fishbowl fishcake fishpond hairbrush hairspray hairline horsepower horseplay iceberg icebox icebreaker keypad keyring lifestyle lifelong newsroom newsstand newscast newsreel roadblock roadshow roadkill roadmap schoolbag schoolyard shoebox shoehorn shoestring shoemaker tablecloth tabletop tableware timeshare workload workbench workforce crossfire crosswalk crossbar download downpour update upgrade upload uphill uptown horseback drawback feedback comeback payback quarterback lifeboat houseboat speedboat rowboat tugboat catwalk sidewalk moonwalk sleepwalk boardwalk brainstorm hailstorm firestorm marketplace workplace birthplace showplace commonplace backyard shipyard junkyard vineyard courtyard wetland dreamland mainland wasteland bulletproof soundproof childproof foolproof weatherproof nightlight teabag lunchbox windsurf homepage moonwalk stardust sandbox sandbar earwig earphone doorstop windsock teacake textbook jailbird ladybird timeline toolbox mailbox nighttime bedside bedtime daytime seaside fireside outside inside airline airfield'.split())
word=lambda L,i:(L['t']+i if L['k']=='wa' else i+L['t']).lower()
notes=[]
for L in links:
    if L['k'] in('wa','wb'):
        for i in L['it']:
            w=word(L,i)
            if len(w)<=MAXL and w not in DICT: notes.append('not in dictionary: '+w)
# clashes: item j of link a would also be right for link b
norm=lambda s:s.lower()
for a,L in enumerate(links):
    L['x']={}
    for b,M in enumerate(links):
        if a==b: continue
        hit=[]
        for j,i in enumerate(L['it']):
            if M['t']==L['t'] or norm(i) in [norm(x) for x in M['it']]: hit.append(j)
            elif M['k'] in('wa','wb') and L['k'] in('wa','wb') and word(M,i) in DICT: hit.append(j)
        if hit: L['x'][b]=hit
        if len(hit)>=4 and M['t']!=L['t'] and L['k'] not in('wa','wb'): notes.append('heavy overlap: %s / %s %s'%(L['t'],M['t'],[L['it'][j] for j in hit]))
src=open(os.path.join(here,'rules.src.js'),encoding='utf-8').read()
open(os.path.join(here,'rules.js'),'w',encoding='utf-8').write(src.replace('__LINKS__',json.dumps(links,ensure_ascii=False,separators=(',',':'))))
print('links',len(links),'kinds',len(set(L['k'] for L in links)));print('\n'.join(notes))
