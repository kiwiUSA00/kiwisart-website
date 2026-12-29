import sys;sys.path.insert(0,'/tmp/sv');from lib import *
async def go():
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
        g=sys.argv[1];out={};c,p=await newpage(br,g,out)
        await p.goto('https://kiwisart.com/%s/'%g,wait_until='load');await p.wait_for_timeout(500);await openlevel(p,int(os.environ.get('LV','0')))
        for q in sys.argv[2:]:
            try: print(q,'=>',str(await p.evaluate("__ev(%s)"%json.dumps(q)))[:1500])
            except Exception as e: print(q,'ERR',str(e)[:300])
        print(out);await br.close()
asyncio.run(go())
