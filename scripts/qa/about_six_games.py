# Every game page's About block recommends exactly six games, none of them itself, none repeated.
import re,glob,sys
bad=0
for f in sorted(glob.glob('*/index.html')):
    s=open(f,encoding='utf-8').read();i=s.find('<section class="sa"')
    if i<0: continue
    sa=s[i:s.index('</section>',i)];u=re.search(r'<ul class="sam">([\s\S]*?)</ul>',sa)
    if not u: print('BAD no list',f);bad+=1;continue
    h=re.findall(r'<li><a href="([^"]*)"',u.group(1));g=f.split('/')[0]
    if len(h)!=6 or len(set(h))!=6 or any(re.fullmatch(r'https://kiwisart\.com/%s/'%g,x) for x in h): print('BAD',f,len(h));bad+=1
print('PROBLEMS',bad)
