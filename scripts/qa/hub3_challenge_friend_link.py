# A game opened from the hub's Challenge a friend sheet (#challenge-friend) opens its own challenge menu.
import sys,asyncio;sys.path.insert(0,'/tmp/sv');from lib import *
async def main():
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS);bad=0
        for g in sys.argv[1:]:
            out={};c,p=await newpage(br,g,out);await p.goto('https://kiwisart.com/%s/#challenge-friend'%g,wait_until='load');await p.wait_for_timeout(4500)
            r=await p.evaluate("[!!document.querySelector('#duMenu,.dumenu,.modal.on,[role=dialog]'),location.hash,(document.querySelector('#duMenu h2,.dusheet h2')||{}).textContent||'']")
            ok=r[0] and r[1]=='' and not out.get('errs');bad+=0 if ok else 1;print('ok ' if ok else 'BAD',g,r,out.get('errs') or '');await c.close()
        print('PROBLEMS',bad);await br.close()
asyncio.run(main())
