#!/usr/bin/env python3
"""One-off: gives sticky/index.html the 3D ground, the length marker and swipe-to-bowl. Run once on the pre-3D page.
The engine, puzzle bank, scores and duels are untouched; the old top-down drawing stays as a small field map."""
import sys, os
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=sys.argv[1] if len(sys.argv)>1 else os.path.join(HERE,'..','..')
f=os.path.join(ROOT,'sticky/index.html'); s=open(f,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
i=s.index("$('bGo').onclick=()=>{if(!S||S.st!=='play'||anim||busy)return;startPlay();const k=S.balls.length"); j=s.index("function after(x){",i); s=s[:i]+s[j:]
rep("function build(){segs();render();}", open(os.path.join(HERE,'sticky-scene.js'),encoding='utf-8').read()+"\nfunction build(){segs();render();}")
rep("  $('bGo').disabled=S.st!=='play'||!!anim||busy;}\n","  $('bGo').disabled=S.st!=='play'||!!anim||busy;sync3();}\n")
rep('''<div class="skwrap"><svg class="sksvg" id="ov" viewBox="0 4 200 136" role="img" aria-label="Cricket field from above"></svg></div>''',
    '''<i id="sksafe"></i><div class="skwrap sk3"><canvas class="skcv" id="scv" role="img" aria-label="Cricket ground from behind the bowler. Drag the marker on the pitch to choose where the ball lands, swipe up from the bottom to bowl."></canvas><svg class="sksvg skmini" id="ov" viewBox="0 4 200 136" role="img" aria-label="Field map from above"></svg><div class="sklen3" id="slen"></div><div class="skswipe3" id="sswipe">⬆ Swipe up here to bowl</div><div class="skbig3" id="sbig"></div></div>''')
rep('<div class="skrow"><span>Length</span><div class="skseg" id="segL"></div></div>','<div class="skrow sklenrow"><span>Length</span><div class="skseg" id="segL"></div></div>')
rep('</head>','''<style>.skwrap.sk3{position:relative;border:2px solid var(--ink);border-radius:16px;overflow:hidden}.skcv{display:block;width:100%;touch-action:none;background:#cfe4f5}
.sksvg.skmini{position:absolute;right:5px;top:5px;width:31%;height:auto;pointer-events:auto;cursor:pointer;background:rgba(255,255,255,.55);border-radius:10px;filter:none;overflow:hidden}.skmini .skbig{display:none}
.sklen3{position:absolute;left:8px;top:8px;padding:3px 9px;border-radius:999px;background:rgba(255,255,255,.88);color:#141414;font:900 .74rem var(--body);pointer-events:none}.sklen3:empty{display:none}
.skbig3{position:absolute;left:0;right:0;top:38%;text-align:center;font:900 1.6rem/1.1 var(--body);color:#fff;-webkit-text-stroke:5px #315C37;paint-order:stroke fill;pointer-events:none;opacity:0;transform:scale(.6);transition:opacity .2s,transform .25s;padding:0 8px}.skbig3.on{opacity:1;transform:none}.skbig3.w{-webkit-text-stroke-color:#b3261e}.skbig3.f{-webkit-text-stroke-color:#1f4fb8}
.skswipe3{position:absolute;left:50%;bottom:6px;transform:translateX(-50%);padding:4px 12px;border-radius:999px;background:rgba(20,20,20,.62);color:#fff;font:800 .74rem var(--body);pointer-events:none;white-space:nowrap}.skswipe3[hidden]{display:none}
.sklenrow{font-size:.9em}.sklenrow .skseg button{padding:5px 2px;font-size:.8rem}</style>
<script src="/games/three-sport.js?v=1"></script><script src="/games/s3d.js?v=12"></script>
</head>''')
rep('<span>Pick how to <b>bowl</b> (Pace, Swing or Spin) and a <b>length</b>, then Play ball</span>','<span>Pick <b>Pace, Swing or Spin</b>, <b>drag the red marker</b> to where the ball should pitch, then <b>swipe up</b> from the bottom of the picture</span>')
rep('<span>Read the reaction after each ball</span>','<span>Watch how he plays it, and read the reaction after each ball</span>')
# everything on one screen: Play ball sits beside the delivery buttons, the picture is as big as the screen allows
rep('<div class="skrow"><span>Bowl</span><div class="skseg" id="segS"></div></div>','<div class="skrow skbowl"><div class="skseg" id="segS"></div><button class="btn go" id="bGo" type="button">Bowl ▶</button></div>')
rep('<button class="btn go" id="bGo" type="button">Play ball ▶</button>','')
rep('</head>','<style>.skwrap.sk3{width:fit-content;margin-left:50%;margin-right:0;transform:translateX(-50%)}.skctl{gap:5px;width:min(100% - 10px,480px)}.skfdesc{display:none!important}body:has(.skwrap.sk3) .sklenrow{display:none!important}.skrow>span{display:none}.skseg button{padding:7px 2px;font-size:.84rem}.skbowl .btn.go{flex:none;padding:7px 14px;font-size:.9rem;margin:0}.skstats{margin:2px 0!important}.skteam{margin:2px auto!important}.status.skout{min-height:1.3em;margin:3px 0 2px}.skovers{margin-top:2px}#sksafe{position:fixed;left:0;bottom:0;width:1px;height:env(safe-area-inset-bottom,0px);pointer-events:none;visibility:hidden}.skbar,.skstats,.skteam{margin-top:2px!important;margin-bottom:2px!important}@media(max-height:660px){.skteam{display:none!important}.skstats{font-size:.8rem}}</style>\n</head>')
# sound: the same small synthesiser as the other sports games, with an on/off button on the picture
import os as _os
_sh=open(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)),'shell.js'),encoding='utf-8').read()
_snd=_sh[_sh.index("const SND=(()=>"):_sh.index("document.addEventListener('visibilitychange',()=>{if(document.hidden)SND.stopAll();});")]
rep("function build(){bindSliders();render();}".replace('bindSliders();',''),"function build(){render();}") if False else None
s=s.replace('<i id="sksafe"></i>','<i id="sksafe"></i>',1)
rep('<canvas class="skcv" id="scv"','<button class="sksnd" id="bSnd" type="button" aria-label="Sound" title="Sound">🔊</button><canvas class="skcv" id="scv"')
rep('</head>','<style>.sksnd{position:absolute;left:6px;bottom:6px;width:32px;height:32px;border-radius:50%;border:2px solid #141414;background:rgba(255,255,255,.9);font-size:14px;line-height:1;padding:0;cursor:pointer;z-index:4}</style>\n</head>')
_k="/* ---------- Sticky: 3D ground."
assert s.count(_k)==1
s=s.replace(_k,_snd+"document.addEventListener('visibilitychange',()=>{if(document.hidden)SND.stopAll();});\nsetTimeout(()=>{const b=document.getElementById('bSnd');if(!b)return;const show=()=>{b.textContent=SND.on?'🔊':'🔇';};show();b.onclick=e=>{e.stopPropagation();SND.set(!SND.on);show();};b.addEventListener('pointerdown',e=>e.stopPropagation());},0);\n"+_k)
open(f,'w',encoding='utf-8').write(s); print('patched',len(s))
