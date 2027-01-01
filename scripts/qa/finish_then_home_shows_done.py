import sys,time;sys.path.insert(0,'/tmp/sv');from lib import *
import drivers
_av=sys.argv;sys.argv=['x','0','1','393','852','t']
src=open('/tmp/au/au.py').read();ns={};exec(src[:src.index('ARGS=')],ns);OLD=ns['D']
e2=open('/tmp/e2e/e2e.py').read();i=e2.index('D.update({');j=e2.index('\n})',i)+3;ns2={'D':OLD};exec(e2[i:j],ns2);sys.argv=_av
TABLES=json.load(open('/tmp/sv/tables.json'));TABLES['tally']=['scores']
SLOW={'sticky':900,'crossing':900,'biathlon':700,'brick':800,'pinball':1100,'puck':1500,'stones':300,'bowls':300,'slide':300,'drift':400,'zilch':200}
LVI=int(os.environ.get('LV','0'));RES='/tmp/sv/home_L%d.json'%LVI
def drv(g):
    if os.environ.get('MISS') and g in drivers.MISS: return drivers.MISS[g]
    if g in drivers.D: return drivers.D[g]
    d=OLD.get(g)
    return "(()=>{const g=window.__g;%s})()"%d if d and d!='0' else None
INIT2=INIT.replace("try{localStorage.setItem('hd-name','Test Kiwi');}catch(e){};","")
async def one(br,g):
    out={'g':g,'posts':[],'errs':[]};t0=time.time()
    c=await br.new_context(viewport={'width':393,'height':852},has_touch=True,is_mobile=True,color_scheme='dark')
    await c.add_init_script(INIT2)
    async def rt(route):
        rq=route.request;u=rq.url;pu=urllib.parse.urlparse(u)
        if pu.netloc in('kiwisart.com','www.kiwisart.com'):
            pth=urllib.parse.unquote(pu.path).lstrip('/')
            if pth==g+'/':
                s=open(R+g+'/index.html',encoding='utf-8').read();k=s.find(anchor(g))
                if k>0:s=s[:k]+HOOK+s[k:]
                return await route.fulfill(status=200,content_type=CT['html'],body=s)
            fp=os.path.join(R,pth)
            if os.path.isdir(fp):fp=os.path.join(fp,'index.html')
            if not os.path.isfile(fp): return await route.fulfill(status=404,body='')
            return await route.fulfill(status=200,content_type=CT.get(fp.rsplit('.',1)[-1],'application/octet-stream'),body=open(fp,'rb').read())
        if 'supabase.co' in pu.netloc:
            path=pu.path.split('/rest/v1/')[-1]
            if rq.method=='POST':
                try: body=json.loads(rq.post_data or 'null')
                except Exception: body=rq.post_data
                out['posts'].append([path,body])
                if path=='rpc/name_new': return await route.fulfill(status=200,content_type='application/json',body='"Swift Kiwi 42"')
                if path.startswith('rpc/'): return await route.fulfill(status=200,content_type='application/json',body='null')
                return await route.fulfill(status=201,content_type='application/json',body=json.dumps([body] if isinstance(body,dict) else []))
            return await route.fulfill(status=200,content_type='application/json',headers={'content-range':'0-0/0'},body='[]')
        return await route.abort()
    await c.route('**/*',rt);p=await c.new_page();p.on('pageerror',lambda e:out['errs'].append(str(e)[:160]))
    try:
        await p.goto('https://kiwisart.com/%s/'%g,wait_until='load');await p.wait_for_timeout(500);await p.touchscreen.tap(6,300);await p.mouse.click(6,300);await p.wait_for_timeout(900);out['nlv']=await p.evaluate("[...document.querySelectorAll('[data-wlv], #levels .wl:not(#bDuelHome):not(#bPrac), #levels button:not(#bDuelHome)')].length");out['btn']=await p.evaluate("(()=>{const e=[...document.querySelectorAll('[data-wlv], #levels .wl:not(#bDuelHome):not(#bPrac), #levels button:not(#bDuelHome)')][%d];return e?e.innerText.replace(/\\s+/g,' ').slice(0,50):null})()"%LVI);await openlevel(p,LVI)
        if g in drivers.O: await p.evaluate(drivers.O[g].replace('.find(','.filter(').replace(').click()',')[%d].click()'%LVI));await p.wait_for_timeout(900);await dismiss(p)
        d=drv(g);fin=False;f=drivers.FIN.get(g)
        if not d: out['fail']='no solver'
        else:
            for i in range(int(SLOW.get(g,260)*(1+.5*LVI))):
                try: await asyncio.wait_for(p.evaluate("__ev(%s)"%json.dumps("try{"+d+"}catch(e){window.__de=String(e&&e.stack||e)}")),25)
                except asyncio.TimeoutError:
                    out['hung']=out.get('hung',0)+1
                    if out['hung']>=3: out['fail']='solver step took over 25 s three times';break
                    continue
                except Exception as e: out['everr']=str(e)[:120]
                if time.time()-t0>float(os.environ.get('GCAP','330')): out['fail']='ran out of time';break
                await p.wait_for_timeout(280)
                if await p.evaluate("!!document.querySelector('#mWin.on .sheet,.doneOverlay:not([hidden]) .doneCard')"): fin=True;break
                if os.environ.get('MISS') and g=='sticky':
                    try:
                        if await p.evaluate("!!__ev('S&&S.lost&&S.st===\\'rev\\'')"): fin=True;break
                    except Exception: pass
                if f:
                    try:
                        if await p.evaluate("!!__ev(%s)"%json.dumps(f)): fin=True;break
                    except Exception: pass
            out['finished']=fin;out['ticks']=i+1
            if not fin: out['de']=await p.evaluate("window.__de||''")
        if out.get('hung',0)>=3: raise Exception(out['fail'])
        await p.wait_for_timeout(3000)
        if out.get('finished'):
            try:
                await p.goto('https://kiwisart.com/%s/'%g,wait_until='load');await p.wait_for_timeout(3200)
                out['home']=await p.evaluate("(()=>{const lv=[...document.querySelectorAll('.kh2box .kh2lv')];const td=document.querySelector('.kh2today');return {home:document.body.classList.contains('welcoming'),n:lv.length,done:lv.filter(e=>e.classList.contains('kh2done')).length,subs:lv.map(e=>(e.firstElementChild||e).getAttribute('data-kh2')),raw:lv.map(e=>((e.querySelector('small')||{}).textContent||'').trim().slice(0,28)+(e.querySelector('.tick')?' [tick]':'')),today:td?td.textContent:''}})()")
            except Exception as e: out['home']={'err':str(e)[:80]}
        out['name']=await p.evaluate("localStorage.getItem('hd-name')");out['pid']=await p.evaluate("localStorage.getItem('hd-pid')")
        out['posted_ui']=await p.evaluate("(()=>{const m=document.querySelector('#mWin.on,.doneOverlay:not([hidden])');return m?m.innerText.replace(/\\s+/g,' ').slice(0,260):''})()")
    except Exception as e: out['fail']=str(e)[:200]
    out['secs']=round(time.time()-t0)
    try: await asyncio.wait_for(c.close(),15)
    except Exception: out['stuck']=1
    return out
async def go():
    part,nparts=int(sys.argv[1]),int(sys.argv[2]);only=sys.argv[3:] 
    gs=only or [g for k,g in enumerate(sorted(TABLES)) if k%nparts==part]
    T0=time.time();fn=RES.replace('.json','_%d.json'%part)
    done=json.load(open(fn)) if os.path.exists(fn) else {}
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
        for g in gs:
            if g in done and not only: continue
            if time.time()-T0>float(os.environ.get('BUDGET','480')): break
            o=await one(br,g);done[g]=o
            h=o.get('home') or {};print('HOME',g,'fin',o.get('finished'),'OK' if h.get('done',0)>=1 and h.get('home') else 'BAD',json.dumps(h)[:260],flush=True)
            if o.get('stuck'):
                try: await asyncio.wait_for(br.close(),10)
                except Exception: pass
                br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
            json.dump(done,open(fn,'w'))
            tb=TABLES[g][0];sc=[b for pth,b in o['posts'] if pth==tb]
            print('%-11s fin=%s %3ss name_new=%s score_posts=%d %s %s'%(g,o.get('finished'),o['secs'],any(pth=='rpc/name_new' for pth,_ in o['posts']),len(sc),json.dumps(sc[0])[:150] if sc else [pth for pth,_ in o['posts']][:4],o.get('fail','') or (o['errs'][:1] or '')),flush=True)
        await br.close()
    print('left',len([g for g in gs if g not in done]))
asyncio.run(go())
