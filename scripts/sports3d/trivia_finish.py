# Run after build.py for a trivia game: build.py writes a "More sports games" list, this swaps in the six other trivia games,
# the "Also searched as" line and the Trivia genre.   python3 scripts/sports3d/trivia_finish.py [game ...]
import re,sys,os
ROOT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')+'/';T=['outlier','globe','ballpark','timeline','higher','connect','whoami']
ALSO={'higher':'which is bigger, higher or lower, compare, more or less, general knowledge.','connect':'connections, what links them, common link, groups, only connect.','whoami':'guess who, mystery person, clues, riddles, twenty questions.'}
hub=open(ROOT+'games/index.html',encoding='utf-8').read();info={}
for g in T:
    m=re.search(r'<a class="game %s".*?<h3>([^<]*)</h3>.*?<p>([^<]*)</p>'%g,hub,re.S);info[g]=(m.group(1),m.group(2))
for g in (sys.argv[1:] or list(ALSO)):
    p=ROOT+g+'/index.html';s=open(p,encoding='utf-8').read();others=[x for x in T if x!=g];k=T.index(g)%6;others=others[k:]+others[:k]
    lis=''.join('<li><a href="https://kiwisart.com/%s/">%s<span>%s</span></a></li>'%(x,info[x][0],info[x][1]) for x in others)
    s,n=re.subn(r'(<p class="saOrig">.*?</p>\n)?<h3>More [a-z ]*games</h3><ul class="sam">.*?</ul>',lambda _:'<p class="saOrig">Also searched as: '+ALSO[g]+'</p>\n<h3>More trivia games</h3><ul class="sam">'+lis+'</ul>',s,count=1,flags=re.S);assert n==1,g
    open(p,'w',encoding='utf-8').write(s.replace('"genre": ["Sports", "Puzzle"]','"genre": ["Trivia", "Puzzle"]'));print('finished',g)
