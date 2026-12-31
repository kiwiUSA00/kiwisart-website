# LineUp Run challenges on the server: sending a run, playing a friend's run, an already-played link, and a bare ?challenge=CODE link.
import sys,asyncio,json,os,urllib.parse;sys.path.insert(0,'/tmp/sv');from lib import *
from playwright.async_api import async_playwright
async def page(br,url,mine=None,race=None):
    c=await br.new_context(viewport={'width':393,'height':852});posts=[];errs=[]
    await c.add_init_script("try{localStorage.setItem('hd-name','Troy');localStorage.setItem('hd-pid','aaaaaaaaaaaabbbbcccc0001');}catch(e){};window.__txt=[];Object.defineProperty(navigator,'share',{value:undefined,configurable:true});try{navigator.clipboard.writeText=t=>{window.__txt.push(t);return Promise.resolve()}}catch(e){}")
    async def rt(route):
        pu=urllib.parse.urlparse(route.request.url)
        if pu.netloc in('kiwisart.com','www.kiwisart.com'):
            pth=urllib.parse.unquote(pu.path).lstrip('/');fp=os.path.join(R,pth)
            if os.path.isdir(fp):fp=os.path.join(fp,'index.html')
            if not os.path.isfile(fp): return await route.fulfill(status=404,body='')
            return await route.fulfill(status=200,content_type=CT.get(fp.rsplit('.',1)[-1],'application/octet-stream'),body=open(fp,'rb').read())
        if 'supabase.co' in pu.netloc:
            t=pu.path.split('/')[-1]
            if route.request.method=='POST' and t in('game_races','game_runs'): posts.append((t,json.loads(route.request.post_data or '{}')));return await route.fulfill(status=201,body='')
            if t=='ch_mine': return await route.fulfill(status=200,content_type='application/json',body=json.dumps(mine or []))
            if t=='game_races' and race: return await route.fulfill(status=200,content_type='application/json',body=json.dumps([race]))
            if t=='game_runs' and race and 'vs=eq.' in pu.query: return await route.fulfill(status=200,content_type='application/json',body=json.dumps([{'putts':32000-240}]))
            return await route.fulfill(status=200,content_type='application/json',body='[]' if route.request.method=='GET' else 'null')
        return await route.abort()
    await c.route('**/*',rt);p=await c.new_page();p.on('pageerror',lambda e:errs.append(str(e)[:140]))
    await p.goto('https://kiwisart.com'+url,wait_until='load');await p.wait_for_timeout(1800);return c,p,posts,errs
async def endrun(p):
    await p.evaluate("(()=>{const b=document.getElementById('bEnd');b.click();b.click();})()");await p.wait_for_timeout(1500)
async def main():
    bad=0
    def chk(name,ok,info=''):
        nonlocal bad;bad+=0 if ok else 1;print('ok ' if ok else 'BAD',name,info)
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
        # 1 send a practice run
        c,p,posts,errs=await page(br,'/lineuprun/')
        await p.evaluate("[...document.querySelectorAll('button')].find(b=>/Practice/.test(b.innerText)&&b.getClientRects().length).click()");await p.wait_for_timeout(800);await endrun(p)
        await p.evaluate("document.getElementById('bSend').click()");await p.wait_for_timeout(1500)
        txt=await p.evaluate("window.__txt");race=[b for t,b in posts if t=='game_races'];runs=[b for t,b in posts if t=='game_runs']
        chk('send: one race and one result posted',len(race)==1 and len(runs)==1 and runs[0].get('vs')==race[0]['code'] and race[0]['game']=='lineuprun' and race[0]['level']==runs[0]['level'],str([(race[0]['level'],runs[0]['putts']) if race and runs else posts]))
        chk('send: link carries the code',bool(txt) and race and ('&c='+race[0]['code']) in txt[-1],(txt[-1][-70:] if txt else 'no text')+' '+str(errs))
        await p.evaluate("document.getElementById('bSend').click()");await p.wait_for_timeout(1200)
        chk('send again: nothing new is created',len([1 for t,b in posts if t=='game_races'])==1 and len([1 for t,b in posts if t=='game_runs'])==1)
        await c.close()
        # 2 friend plays the linked run
        c,p,posts,errs=await page(br,'/lineuprun/?run=4242&p=240&r=6&n=PluckyOwl80&c=ABCD2345')
        box=await p.evaluate("document.getElementById('chalBox').innerText");chk('friend: challenge box shown',('PluckyOwl80' in box) and ('6 rows' in box),box[:70].replace('\n',' '))
        await p.evaluate("document.getElementById('bChal').click()");await p.wait_for_timeout(800);await endrun(p);await p.wait_for_timeout(4500)
        runs=[b for t,b in posts if t=='game_runs'];chk('friend: result posted under the sender code',len(runs)==1 and runs[0].get('vs')=='ABCD2345' and runs[0]['level']=='c39u',str(runs[:1])[:160]+str(errs))
        await p.evaluate("document.getElementById('bSend').click()");await p.wait_for_timeout(1500)
        txt=await p.evaluate("window.__txt");chk('friend: send it back reuses the same code, no new race, one result in all',bool(txt) and '&c=ABCD2345' in txt[-1] and not [1 for t,b in posts if t=='game_races'] and len([1 for t,b in posts if t=='game_runs'])==1,str([b.get('vs') for t,b in posts]))
        await c.close()
        # 3 already played elsewhere
        c,p,posts,errs=await page(br,'/lineuprun/?run=4242&p=240&r=6&n=PluckyOwl80&c=ABCD2345',mine=[{'t':'game_runs','game':'lineuprun','day':25,'level':'c39u','code':'MYRUN123','vs':'ABCD2345','race':True,'host':False,'name':None}])
        box=await p.evaluate("document.getElementById('chalBox').innerText");chk('already played: no Play button',('already played' in box) and not await p.evaluate("!!document.getElementById('bChal')"),box[:80].replace('\n',' ')+str(errs));await c.close()
        # 4 bare ?challenge=CODE from Your challenges
        c,p,posts,errs=await page(br,'/lineuprun/?challenge=ABCD2345',race={'code':'ABCD2345','level':'c39u','name':'PluckyOwl80'})
        box=await p.evaluate("document.getElementById('chalBox').innerText");seed=await p.evaluate("document.getElementById('bChal')?(document.getElementById('bChal').click(),window.__lr.R.seed):0")
        chk('bare link: run rebuilt from the server',('PluckyOwl80' in box) and ('240 pts' in box) and seed==int('39u',36),box[:70].replace('\n',' ')+' seed '+str(seed)+str(errs));await c.close()
        # 5 old-style link without a code still works
        c,p,posts,errs=await page(br,'/lineuprun/?run=4242&p=240&r=6&n=Sam');box=await p.evaluate("document.getElementById('chalBox').innerText");chk('old link still works',('Sam' in box) and not errs,box[:50].replace('\n',' '));await c.close()
        await br.close()
    print('PROBLEMS',bad)
asyncio.run(main())
