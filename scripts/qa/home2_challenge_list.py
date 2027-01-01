# Game home: today's challenges list gets a label and one action per line (Rematch when both have played, Remind when the other side hasn't),
# and below the fold there is a You might like row (and the daily set line for games in a set). Server is mocked.
import sys,asyncio,json,os,urllib.parse,datetime;sys.path.insert(0,'/tmp/sv');from lib import *
from playwright.async_api import async_playwright
DAY=(datetime.date.today()-datetime.date(2026,12,6)).days
SEED={'herd':'khd1-'}
async def run(br,g,both,w=393):
    c=await br.new_context(viewport={'width':w,'height':852});errs=[]
    await c.add_init_script("try{localStorage.setItem('hd-name','Troy');localStorage.setItem('hd-pid','dev-2');}catch(e){};window.__shared=[];"+("try{localStorage.setItem('%sduel-%d-hard',JSON.stringify({code:'hostcode',name:'PluckyOwl80',race:1,secs:null}));localStorage.setItem('%srun-%d-hard',JSON.stringify('MYRUN123'));}catch(e){};"%(SEED[g],DAY,SEED[g],DAY) if g in SEED else '')+"try{Object.defineProperty(navigator,'share',{value:function(d){window.__shared.push(d&&(d.text||d.url)||'');return Promise.resolve();},configurable:true});}catch(e){}")
    async def rt(route):
        pu=urllib.parse.urlparse(route.request.url)
        if pu.netloc in('kiwisart.com','www.kiwisart.com'):
            pth=urllib.parse.unquote(pu.path).lstrip('/');fp=os.path.join(R,pth)
            if os.path.isdir(fp):fp=os.path.join(fp,'index.html')
            if not os.path.isfile(fp): return await route.fulfill(status=404,body='')
            return await route.fulfill(status=200,content_type=CT.get(fp.rsplit('.',1)[-1],'application/octet-stream'),body=open(fp,'rb').read())
        if 'supabase.co' in pu.netloc:
            if pu.path.endswith('/rpc/ch_mine'): return await route.fulfill(status=200,content_type='application/json',body=json.dumps([{'t':'game_runs','game':g,'day':DAY,'level':'hard','code':'MYRUN123','vs':'hostcode','race':True,'host':False,'name':None}]))
            if pu.path.endswith('/game_races') and route.request.method=='GET': return await route.fulfill(status=200,content_type='application/json',body=json.dumps([{'code':'hostcode','day':DAY,'level':'hard','name':'PluckyOwl80','game':g}]))
            if pu.path.endswith('/game_runs') and route.request.method=='GET' and 'hostcode' in pu.query and 'vs=' in pu.query:
                rows=[{'code':'MYRUN123','name':'Troy','secs':140,'putts':20,'hints':0,'vs':'hostcode'}]+([{'code':'THEIRS01','name':'PluckyOwl80','secs':160,'putts':30,'hints':0,'vs':'hostcode'}] if both else [])
                return await route.fulfill(status=200,content_type='application/json',body=json.dumps(rows))
            return await route.fulfill(status=200,content_type='application/json',body='[]' if route.request.method=='GET' else 'null')
        return await route.abort()
    await c.route('**/*',rt);p=await c.new_page();p.on('pageerror',lambda e:errs.append(str(e)[:120]))
    await p.goto('https://kiwisart.com/%s/'%g+('' if g in SEED else '?challenge=hostcode'),wait_until='load');await p.wait_for_timeout(4500)
    o=await p.evaluate("""(()=>{const d=document.getElementById('duRaces'),l=document.querySelector('.kh2lab3'),a=d&&d.querySelector('.kh2act'),bl=document.getElementById('kh2below');const r=a&&a.getBoundingClientRect(),pr=a&&a.parentNode.getBoundingClientRect();
      return {label:l?l.textContent:'',line:d?d.innerText.replace(/\\n/g,' | '):'',act:a?a.textContent:'',fits:a?(r.right<=innerWidth&&r.height>=44&&r.top>=pr.top-1&&r.bottom<=pr.bottom+1):false,cards:bl?bl.querySelectorAll('.kh2card').length:0,allg:bl?(bl.querySelector('.kh2allg')||{}).textContent:'',d5:bl&&bl.querySelector('.kh2d5')?bl.querySelector('.kh2d5').innerText.replace(/\\n/g,' '):'',wide:document.documentElement.scrollWidth-innerWidth,belowVis:bl?getComputedStyle(bl).display:''}})()""")
    if os.environ.get('DBG'): print(await p.evaluate("(()=>{const b=document.getElementById('bDuelHome');const cs=getComputedStyle(b);return [b.parentNode.className,cs.minHeight,cs.display,getComputedStyle(b,'::after').content,b.getBoundingClientRect().height,b.outerHTML.slice(0,160)]})()"))
    await p.screenshot(path='/tmp/h2/cl_%s_%d_%d.png'%(g,both,w),full_page=True)
    menu=shared=None
    if o['act']:
        await p.evaluate("document.querySelector('#duRaces .kh2act').click()");await p.wait_for_timeout(900)
        menu=await p.evaluate("!!document.getElementById('duMenu')");shared=await p.evaluate("window.__shared")
    # below-the-fold block must not show during play
    await p.evaluate("(()=>{const m=document.getElementById('duMenu');if(m)m.remove();const e=document.querySelector('.kh2box .kh2lv:not(.kh2done)');if(e)e.click();})()");await p.wait_for_timeout(900)
    hid=await p.evaluate("(()=>{const b=document.getElementById('kh2below');return !b||getComputedStyle(b).display==='none'||document.body.classList.contains('welcoming')})()")
    await c.close();return o,menu,shared,hid,errs
async def main():
    bad=0
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
        for g in sys.argv[1:]:
            for both,w in ((1,393),(0,393),(1,320)):
                o,menu,shared,hid,errs=await run(br,g,both,w);want='Rematch' if both else 'Remind'
                ok=o['label'] and o['act']==want and o['fits'] and o['cards']==3 and o['wide']<=0 and hid and not errs and (menu if both else (menu is not None and (shared or menu)))
                bad+=0 if ok else 1
                print('ok ' if ok else 'BAD',g,w,want,'|',json.dumps(o)[:420],'| menu',menu,'shared',(shared or [])[:1],'hidden in play',hid,errs)
        await br.close()
    print('PROBLEMS',bad)
asyncio.run(main())
