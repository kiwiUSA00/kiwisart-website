# Crowns: clash marks and message, a hint crown that is locked in, and Reveal.
import sys,asyncio,json;sys.path.insert(0,'/tmp/sv');from lib import *
async def run(br,vp,lvi,shot):
    out={'posts':[]};c,p=await newpage(br,'crowns',out);await p.set_viewport_size({'width':vp[0],'height':vp[1]})
    p.on('request',lambda r: out['posts'].append(r.url) if r.method=='POST' and 'crowns_scores' in r.url else None)
    await p.goto('https://kiwisart.com/crowns/',wait_until='load');await p.wait_for_timeout(1200)
    await p.evaluate("localStorage.setItem('kcrown1-seenhow','true');try{localStorage.setItem('kcrown1-lesson','done')}catch(e){}")
    await p.evaluate("window.__g.open(['easy','medium','hard','insane'][%d])"%lvi);await p.wait_for_timeout(1500);await dismiss(p)
    r={}
    # two crowns in the same row
    r['clash']=await p.evaluate("(()=>{const g=__g,N=g.S.D.N;g.tap(0);g.tap(0);g.tap(3);g.tap(3);return new Promise(z=>setTimeout(()=>z([document.getElementById('msg').textContent,g.X.bars?g.X.bars.children.length:0,g.X.nClash]),900));})()")
    await p.wait_for_timeout(300)
    if shot: await p.screenshot(path='/tmp/crowns_clash_%d.png'%vp[0])
    r['fit']=await p.evaluate("(()=>{const bs=[...document.querySelectorAll('#ctl button')].filter(b=>b.getClientRects().length).map(b=>{const q=b.getBoundingClientRect();return [b.id,Math.round(q.width),Math.round(q.height),q.right<=innerWidth+1&&q.bottom<=innerHeight+1&&q.left>=0]});return [bs,document.documentElement.scrollWidth-innerWidth]})()")
    await p.evaluate("(()=>{const g=__g;g.tap(0);g.tap(3);})()");await p.wait_for_timeout(500)
    # hint: crown locked
    r['hint']=await p.evaluate("(()=>{const g=__g;document.getElementById('bHint').click();const c=g.S.g.lk[0];const n0=g.S.g.m[c];g.tap(c);g.tap(c);document.getElementById('bUndo').click();return [g.S.g.lk.length,n0,g.S.g.m[c],g.S.D.sol[c],document.getElementById('msg').textContent,!!(g.X.cell[c].lk&&g.X.cell[c].lk.visible)]})()")
    await p.wait_for_timeout(900)
    if shot: await p.screenshot(path='/tmp/crowns_lock_%d.png'%vp[0])
    # saved and restored
    await p.evaluate("(()=>{[...document.querySelectorAll('button')].find(b=>/Home|‹|Back/.test(b.innerText)&&b.getClientRects().length)?.click()})()");await p.wait_for_timeout(400)
    await p.evaluate("window.__g.open(['easy','medium','hard','insane'][%d])"%lvi);await p.wait_for_timeout(1200)
    r['kept']=await p.evaluate("(()=>{const g=__g;return [(g.S.g.lk||[]).length,g.S.g.hints]})()")
    # reveal: first tap arms, second reveals
    r['arm']=await p.evaluate("(()=>{const b=document.getElementById('bReveal');b.click();return [b.textContent,__g.S.st]})()")
    await p.evaluate("document.getElementById('bReveal').click()");await p.wait_for_timeout(3200)
    r['rev']=await p.evaluate("(()=>{const g=__g,D=g.S.D;let ok=true;for(let c=0;c<D.N*D.N;c++)if((g.S.g.m[c]===2)!==(D.sol[c]===1))ok=false;const w=document.querySelector('#mWin.on');return [g.S.st,g.S.sv&&g.S.sv.rev,ok,w?w.innerText.replace(/\\s+/g,' ').slice(0,90):'NO CARD',JSON.parse(localStorage.getItem('kcrown1-'+Object.keys(localStorage).find(k=>/^kcrown1-\\d+-/.test(k)).split('-').slice(1).join('-'))).rev]})()")
    if shot: await p.screenshot(path='/tmp/crowns_rev_%d.png'%vp[0])
    r['posts']=len(out['posts']);r['errs']=out.get('errs');await c.close();return r
async def main():
    bad=0
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
        for vp,lvi in (((393,852),0),((320,568),1),((393,852),3)):
            r=await run(br,vp,lvi,lvi==0 or vp[0]==320)
            ok=('same row' in r['clash'][0] and r['clash'][1]>=1 and r['clash'][2]==2 and all(b[3] for b in r['fit'][0]) and r['fit'][1]<=0 and r['hint'][0]==1 and r['hint'][2]==2 and r['hint'][3]==1 and r['hint'][5] and r['kept']==[1,1]
                and r['arm'][0].startswith('Tap again') and r['arm'][1]=='play' and r['rev'][0]=='done' and r['rev'][1]==1 and r['rev'][2] and 'Revealed' in r['rev'][3] and r['posts']==0 and not r['errs'])
            bad+=0 if ok else 1;print('ok ' if ok else 'BAD',vp,lvi,json.dumps(r)[:900])
        await br.close()
    print('PROBLEMS',bad)
asyncio.run(main())
