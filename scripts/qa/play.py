import sys;sys.path.insert(0,'/tmp/sv');from lib import *
import importlib,drivers
DONE="(()=>{try{return __ev(\"typeof S!=='undefined'&&S&&(S.st==='done'||S.solved===true)\")}catch(e){return false}})()"
CARD="#mWin.on .sheet,.doneOverlay:not([hidden]) .doneCard"
async def play(p,g,ticks=160,gap=280):
    d=drivers.D[g];err=None
    for i in range(ticks):
        try: await p.evaluate("__ev(%s)"%json.dumps("try{"+d+"}catch(e){window.__de=String(e&&e.stack||e)}"))
        except Exception as e: err=str(e)[:160]
        await p.wait_for_timeout(gap)
        if await p.evaluate("!!document.querySelector('%s')"%CARD): return i+1,None
        f=getattr(drivers,'FIN',{}).get(g)
        if f:
            try:
                if await p.evaluate("!!__ev(%s)"%json.dumps(f)): return i+1,None
            except Exception: pass
    return None,(await p.evaluate("window.__de||''")) or err
async def go():
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
        lv=int(os.environ.get('LV','0'))
        for g in sys.argv[1:]:
            out={};c,p=await newpage(br,g,out)
            await p.goto('https://kiwisart.com/%s/'%g,wait_until='load');await p.wait_for_timeout(500);await openlevel(p,lv)
            if g in getattr(drivers,'O',{}): await p.evaluate(drivers.O[g]);await p.wait_for_timeout(900);await dismiss(p)
            n,e=await play(p,g,int(os.environ.get('TICKS','160')))
            st=await p.evaluate("(()=>{try{return __ev(\"JSON.stringify([S.st,S.lv&&S.lv.n||S.lv,Math.round(S.tot||S.secs||0),S.hints,S.bruises])\")}catch(e){return String(e).slice(0,80)}})()")
            print('%-10s %s steps=%s state=%s errs=%s %s'%(g,'WON ' if n else 'FAIL',n,st,out.get('errs',[])[:2],(e or '')[:400]),flush=True)
            if not n: await p.screenshot(path='/tmp/sv/fail_%s.png'%g)
            await c.close()
        await br.close()
if __name__=='__main__': asyncio.run(go())
