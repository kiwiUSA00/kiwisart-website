# The account button must be on the hub by DOMContentLoaded, and a tap must open the You sheet even if tapped at once.
import sys,asyncio,json,os,urllib.parse;sys.path.insert(0,'/tmp/sv');from lib import *
from playwright.async_api import async_playwright
async def run(br,vp,slow):
    c=await br.new_context(viewport={'width':vp[0],'height':vp[1]});errs=[]
    await c.add_init_script("try{localStorage.setItem('hd-name','Troy');localStorage.setItem('hd-pid','dev-1');}catch(e){};document.addEventListener('DOMContentLoaded',()=>setTimeout(()=>{window.__at=!!document.getElementById('kaAcct');window.__n=document.querySelectorAll('#kaAcct').length},0))")
    async def rt(route):
        pu=urllib.parse.urlparse(route.request.url)
        if pu.netloc in('kiwisart.com','www.kiwisart.com'):
            pth=urllib.parse.unquote(pu.path).lstrip('/');fp=os.path.join(R,pth)
            if os.path.isdir(fp):fp=os.path.join(fp,'index.html')
            if not os.path.isfile(fp): return await route.fulfill(status=404,body='')
            if slow and (pth.endswith('more.js') or pth.endswith('catalog.js')): await asyncio.sleep(1.5)
            return await route.fulfill(status=200,content_type=CT.get(fp.rsplit('.',1)[-1],'application/octet-stream'),body=open(fp,'rb').read())
        if 'supabase.co' in pu.netloc: return await route.fulfill(status=200,content_type='application/json',body='[]' if route.request.method=='GET' else 'null')
        return await route.abort()
    await c.route('**/*',rt);p=await c.new_page();p.on('pageerror',lambda e:errs.append(str(e)[:150]))
    await p.goto('https://kiwisart.com/games/',wait_until='domcontentloaded');await p.wait_for_timeout(150)
    early=await p.evaluate("[window.__at,window.__n,(document.getElementById('kaAcct')||{}).textContent]")
    await p.click('#kaAcct');await p.wait_for_timeout(4500 if slow else 1500)
    sheet=await p.evaluate("!!document.querySelector('.kaYou')");n=await p.evaluate("document.querySelectorAll('#kaAcct').length")
    box=await p.evaluate("(()=>{const r=document.getElementById('kaAcct').getBoundingClientRect();return [Math.round(r.width),Math.round(r.height),r.right<=innerWidth]})()")
    await c.close();return early,sheet,n,box,errs
async def main():
    bad=0
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
        for vp in ((393,852),(1440,900),(320,568)):
            for slow in (0,1):
                early,sheet,n,box,errs=await run(br,vp,slow);ok=early[0] and early[2]=='T' and sheet and n==1 and box[2] and not errs;bad+=0 if ok else 1
                print('ok ' if ok else 'BAD',vp,'slow scripts' if slow else 'normal','| there at DOM ready',early,'| sheet opened',sheet,'| buttons',n,box,errs)
        await br.close()
    print('PROBLEMS',bad)
asyncio.run(main())
