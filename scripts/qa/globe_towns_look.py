# Globe after towns were added: on a future date, at 393 and 320 wide, each level shows "City/Town n of 5", the place line fits on screen, and nothing errors.
import sys,asyncio,datetime;sys.path.insert(0,'/tmp/sv');from lib import *
async def main():
    bad=0
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
        for vp in [(393,852),(320,568)]:
            for dt in [datetime.datetime(2027,1,3,12),datetime.datetime(2027,8,9,12)]:
                out={};c,p=await newpage(br,'globe',out,vp);await p.clock.set_fixed_time(dt)
                await c.route('**/azdlmhgpjdasrcuoboia.supabase.co/**',lambda r:r.fulfill(status=200,content_type='application/json',body='[]'))
                for li in range(4):
                    await p.goto('https://kiwisart.com/globe/',wait_until='load');await p.wait_for_timeout(700)
                    await p.evaluate("(i)=>{const b=document.querySelectorAll('#levels .wl')[i];if(b)b.click()}",li);await p.wait_for_timeout(600);await dismiss(p);await p.wait_for_timeout(300)
                    r=await p.evaluate("""(()=>{const W=innerWidth,over=[];document.querySelectorAll('body *').forEach(e=>{if(!e.offsetParent||e.children.length)return;const t=(e.textContent||'').trim();if(!t)return;const b=e.getBoundingClientRect();if(b.width&&(b.right>W+1||b.left<-1||e.scrollWidth>e.clientWidth+2))over.push(t.slice(0,30));});
                      const txt=document.body.innerText;const m=txt.match(/(City|Town) \\d of 5/i);return {label:m?m[0]:null,msg:(document.getElementById('msg')||{}).textContent,over:over.slice(0,4)}})()""")
                    errs=[e for e in out.get('errs',[]) if e!='no anchor']
                    ok=r['label'] and not r['over'] and not errs;bad+=0 if ok else 1
                    print(vp[0],dt.date(),'level',li,'OK' if ok else 'PROBLEM',r,errs[:2])
                    if li==3 and dt.month==1: await p.screenshot(path='/tmp/globe_%d.png'%vp[0])
                await c.close()
        await br.close()
    print('PROBLEMS',bad)
asyncio.run(main())
