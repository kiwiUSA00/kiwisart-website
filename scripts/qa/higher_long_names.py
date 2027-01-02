# Higher or Lower on future dates at 320 wide: every round of every level is stepped through and the two answer cards must not overflow or clip their text.
import sys,asyncio,datetime;sys.path.insert(0,'/tmp/sv');from lib import *
async def main():
    bad=0;n=0
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
        for dt in [datetime.datetime(2027,1,3,12),datetime.datetime(2027,3,20,12),datetime.datetime(2027,9,9,12)]:
            out={};c,p=await newpage(br,'higher',out,(320,568));await p.clock.set_fixed_time(dt)
            await c.route('**/azdlmhgpjdasrcuoboia.supabase.co/**',lambda r:r.fulfill(status=200,content_type='application/json',body='[]'))
            for li in range(4):
                await p.goto('https://kiwisart.com/higher/',wait_until='load');await p.wait_for_timeout(600)
                await p.evaluate("(i)=>{const b=document.querySelectorAll('#levels .wl')[i];if(b)b.click()}",li);await p.wait_for_timeout(500);await dismiss(p);await p.wait_for_timeout(200)
                for r in range(16):
                    q=await p.evaluate("""(()=>{const a=document.getElementById('hlA'),b=document.getElementById('hlB');if(!a||!a.offsetParent)return null;const f=e=>{const r=e.getBoundingClientRect();return r.right>innerWidth+1||r.left<-1||r.bottom>innerHeight+1||e.scrollWidth>e.clientWidth+2||e.scrollHeight>e.clientHeight+2};return {a:a.textContent,b:b.textContent,bad:f(a)||f(b)}})()""")
                    if not q: break
                    n+=1
                    if q['bad']: bad+=1;print('OVERFLOW',dt.date(),li,q);await p.screenshot(path='/tmp/hl_bad.png')
                    if dt.month==1 and li==3 and r==0: await p.screenshot(path='/tmp/hl_320.png')
                    await p.evaluate("document.getElementById('hlA').click()");await p.wait_for_timeout(1500)
            errs=[e for e in out.get('errs',[]) if e!='no anchor'];bad+=len(errs);print(dt.date(),'errs',errs[:2]);await c.close()
        await br.close()
    print('rounds looked at',n,'PROBLEMS',bad)
asyncio.run(main())
