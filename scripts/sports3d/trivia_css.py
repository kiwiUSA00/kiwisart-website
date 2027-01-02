# Put (or refresh) the small block of trivia style fixes in the live trivia pages without rebuilding them.
#   python3 scripts/sports3d/trivia_css.py
import os,re
here=os.path.dirname(os.path.abspath(__file__));root=os.path.join(here,'..','..')
css=open(os.path.join(here,'sports.css'),encoding='utf-8').read();css=css[css.index('/*ktrv1'):].strip()
WIDE=['globe']
for g in ['outlier','globe','ballpark','timeline','higher','connect','whoami']:
    p=os.path.join(root,g,'index.html');s=open(p,encoding='utf-8').read()
    s=re.sub(r'<style id="ktrv1">.*?</style>\n?','',s,flags=re.S)
    # on a computer Globe uses more of the window (the Earth is drawn as big as the shorter side allows)
    extra='@media (min-width:900px) and (min-height:640px){.wrap{max-width:min(880px,calc(100vw - 48px))}.g3wrap,.g3ctl{width:min(580px,max(420px,calc(100dvh - 400px)))!important;margin-left:auto!important;margin-right:auto!important}.glchip b{font-size:1.5rem}}' if g in WIDE else ''
    assert s.count('</head>')==1;s=s.replace('</head>','<style id="ktrv1">'+css+extra+'</style>\n</head>')
    open(p,'w',encoding='utf-8').write(s);print(g,'style block in place')
