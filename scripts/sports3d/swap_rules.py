# Put a game's freshly built rules.js into its live page without rebuilding the page (the live pages carry later hand patches).
# The page holds the rules file word for word, so the committed rules text is swapped for the new one.
#   python3 scripts/sports3d/swap_rules.py outlier [more games]
import sys,os,subprocess
here=os.path.dirname(os.path.abspath(__file__));root=os.path.join(here,'..','..')
for g in sys.argv[1:]:
    new=open(os.path.join(here,g,'rules.js'),encoding='utf-8').read().strip()
    old=subprocess.run(['git','-C',root,'show','HEAD:scripts/sports3d/%s/rules.js'%g],capture_output=True,text=True).stdout.strip()
    p=os.path.join(root,g,'index.html');s=open(p,encoding='utf-8').read()
    if new in s: print(g,'rules already current')
    else:
        assert s.count(old)==1,g+': the committed rules text was not found exactly once in the page'
        s=s.replace(old,new);print(g,'rules swapped in (%d -> %d bytes)'%(len(old),len(new)))
    # the screen code too, when it has changed
    nu=open(os.path.join(here,g,'ui.js'),encoding='utf-8').read().strip();ou=subprocess.run(['git','-C',root,'show','HEAD:scripts/sports3d/%s/ui.js'%g],capture_output=True,text=True).stdout.strip()
    if nu!=ou and nu not in s:
        assert s.count(ou)==1,g+': the committed ui text was not found exactly once in the page';s=s.replace(ou,nu);print(g,'screen code swapped in')
    open(p,'w',encoding='utf-8').write(s)
