# Arrive on someone's (earlier-day) challenge link, then make a challenge: the new race must carry re=<their code>.
import sys,asyncio,json,os,urllib.parse,datetime;sys.path.insert(0,'/tmp/sv');from lib import *
from playwright.async_api import async_playwright
DAY=(datetime.date.today()-datetime.date(2026,12,6)).days
async def run(br,g,param):
    c=await br.new_context(viewport={'width':393,'height':852});posts=[];errs=[]
    await c.add_init_script("try{localStorage.setItem('hd-name','Friend');localStorage.setItem('hd-pid','dev-friend-1');}catch(e){}")
    async def rt(route):
        pu=urllib.parse.urlparse(route.request.url)
        if pu.netloc in('kiwisart.com','www.kiwisart.com'):
            pth=urllib.parse.unquote(pu.path).lstrip('/');fp=os.path.join(R,pth)
            if os.path.isdir(fp):fp=os.path.join(fp,'index.html')
            if not os.path.isfile(fp): return await route.fulfill(status=404,body='')
            body=open(fp,'rb').read()
            if pth.rstrip('/')==g or pth==g+'/index.html':
                t=body.decode('utf-8');k=t.find(anchor(g))
                if k>0: body=(t[:k]+HOOK+t[k:]).encode('utf-8')
            return await route.fulfill(status=200,content_type=CT.get(fp.rsplit('.',1)[-1],'application/octet-stream'),body=body)
        if 'supabase.co' in pu.netloc:
            if route.request.method=='POST' and pu.path.endswith('/game_races'): posts.append(json.loads(route.request.post_data or '{}'));return await route.fulfill(status=201,body='')
            if pu.path.endswith('/game_races'): return await route.fulfill(status=200,content_type='application/json',body=json.dumps([{'code':'HOSTCODE','day':DAY-1,'level':'easy','name':'Troy','game':g}]))
            return await route.fulfill(status=200,content_type='application/json',body='[]' if route.request.method=='GET' else 'null')
        return await route.abort()
    await c.route('**/*',rt);p=await c.new_page();p.on('pageerror',lambda e:errs.append(str(e)[:120]))
    await p.goto('https://kiwisart.com/%s/?%s=HOSTCODE'%(g,param),wait_until='load');await p.wait_for_timeout(1800)
    banner=await p.evaluate("document.body.innerText.includes('earlier day')")
    try: await p.evaluate("__ev(%s)"%json.dumps("(async()=>{try{if(typeof duRaceSend==='function'){await duRaceSend(LV[0]);}else{await scSend('easy');}}catch(e){window.__e=String(e)}})()"))
    except Exception as e: errs.append(str(e)[:100])
    await p.wait_for_timeout(1500)
    await c.close();return banner,posts,errs
async def main():
    bad=0
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
        for g,param in (('herd','challenge'),('sixes','challenge'),('lineup','challenge'),('posts','challenge'),('timeline','challenge'),('darts','challenge'),('herd','duel')):
            banner,posts,errs=await run(br,g,param);ok=bool(posts) and posts[0].get('re')=='HOSTCODE' and not errs;bad+=0 if ok else 1
            print('ok ' if ok else 'BAD',g,'earlier-day banner',banner,'race posts',[(x.get('code','')[:4],x.get('re')) for x in posts],errs)
        await br.close()
    print('PROBLEMS',bad)
asyncio.run(main())
