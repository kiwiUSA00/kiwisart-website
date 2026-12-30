import os
import sys,time;sys.path.insert(0,'/tmp/sv');from lib import *
import drivers
_av=sys.argv;sys.argv=['x','0','1','393','852','t']
src=open('/tmp/au/au.py').read();ns={};exec(src[:src.index('ARGS=')],ns);OLD=ns['D']
e2=open('/tmp/e2e/e2e.py').read();i=e2.index('D.update({');j=e2.index('\n})',i)+3;ns2={'D':OLD};exec(e2[i:j],ns2);sys.argv=_av
TABLES=json.load(open('/tmp/sv/tables.json'));TABLES['tally']=['scores']
SLOW={'sticky':900,'crossing':900,'biathlon':700,'brick':800,'pinball':1100,'puck':1500,'stones':300,'bowls':300,'slide':300,'drift':400,'zilch':200}
LVI=0
def drv(g):
    if os.environ.get('MISS') and g in drivers.MISS: return drivers.MISS[g]
    if g in drivers.D: return drivers.D[g]
    d=OLD.get(g)
    return "(()=>{const g=window.__g;%s})()"%d if d and d!='0' else None
INIT2=INIT.replace("try{localStorage.setItem('hd-name','Test Kiwi');}catch(e){};","")
async def one(br,g):
    out={'g':g,'posts':[],'errs':[],'gets':[]};t0=time.time();DB=[]
    SCORE=set(TABLES)-set('herd tally balance sixes rain lineup'.split())
    CODE='racecod1' if g=='split' else 'RACEcod1'
    def others(tb):
        base=[('Sam',1,0,1),('Ana',2,0,1),('Bo',80000,31999,90),('Kit Longname The Third',80001,31999,90)]
        rows=[]
        for k,(n,secs,putts,balls) in enumerate(base):
            r={'code':'OTHER%03d'%k,'name':n,'secs':secs,'hints':0,'vs':CODE}
            if tb=='game_runs' and g in SCORE: r['putts']=putts
            if tb=='sticky_runs': r['balls']=balls;r['tl']=''
            rows.append(r)
        return rows[:int(os.environ.get('NOTH','4'))]
    c=await br.new_context(viewport={'width':int(os.environ.get('VW','393')),'height':int(os.environ.get('VH','852'))},has_touch=True,is_mobile=True,color_scheme='dark')
    await c.add_init_script(INIT2+"""
;(function(){try{window.Notification={permission:'default',requestPermission:async function(){window.Notification.permission=window.__deny?'denied':'granted';return window.Notification.permission;}};window.PushManager=window.PushManager||function(){};
Object.defineProperty(navigator,'serviceWorker',{configurable:true,value:{register:async function(u){window.__sw=u;return {pushManager:{getSubscription:async()=>null,subscribe:async(o)=>({toJSON:()=>({endpoint:'https://push.example/abc',keys:{p256dh:'P256',auth:'AUTH'}})})}}},ready:Promise.resolve()}});}catch(e){}})();""")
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
                if isinstance(body,dict) and path.split('?')[0] in('game_runs','split_runs','sticky_runs'): DB.append(dict(body))
                if 'vs-push' in path:
                    return await route.fulfill(status=200,content_type='application/json',body=json.dumps({'key':'BEl62iUYgUivxIkv69yViEuiBIa-Ib9-SkvMeAtA3LFgDzkrxZJjSgSnfckjBJuBkr3qBUYIHBQFLXYp5Nksh8U'} if isinstance(body,dict) and body.get('action')=='key' else {'sent':1}))
                if path=='rpc/push_save': return await route.fulfill(status=200,content_type='application/json',body='true')
                if path=='rpc/name_new': return await route.fulfill(status=200,content_type='application/json',body='"Swift Kiwi 42"')
                if path.startswith('rpc/'): return await route.fulfill(status=200,content_type='application/json',body='null')
                return await route.fulfill(status=201,content_type='application/json',body=json.dumps([body] if isinstance(body,dict) else []))
            q=urllib.parse.unquote(pu.query);tb=path.split('?')[0];out['gets'].append(tb+'?'+q[:90])
            if tb=='game_races' or (tb in('split_races','sticky_races')):
                return await route.fulfill(status=200,content_type='application/json',body=json.dumps([{'code':CODE,'day':int(os.environ.get('DAYV','24')),'level':os.environ.get('LVN','easy'),'name':'Sam','game':g}] if CODE in q else []))
            if tb in('game_runs','split_runs','sticky_runs'):
                if ('vs=eq.'+CODE in q) or ('vs.eq.'+CODE in q): rows=others(tb)+[r for r in DB if r.get('vs')==CODE]
                else: rows=[]
                return await route.fulfill(status=200,content_type='application/json',body=json.dumps(rows))
            return await route.fulfill(status=200,content_type='application/json',headers={'content-range':'0-0/0'},body='[]')
        return await route.abort()
    await c.route('**/*',rt);p=await c.new_page();p.on('pageerror',lambda e:out['errs'].append(str(e)[:160]))
    try:
        await p.goto('https://kiwisart.com/%s/?%s=%s'%(g,'duel' if g in('split','sticky') else 'challenge',CODE),wait_until='load');await p.wait_for_timeout(500);await p.touchscreen.tap(6,300);await p.mouse.click(6,300);await p.wait_for_timeout(900);await p.wait_for_timeout(1500)
        out['banner']=await p.evaluate("(()=>{const b=document.querySelector('#duBan,.duban,#duelBanner:not([hidden]),.skban,#skBan')||[...document.querySelectorAll('button')].filter(x=>/accept/i.test(x.innerText)).map(x=>x.parentNode)[0];return b?b.innerText.replace(/\\s+/g,' ').slice(0,120):''})()")
        out['accept']=await p.evaluate("(()=>{const b=[...document.querySelectorAll('button')].find(x=>/^(accept|race them|play it|go|accept the race|race)$/i.test(x.innerText.trim())&&x.getClientRects().length)||[...document.querySelectorAll('[data-d=go]')].find(x=>x.getClientRects().length);if(b){b.click();return b.innerText}return ''})()")
        await p.wait_for_timeout(1200);await dismiss(p);await p.wait_for_timeout(300)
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
        await p.wait_for_timeout(4500)
        G="(()=>{const b=document.querySelector('.kaGrp');if(!b)return null;const r=b.getBoundingClientRect(),x=document.querySelector('.kaX,#mWin.on .x,.doneCard .x');const xr=x&&x.getBoundingClientRect();const sh=document.querySelector('#mWin.on .sheet,.doneOverlay:not([hidden]) .doneCard');const sr=sh&&sh.getBoundingClientRect();return {txt:b.innerText.replace(/\\s+/g,' ').slice(0,230),top:Math.round(r.top),bottom:Math.round(r.bottom),right:Math.round(r.right),vh:innerHeight,vw:innerWidth,x:xr?[Math.round(xr.top),Math.round(xr.bottom)]:null,sheet:sr?[Math.round(sr.top),Math.round(sr.bottom),sh.scrollHeight>sh.clientHeight+2]:null,hidden:[...document.querySelectorAll('.kaGrpOn>.res,.kaGrpOn>.rep,#raceLine')].filter(e=>e.getClientRects().length).length,docW:document.documentElement.scrollWidth}})()"
        out['grp']=await p.evaluate(G)
        out['wide']=await p.evaluate("[...document.querySelectorAll('body *')].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().right>innerWidth+1).slice(0,8).map(e=>(e.id||e.className||e.tagName).toString().slice(0,30)+':'+Math.round(e.getBoundingClientRect().right))")
        out['docW']=await p.evaluate('document.documentElement.scrollWidth') # WIDE=
        if os.environ.get('SHOT'): await p.screenshot(path=os.environ['SHOT']%g)
        await p.evaluate("(()=>{const t=document.querySelector('.kaGrpB');if(t)t.click()})()");await p.wait_for_timeout(900)
        out['grpAll']=await p.evaluate(G)
        out['bell0']=await p.evaluate("(()=>{const b=document.querySelector('.kaBell');return b?b.innerText:null})()")
        await p.evaluate("(()=>{const t=document.querySelector('.kaBellB');if(t)t.click()})()");await p.wait_for_timeout(1500)
        out['bell1']=await p.evaluate("(()=>{const b=document.querySelector('.kaBell');return [b?b.innerText:null,localStorage.getItem('kg-push'),window.__sw||null]})()")
        out['name']=await p.evaluate("localStorage.getItem('hd-name')");out['pid']=await p.evaluate("localStorage.getItem('hd-pid')")
        out['posted_ui']=await p.evaluate("(()=>{const m=document.querySelector('#mWin.on,.doneOverlay:not([hidden])');return m?m.innerText.replace(/\\s+/g,' ').slice(0,260):''})()")
    except Exception as e: out['fail']=str(e)[:200]
    out['secs']=round(time.time()-t0)
    try: await asyncio.wait_for(c.close(),15)
    except Exception: out['stuck']=1
    return out

async def go():
    gs=sys.argv[1:]
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
        for g in gs:
            o=await one(br,g)
            print(g,'| banner:',o.get('banner'),'| accept:',o.get('accept'),'| fin',o.get('finished'),o.get('fail',''),'| runs posted',[ (b.get('vs'),b.get('level')) for pth,b in o['posts'] if isinstance(b,dict) and pth.split('?')[0].endswith('_runs')],'\n   GRP',json.dumps(o.get('grp'),ensure_ascii=False),'\n   ALL',json.dumps(o.get('grpAll'),ensure_ascii=False)[:700],'\n   BELL',o.get('bell0'),'->',o.get('bell1'),'| save:',[b for pth,b in o['posts'] if pth=='rpc/push_save'],'| ping:',[b for pth,b in o['posts'] if 'vs-push' in pth and isinstance(b,dict) and b.get('action')=='chal'],'errs',o['errs'][:2],'docW',o.get('docW'),'wide',o.get('wide'),flush=True)
            if not o.get('grp'): print('   gets',[x for x in o['gets'] if 'runs' in x or 'races' in x][-6:],'ui',o.get('posted_ui','')[:160])
        await br.close()
asyncio.run(go())
