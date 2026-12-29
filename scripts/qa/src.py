import sys,re
R='/home/claude/kiwisart-website/'
g=sys.argv[1];n=int(sys.argv[2]);s=open(R+g+'/index.html',encoding='utf-8').read()
sd='/home/claude/kiwisart-website/scripts/sports3d/%s/ui.js'%g
import os
if os.path.exists(sd): s=open(sd,encoding='utf-8').read()+'\n'+open(sd.replace('ui.js','rules.js'),encoding='utf-8').read()
for f in sys.argv[3:]:
    m=re.search(r"(function %s\(|\b%s\s*[:=]\s*(?:function\s*)?\(|%s)"%(re.escape(f),re.escape(f),re.escape(f)) if not f.startswith('~') else re.escape(f[1:]),s)
    if not m: print('--',f,'NOT FOUND');continue
    print('--',f,':',re.sub(r'\s+',' ',s[m.start():m.start()+n]))
