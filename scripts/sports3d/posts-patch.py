#!/usr/bin/env python3
"""One-off: turns posts/index.html from the SVG scene + sliders into the 3D scene + drag controls.
Run once on the pre-3D page (git history has it). Kept for reference; the engine and puzzle bank are untouched."""
import re, sys, os
HERE=os.path.dirname(os.path.abspath(__file__)); ROOT=sys.argv[1] if len(sys.argv)>1 else os.path.join(HERE,'..','..')
f=os.path.join(ROOT,'posts/index.html'); s=open(f,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:80]); s=s.replace(a,b)
def cut(name):
    """remove function `name` (up to the next function at the same level) and return its text"""
    global s
    m=re.search(r'\n\s*function '+name+r'\(',s); assert m,name; i=m.start()
    n=re.compile(r'\n\s*(?:async )?function [A-Za-z0-9_$]+\(|\n/\* -{5,}|\n\$\(\'bGo\'\)|\nconst CKEY').search(s,i+10); t=s[i:n.start()]; s=s[:i]+s[n.start():]; return t
for fn in ['drawPitch','flightOf','flyBall','bindSliders','labels','replayKicks']: cut(fn)
scene=open(os.path.join(HERE,'posts-scene.js'),encoding='utf-8').read()
rep("function build(){bindSliders();render();}", scene+"\nfunction build(){bindSliders();render();}")
rep("flash={sx:p.sx,sy:p.sy,trail,ex:ex.x+coachJit(S.m,k),ey:ex.margin<0||ex.low?50:Math.max(8,30-(H-40)/6),","flash={v:p.v.clone(),trail,ex:ex.x+coachJit(S.m,k),ey:ex.margin<0||ex.low?1.1:HY(H),")
# page: canvas instead of the svg, steppers instead of sliders
rep('''<svg class="pssvg" id="ov" viewBox="0 0 200 150" role="img" aria-label="Rugby posts seen from behind the kicker"></svg></div>''',
    '''<canvas class="pscv" id="pcv" role="img" aria-label="Rugby posts seen from behind the kicker. Drag the ring to aim, pull back from the ball to kick."></canvas><svg class="pspov" id="pov" aria-hidden="true"></svg><div class="pswind3" id="pwind"></div><div class="psbig3" id="pbig"></div></div>''')
i=s.index('<label class="psrow"><span>Power</span>'); j=s.index('<p class="pscoach" id="coach"></p>',i)
s=s[:i]+'''<p class="pshint3" id="pnote3"></p><p class="pscoach" id="coach"></p>
    <div class="psstep">
      <div><span>Power</span><button type="button" data-k="P" data-d="-5" aria-label="Less power">−</button><b id="vP"></b><button type="button" data-k="P" data-d="5" aria-label="More power">+</button></div>
      <div><span>Height</span><button type="button" data-k="H" data-d="-5" aria-label="Lower">−</button><b id="vH"></b><button type="button" data-k="H" data-d="5" aria-label="Higher">+</button></div>
      <div><span>Curve</span><button type="button" data-k="C" data-d="-5" aria-label="Curve left">◀</button><b id="vC"></b><button type="button" data-k="C" data-d="5" aria-label="Curve right">▶</button></div>
      <button class="btn go" id="bGo" type="button">Kick ▶</button>
    </div>
    '''+s[j:]
rep('''<p class="pscoach" id="coach"></p>
    <button class="btn go" id="bGo" type="button">Kick ▶</button>''','')
rep('</head>','''<style>.pscv{display:block;width:100%;touch-action:none;cursor:grab;background:#cfe4f5}.pspov{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;overflow:visible}
.pswind3{position:absolute;left:6px;top:6px;display:flex;align-items:center;gap:5px;pointer-events:none;font:900 .74rem var(--body);color:#141414}.pswind3 b{background:rgba(255,255,255,.85);border-radius:999px;padding:2px 7px}
.psbig3{position:absolute;left:0;right:0;top:24%;text-align:center;font:900 1.7rem var(--body);color:#fff;-webkit-text-stroke:5px #1f7a3a;paint-order:stroke fill;pointer-events:none;opacity:0;transform:scale(.6);transition:opacity .2s,transform .25s}.psbig3.on{opacity:1;transform:none}.psbig3.no{-webkit-text-stroke-color:#b3261e}
.pshint3{margin:0;text-align:center;font:600 .8rem/1.3 var(--body);color:var(--mute)}.pshint3 b{color:var(--ink)}
.psstep{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;align-items:stretch}.psstep .btn.go{grid-column:1/-1}.pshint3:empty{display:none}.psstep>div{display:grid;grid-template-columns:auto 1fr auto;grid-template-rows:auto auto;align-items:center;column-gap:2px;border:2px solid var(--ink);border-radius:12px;padding:3px 4px 4px;background:var(--card)}
.psstep span{grid-column:1/-1;text-align:center;font:800 .62rem var(--body);letter-spacing:.08em;text-transform:uppercase;color:var(--mute)}.psstep b{text-align:center;font:900 .95rem var(--body);font-variant-numeric:tabular-nums;color:var(--ink)}
.psstep button{width:26px;height:28px;border-radius:9px;border:2px solid var(--ink);background:var(--tile);color:var(--ink);font:900 .95rem/1 var(--body);padding:0;cursor:pointer}.psstep button:disabled{opacity:.4}
.psctl .psstep .btn.go{width:100%;height:34px;padding:0 12px;border-radius:12px;font-size:.9rem}</style>
<script src="/games/three-sport.js?v=1"></script><script src="/games/s3d.js?v=11"></script>
</head>''')
# words
rep('<span>Set <b>power</b>, <b>height</b> and <b>curve</b></span>','<span><b>Drag the ring</b> to aim: up for height, sideways for curve</span>')
rep('<li><span class="n">1</span><span class="e">🎚️</span>','<li><span class="n">1</span><span class="e">👆</span>')
rep('<span>The dashed ring shows where the <b>coach expects</b> the ball to go. Then Kick</span>','<span>The ring is where the <b>coach expects</b> it to go. <b>Pull back</b> from the ball and let go to kick</span>')
rep('<ol><li>Set power, height and curve</li><li>The dashed ring shows where the coach expects the ball to go. Then Kick</li>','<ol><li>Drag the ring to aim: up for height, sideways for curve</li><li>The ring is where the coach expects the ball to go. Pull back from the ball and let go to kick. Past 100 power the ball goes further but wilder</li>')
rep('<p>A daily rugby kicking deduction puzzle. Free, no sign-up.</p>','<p>A daily rugby kicking game in 3D. Aim, pull back and kick, then learn what the conditions are really doing. Free, no sign-up.</p>')
import re as _r
for a,b in [('Set power, height and curve, then Kick.','Drag the ring to aim, then pull back from the ball and let go.')]:
    assert a in s,a; s=s.replace(a,b)
# over-hit: power can go to 120. Each 5 past 100 adds only 3 power and magnifies all sideways movement by 15%.
rep("  const Pe=P*(1-mod.turf*turf)-rushHit*9;","  const ov=Math.max(0,P-100)/5,wild=1+.15*ov,Pp=Math.min(P,100)+ov*3;\n  const Pe=Pp*(1-mod.turf*turf)-rushHit*9;")
rep("  const x=cross*.045*mod.wind*f+C*.11*curveEff+slice;","  const x=(cross*.045*mod.wind*f+C*.11*curveEff+slice)*wild;")
rep("parts:{wind:cross*.045*(mod.wind)*f,curve:C*.11*curveEff,slice,pe:Pe,need,turfLoss:P*mod.turf*turf,rushLoss:rushHit*9}","parts:{wind:cross*.045*(mod.wind)*f*wild,curve:C*.11*curveEff*wild,slice:slice*wild,pe:Pe,need,turfLoss:Pp*mod.turf*turf,rushLoss:rushHit*9,wild}")
rep("  for(let P=30;P<=100;P+=5)for(let H=5;H<=95;H+=5){const f0=fly(kk,match.turf,P,H,0,model,k),kc=.11*Math.max(.1,1-model.rain*kk.rain);","  for(let P=30;P<=(model===COACH?100:120);P+=5)for(let H=5;H<=95;H+=5){const f0=fly(kk,match.turf,P,H,0,model,k),kc=.11*Math.max(.1,1-model.rain*kk.rain)*(1+.15*Math.max(0,P-100)/5);")
rep("const sc=g.pts*100-Math.abs(fl.x-aim)*10-(fl.margin>0?0:50)-Math.abs(fl.margin-8)*.05;","const sc=g.pts*100-Math.abs(fl.x-aim)*10-(fl.margin>0?0:50)-Math.abs(fl.margin-8)*.05-(P>100?30:0);")
open(f,'w',encoding='utf-8').write(s); print('patched',len(s))
