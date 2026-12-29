import sys;sys.path.insert(0,'/tmp/sv');from lib import *
import drivers
async def go():
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
        g=sys.argv[1];q=sys.argv[2];out={};c,p=await newpage(br,g,out)
        await p.goto('https://kiwisart.com/%s/'%g,wait_until='load');await p.wait_for_timeout(500);await openlevel(p,0)
        if os.environ.get('PRE'): await p.evaluate('__ev(%s)'%json.dumps(os.environ['PRE']))
        for i in range(int(sys.argv[3])):
            await p.evaluate("__ev(%s)"%json.dumps("try{"+drivers.D[g]+"}catch(e){window.__de=String(e)}"))
            await p.wait_for_timeout(int(os.environ.get("GAP","3000")))
            print(await p.evaluate("__ev(%s)"%json.dumps(q)),await p.evaluate("window.__de||''"),flush=True)
        await p.screenshot(path='/tmp/sv/dbg_%s.png'%g);print(out);await br.close()
asyncio.run(go())
