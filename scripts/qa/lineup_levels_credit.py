# LineUp Levels: cleared levels are sent once as level credits (and not again on the next visit).
import sys,asyncio,json;sys.path.insert(0,'/tmp/sv');from lib import *
async def main():
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
        out={};c,p=await newpage(br,'lineup/levels',out,(393,852));calls=[]
        async def h(r):
            if 'rpc/lineup_level' in r.request.url: calls.append(r.request.post_data)
            await r.fulfill(status=200,content_type='application/json',body='2' if 'level_credit' in r.request.url else '[]')
        await c.route('**/azdlmhgpjdasrcuoboia.supabase.co/**',h)
        await p.goto('https://kiwisart.com/lineup/levels/',wait_until='load');await p.wait_for_timeout(500)
        await p.evaluate("()=>{localStorage.setItem('hd-name','TestKiwi1');localStorage.setItem('kll1-p',JSON.stringify({v:2,top:3,stars:{1:3,2:2},best:{1:4,2:6}}));}")
        await p.reload(wait_until='load');await p.wait_for_timeout(3000)
        print('calls:',calls);print('sync:',await p.evaluate("localStorage.getItem('kll1-sync')"))
        n=len(calls);await p.reload(wait_until='load');await p.wait_for_timeout(2500);print('sent again on next visit (should be 0):',len(calls)-n,'| errs',[e for e in out.get('errs',[]) if e!='no anchor'][:3])
        await br.close()
asyncio.run(main())
