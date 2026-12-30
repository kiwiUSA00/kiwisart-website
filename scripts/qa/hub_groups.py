import sys,re,json;sys.path.insert(0,'/tmp/sv');from lib import *
from playwright.async_api import async_playwright
nj=open(R+'names.js',encoding='utf-8').read();m=re.search(r'var KA_PRE = (\{.*?\});',nj);PRE={v:k for k,v in json.loads(m.group(1)).items()}
D=24
def run(code,name,secs,vs=None,**kw): return dict(code=code,name=name,secs=secs,hints=0,vs=vs,**kw)
LS={'hd-name':'Troy',
 PRE['herd']+'-duel-%d-easy'%D:{'code':'RACEherd','race':True,'host':True,'name':'Troy'}, PRE['herd']+'-run-%d-easy'%D:'MYherd01', PRE['herd']+'-%d-easy'%D:{'st':'done'},
 PRE['darts']+'-duel-%d-easy'%(D-1):{'code':'RACEdart','race':True,'name':'Sam'}, PRE['darts']+'-run-%d-easy'%(D-1):'MYdart01', PRE['darts']+'-%d-easy'%(D-1):{'st':'done'},
 PRE['sixes']+'-duel-%d-hard'%(D-2):{'code':'HOSTsix1','name':'Ana','secs':200,'hints':0}, PRE['sixes']+'-run-%d-hard'%(D-2):'MYsix001', PRE['sixes']+'-%d-hard'%(D-2):{'st':'done'},
 'du-tally-run-%d-easy'%D:'MYtally1',
 PRE['herd']+'-run-%d-medium'%D:'MYherd02',
 PRE['rain']+'-duel-%d-easy'%D:{'code':'HOSTrain','name':'Bo','secs':50,'hints':0}, PRE['rain']+'-run-%d-easy'%D:'MYrain01', PRE['rain']+'-%d-easy'%D:{'st':'done'},
 'ks1-%d-easy'%D:{'race':{'code':'RACEspl1','name':'Kit'},'vs':'RACEspl1','run':{'code':'MYsplit1'},'done':{'time':40}},
 'kstk3-%d-easy'%D:{'race':{'code':'RACEstk1','name':'Kit'},'runCode':'MYstick1','st':'done'},
}
ROWS={'game_runs':[run('MYherd01','Troy',300,'RACEherd'),run('h1','Sam',100,'RACEherd'),run('h2','Ana',200,'RACEherd'),run('h3','Bo',400,'RACEherd'),run('h4','Kit Longname The Third',500,'RACEherd'),
   run('MYdart01','Troy',60,'RACEdart',putts=10),run('d1','Sam',50,'RACEdart',putts=40),run('d2','Ana',50,'RACEdart',putts=30),run('d3','Bo',50,'RACEdart',putts=20),
   run('HOSTsix1','Ana',200),run('MYsix001','Troy',150,'HOSTsix1'),run('s1','Bo',100,'HOSTsix1'),run('s2','Kit',300,'HOSTsix1'),run('s3','Lee',400,'HOSTsix1'),
   run('MYtally1','Troy',90),run('t1','Sam',80,'MYtally1'),run('t2','Ana',120,'MYtally1'),
   run('MYherd02','Troy',90),
   run('HOSTrain','Bo',50),run('MYrain01','Troy',70,'HOSTrain')],
 'split_runs':[run('MYsplit1','Troy',40,'RACEspl1'),run('p1','Kit',30,'RACEspl1'),run('p2','Sam',50,'RACEspl1')],
 'sticky_runs':[dict(code='MYstick1',name='Troy',balls=12,secs=60,vs='RACEstk1'),dict(code='k1',name='Kit',balls=9,secs=60,vs='RACEstk1'),dict(code='k2',name='Sam',balls=20,secs=60,vs='RACEstk1')]}
async def go(vp):
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
        c=await br.new_context(viewport={'width':vp[0],'height':vp[1]},has_touch=True,is_mobile=True)
        await c.add_init_script("try{const L=%s;for(const k in L)localStorage.setItem(k,typeof L[k]==='string'&&k!=='hd-name'?JSON.stringify(L[k]):JSON.stringify(L[k]));}catch(e){}"%json.dumps(LS))
        q=[]
        async def rt(route):
            u=route.request.url;pu=urllib.parse.urlparse(u)
            if pu.netloc in('kiwisart.com','www.kiwisart.com'):
                fp=os.path.join(R,urllib.parse.unquote(pu.path).lstrip('/'))
                if os.path.isdir(fp):fp=os.path.join(fp,'index.html')
                if not os.path.isfile(fp): return await route.fulfill(status=404,body='')
                return await route.fulfill(status=200,content_type=CT.get(fp.rsplit('.',1)[-1],'application/octet-stream'),body=open(fp,'rb').read())
            if 'supabase.co' in pu.netloc:
                tb=pu.path.split('/rest/v1/')[-1];qs=urllib.parse.unquote(pu.query);q.append(tb+'?'+qs[:160])
                if tb in ROWS and route.request.method=='GET':
                    codes=set(re.findall(r'[A-Za-z0-9]{8}',qs));rows=[r for r in ROWS[tb] if r.get('vs') in codes or r['code'] in codes] if 'or=(' in qs else [r for r in ROWS[tb] if r.get('vs') in codes]
                    return await route.fulfill(status=200,content_type='application/json',body=json.dumps(rows))
                return await route.fulfill(status=200,content_type='application/json',body='[]')
            return await route.abort()
        await c.route('**/*',rt);p=await c.new_page();errs=[];p.on('pageerror',lambda e:errs.append(str(e)[:300]))
        await p.goto('https://kiwisart.com/games/',wait_until='load');await p.wait_for_timeout(1500)
        await p.evaluate("location.hash='#challenges'");await p.wait_for_timeout(1800)
        rows=await p.evaluate("[...document.querySelectorAll('#chalList .chwrap')].map(w=>{const a=w.querySelector('.chrow');return a.className.replace('chrow','').trim()+' | '+a.querySelector('.chtx').innerText.replace(/\\n/g,' / ')+' | '+((w.querySelector('.chgb')||{}).innerText||'')})")
        for r in rows: print('  ',r)
        print('total for the You sheet:',await p.evaluate("window.kaChal.total"),'| requests:',[x[:120] for x in q if 'runs' in x])
        await p.evaluate("document.querySelectorAll('#chalList .chgb')[0].click()");await p.wait_for_timeout(400)
        print('expanded:',await p.evaluate("(()=>{const l=document.querySelector('#chalList .chgl');return l?l.innerText.replace(/\\n/g,' '):null})()"),'| sideways overflow',await p.evaluate("document.documentElement.scrollWidth>innerWidth||[...document.querySelectorAll('#kaChal *')].some(e=>e.getBoundingClientRect().right>innerWidth+1)"))
        await p.screenshot(path='/tmp/grp/hub_%d.png'%vp[0])
        await p.evaluate("document.querySelector('#chalList .chgb').click()");await p.wait_for_timeout(300)
        print('bell on the challenges screen:',await p.evaluate("(()=>{const b=document.querySelector('#kaChal .kaBell');return b?b.innerText:null})()"))
        print('collapsed again:',await p.evaluate("!document.querySelector('#chalList .chgl')"),'| ✕ closes:',await p.evaluate("(()=>{document.querySelector('#kaChal .x').click();return !document.getElementById('kaChal')})()"),'| errors',errs)
        await br.close()
asyncio.run(go((393,852)));asyncio.run(go((320,568)))
