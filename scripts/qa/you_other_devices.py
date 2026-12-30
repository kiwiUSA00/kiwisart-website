# The You page on a device with no saved games shows streaks and Played today from the player's other devices.
import sys,asyncio,json,os,urllib.parse,datetime;sys.path.insert(0,'/tmp/sv');from lib import *
from playwright.async_api import async_playwright
D=(datetime.date.today()-datetime.date(2026,12,6)).days
F=['tally','slideduel','balance','split','sixes']
CASES={'3-day streak, 7 today':([{'g':g,'day':d} for d in (D,D-1,D-2) for g in F]+[{'g':'herd','day':D},{'g':'darts','day':D},{'g':'toss','day':D-5}],['🔥 3','3','7']),
 'today not finished, streak holds from yesterday':([{'g':g,'day':d} for d in (D-1,D-2) for g in F]+[{'g':'tally','day':D}],['🔥 2','2','1']),
 'old best only':([{'g':g,'day':d} for d in (D-10,D-11,D-12,D-13) for g in F],['🔥 0','4','0']),
 'nothing':([],['🔥 0','0','0']),'server down':(None,['🔥 0','0','0'])}
async def run(br,vp,rows,path):
    c=await br.new_context(viewport={'width':vp[0],'height':vp[1]});errs=[]
    await c.add_init_script("try{localStorage.setItem('hd-name','Troy');localStorage.setItem('hd-pid','dev-desktop-1');}catch(e){}")
    async def rt(route):
        pu=urllib.parse.urlparse(route.request.url)
        if pu.netloc in('kiwisart.com','www.kiwisart.com'):
            pth=urllib.parse.unquote(pu.path).lstrip('/');fp=os.path.join(R,pth)
            if os.path.isdir(fp):fp=os.path.join(fp,'index.html')
            if not os.path.isfile(fp): return await route.fulfill(status=404,body='')
            return await route.fulfill(status=200,content_type=CT.get(fp.rsplit('.',1)[-1],'application/octet-stream'),body=open(fp,'rb').read())
        if 'supabase.co' in pu.netloc:
            if pu.path.endswith('/rpc/my_days'): return await route.fulfill(status=500 if rows is None else 200,content_type='application/json',body=json.dumps(rows or []))
            return await route.fulfill(status=200,content_type='application/json',body='[]' if route.request.method=='GET' else 'null')
        return await route.abort()
    await c.route('**/*',rt);p=await c.new_page();p.on('pageerror',lambda e:errs.append(str(e)[:150]))
    await p.goto('https://kiwisart.com'+path,wait_until='load');await p.wait_for_timeout(1500)
    await p.evaluate("window.kaOpenYou&&window.kaOpenYou()");await p.wait_for_timeout(1500)
    got=await p.evaluate("[...document.querySelectorAll('.kaYou .st b')].map(b=>b.textContent.trim())");await c.close();return got,errs
async def main():
    bad=0
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
        for name,(rows,want) in CASES.items():
            for vp,path in (((1440,900),'/games/'),((393,852),'/herd/')):
                got,errs=await run(br,vp,rows,path);ok=got==want and not errs;bad+=0 if ok else 1;print('ok ' if ok else 'BAD',name,vp,path,got,errs or '')
        await br.close()
    print('PROBLEMS',bad);sys.exit(1 if bad else 0)
asyncio.run(main())
