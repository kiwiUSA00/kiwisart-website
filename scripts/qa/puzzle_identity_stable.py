import sys,asyncio;sys.path.insert(0,'/tmp/sv');from lib import *
async def main():
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
        for g in sys.argv[1:]:
            try:
                out={};c,p=await newpage(br,g,out);await p.goto('https://kiwisart.com/%s/'%g,wait_until='load');await p.wait_for_timeout(1800)
                n=await p.evaluate("__ev('LV.length')");res=[]
                a=[await p.evaluate("__ev('pid0(LV[%d])')"%i) for i in range(n)]
                await openlevel(p,0);await p.wait_for_timeout(1300);await dismiss(p);await p.wait_for_timeout(600)
                b=[await p.evaluate("__ev('pid0(LV[%d])')"%i) for i in range(n)]
                print(g,'SAME' if a==b else 'CHANGES',a[0],b[0],flush=True);await c.close()
            except Exception as e: print(g,'ERR',str(e)[:80],flush=True)
        await br.close()
asyncio.run(main())
