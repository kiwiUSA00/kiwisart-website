# Open a challenge link on a device with no saved game, when the server says this player already played it: no Accept button.
import sys,asyncio,json,os,urllib.parse,datetime;sys.path.insert(0,'/tmp/sv');from lib import *
from playwright.async_api import async_playwright
DAY=(datetime.date.today()-datetime.date(2026,12,6)).days
async def run(br,g,played,day):
    c=await br.new_context(viewport={'width':393,'height':852});errs=[]
    await c.add_init_script("try{localStorage.setItem('hd-name','Troy');localStorage.setItem('hd-pid','dev-2');}catch(e){}")
    async def rt(route):
        pu=urllib.parse.urlparse(route.request.url)
        if pu.netloc in('kiwisart.com','www.kiwisart.com'):
            pth=urllib.parse.unquote(pu.path).lstrip('/');fp=os.path.join(R,pth)
            if os.path.isdir(fp):fp=os.path.join(fp,'index.html')
            if not os.path.isfile(fp): return await route.fulfill(status=404,body='')
            return await route.fulfill(status=200,content_type=CT.get(fp.rsplit('.',1)[-1],'application/octet-stream'),body=open(fp,'rb').read())
        if 'supabase.co' in pu.netloc:
            if pu.path.endswith('/rpc/ch_mine'): return await route.fulfill(status=200,content_type='application/json',body=json.dumps([{'t':'game_runs','game':g,'day':day,'level':'hard','code':'MYRUN123','vs':'hostcode','race':True,'host':False,'name':None}] if played else []))
            if pu.path.endswith('/game_races') and route.request.method=='GET': return await route.fulfill(status=200,content_type='application/json',body=json.dumps([{'code':'hostcode','day':day,'level':'hard','name':'PluckyOwl80','game':g}]))
            if pu.path.endswith('/game_runs') and route.request.method=='GET' and 'hostcode' in pu.query and 'vs=' in pu.query: return await route.fulfill(status=200,content_type='application/json',body=json.dumps([{'code':'MYRUN123','name':'Troy','secs':140,'putts':20,'hints':0,'vs':'hostcode'},{'code':'THEIRS01','name':'PluckyOwl80','secs':41,'putts':50,'hints':0,'vs':'hostcode'}]))
            return await route.fulfill(status=200,content_type='application/json',body='[]' if route.request.method=='GET' else 'null')
        return await route.abort()
    await c.route('**/*',rt);p=await c.new_page();p.on('pageerror',lambda e:errs.append(str(e)[:120]))
    await p.goto('https://kiwisart.com/%s/?challenge=hostcode'%g,wait_until='load');await p.wait_for_timeout(2500)
    if os.environ.get('DBG'): print('   DBG',await p.evaluate("(document.body.innerText.match(/[^\\n]*challeng[^\\n]*/gi)||[]).slice(0,4)"),errs)
    o=await p.evaluate("(()=>{const b=document.getElementById('duBan')||(document.getElementById('duelBanner')&&!document.getElementById('duelBanner').hidden?document.getElementById('duelBanner'):null)||[...document.querySelectorAll('.duban,[class*=ban]')].find(e=>/challeng/i.test(e.innerText));const r=document.getElementById('duRaces');const hot=r&&[...r.querySelectorAll('p')].some(x=>/ffd23f|255, 210, 63/.test(x.getAttribute('style')||''));return [b?b.innerText.replace(/\\s+/g,' '):(hot?'(no banner) already played: result line highlighted':''),!!(b&&[...b.querySelectorAll('button')].some(x=>/accept/i.test(x.innerText))),r?r.innerText.replace(/\\s+/g,' ').slice(0,110):'']})()")
    await c.close();return o,errs
async def main():
    bad=0
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
        for g in (sys.argv[1].split(',') if len(sys.argv)>1 else ('timeline','darts','herd','sixes')):
            for played,day in ((1,DAY),(0,DAY),(1,DAY-1)):
                o,errs=await run(br,g,played,day);ok=(('already played' in o[0] and not o[1]) if played else (o[1] if day==DAY else True)) and not errs;bad+=0 if ok else 1
                print('ok ' if ok else 'BAD',g,'played' if played else 'not played','today' if day==DAY else 'yesterday','|',o[0][:80],'| Accept',o[1],'|',o[2][:80],errs)
        await br.close()
    print('PROBLEMS',bad)
asyncio.run(main())
