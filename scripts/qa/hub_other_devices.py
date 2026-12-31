# The challenges screen on a device with no saved games must list what the same player did on other devices.
import sys,asyncio,json,os,urllib.parse;sys.path.insert(0,'/tmp/sv');from lib import *
from playwright.async_api import async_playwright
import datetime
DAY=(datetime.date.today()-datetime.date(2026,12,6)).days
MINE=[{'t':'game_runs','game':'herd','day':DAY,'level':'hard','code':'MYRUN001','vs':'HOSTRUN1','race':False,'host':False},
 {'t':'game_runs','game':'darts','day':DAY,'level':'easy','code':None,'vs':'RACE0001','race':True,'host':True},
 {'t':'game_runs','game':'darts','day':DAY,'level':'easy','code':'MYRUN002','vs':'RACE0001','race':True,'host':False},
 {'t':'game_runs','game':'sixes','day':DAY-1,'level':'medium','code':'MYRUN003','vs':None,'race':False,'host':False},
 {'t':'game_runs','game':'crossing','day':DAY,'level':'easy','code':'MYRUN004','vs':None,'race':False,'host':False},
 {'t':'game_runs','game':'timeline','day':DAY,'level':'hard','code':None,'vs':'BACK0001','race':True,'host':False,'name':'PluckyOwl80'},
 {'t':'game_runs','game':'lineuprun','day':DAY,'level':'c39u','code':'MYRUN009','vs':'LRRACE01','race':True,'host':False},
 {'t':'split_runs','game':'split','day':DAY,'level':'easy','code':'MYRUN005','vs':'SPLRACE1','race':True,'host':False}]
RUNS={'game_runs':[{'code':'MYRUN009','name':'Troy','secs':200,'hints':0,'putts':32000-310,'vs':'LRRACE01'},{'code':'LR2','name':'PluckyOwl80','secs':180,'hints':0,'putts':32000-240,'vs':'LRRACE01'},{'code':'HOSTRUN1','name':'Jen','secs':80,'hints':0,'putts':None,'vs':None},{'code':'MYRUN001','name':'Troy','secs':60,'hints':0,'putts':None,'vs':'HOSTRUN1'},
  {'code':'MYRUN002','name':'Troy','secs':90,'hints':0,'putts':30,'vs':'RACE0001'},{'code':'R2','name':'PBT','secs':70,'hints':0,'putts':24,'vs':'RACE0001'},{'code':'R3','name':'Jen','secs':95,'hints':0,'putts':41,'vs':'RACE0001'},
  {'code':'MYRUN003','name':'Troy','secs':50,'hints':0,'putts':None,'vs':None},{'code':'F1','name':'Jen','secs':40,'hints':0,'putts':None,'vs':'MYRUN003'},
  {'code':'MYRUN004','name':'Troy','secs':50,'hints':0,'putts':None,'vs':None}],
 'split_runs':[{'code':'MYRUN005','name':'Troy','secs':30,'hints':0,'vs':'SPLRACE1'},{'code':'S2','name':'PBT','secs':45,'hints':0,'vs':'SPLRACE1'}],'sticky_runs':[]}
async def run(br,vp,mine,pid=True):
    c=await br.new_context(viewport={'width':vp[0],'height':vp[1]});errs=[]
    await c.add_init_script("try{localStorage.setItem('hd-name','Troy');%s}catch(e){}"%("localStorage.setItem('hd-pid','dev-desktop-1');" if pid else ''))
    async def rt(route):
        pu=urllib.parse.urlparse(route.request.url)
        if pu.netloc in('kiwisart.com','www.kiwisart.com'):
            pth=urllib.parse.unquote(pu.path).lstrip('/');fp=os.path.join(R,pth)
            if os.path.isdir(fp):fp=os.path.join(fp,'index.html')
            if not os.path.isfile(fp): return await route.fulfill(status=404,body='')
            return await route.fulfill(status=200,content_type=CT.get(fp.rsplit('.',1)[-1],'application/octet-stream'),body=open(fp,'rb').read())
        if 'supabase.co' in pu.netloc:
            if pu.path.endswith('/rpc/ch_mine'): return await route.fulfill(status=200 if mine is not None else 500,content_type='application/json',body=json.dumps(mine or []))
            for t in RUNS:
                if pu.path.endswith('/'+t): return await route.fulfill(status=200,content_type='application/json',body=json.dumps(RUNS[t]))
            return await route.fulfill(status=200,content_type='application/json',body='[]' if route.request.method=='GET' else 'null')
        return await route.abort()
    await c.route('**/*',rt);p=await c.new_page();p.on('pageerror',lambda e:errs.append(str(e)[:150]))
    await p.goto('https://kiwisart.com/games/#challenges',wait_until='load');await p.wait_for_timeout(2500)
    await p.evaluate("document.querySelectorAll('#kaChal .chgb').forEach(b=>b.click())");await p.wait_for_timeout(300)
    grp=await p.evaluate("[...document.querySelectorAll('#kaChal .chgl')].map(r=>r.innerText.replace(/\s+/g,' ').trim())");print('   standings',grp)
    rows=await p.evaluate("[...document.querySelectorAll('#kaChal .chrow')].map(r=>r.innerText.replace(/\\s+/g,' ').trim().slice(0,200))")
    cb=await p.evaluate("[...document.querySelectorAll('#kaChal .chcb')].map(a=>{const r=a.getBoundingClientRect();return [a.getAttribute('href'),Math.round(r.width),Math.round(r.height),r.right<=innerWidth]})");print('   challenge back links',cb[:3])
    if os.environ.get('SHOT'): await p.screenshot(path='/tmp/chal_%d.png'%vp[0])
    wide=await p.evaluate("document.documentElement.scrollWidth-innerWidth");await c.close();return rows,errs,wide
async def main():
    bad=0
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
        for vp in ((1440,900),(393,852)):
            rows,errs,wide=await run(br,vp,MINE);print(vp);[print('  ',r) for r in rows];print('   errs',errs,'wide',wide)
            txt=' | '.join(rows)
            for want in ('LineUp Run','310 pts','Your turn','You won','Jen','2nd of 3','PBT','Sixes','Split'):
                if want.lower() not in txt.lower(): print('  MISSING',want);bad+=1
            if 'Crossing' in txt: print('  a sent link nobody answered should not show');bad+=1
            if errs or wide>0: bad+=1
        for label,mine,pid in (('rpc fails',None,True),('no player id',MINE,False),('nothing',[],True)):
            rows,errs,_=await run(br,(1440,900),mine,pid);print(label,len(rows),errs)
            if rows or errs: bad+=1
        await br.close()
    print('PROBLEMS',bad);sys.exit(1 if bad else 0)
asyncio.run(main())
