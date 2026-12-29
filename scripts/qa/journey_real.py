import sys,json,re,asyncio,os,urllib.parse
from playwright.async_api import async_playwright
src=open('/tmp/au/au.py').read()
exec(src[:src.index('ARGS=')])   # R, P, SHELL, OLDFIN, SPECIAL, FAKEEND, D

D.update({
 'chain':"if(!window.__cd){window.__cd=1;try{const b=g.CH.bestChain(g.S.D);(b.words||b||[]).slice(0,2).forEach(w=>{g.type(w);g.enter()})}catch(e){window.__ce=String(e)}}document.getElementById('bFin').click()", 'hive':"if(!g.S.g.found||!g.S.g.found.length){try{const w=(g.S.D.words||g.S.D.all||[])[0];if(w){for(const ch of w){g.press(g.S.D.L.indexOf(ch))}g.enter()}}catch(e){}}document.getElementById('bFin').click()",
 'jam':"const m=g.JM.solve(g.S.D,g.S.g);const a=m&&(m.moves||m)[0];if(a)g.mv(a.i!=null?a.i:a[0],a.to!=null?a.to:a[1])",
 'knight':"if(!g.busy){const p=g.KN.solve(g.S.D,g.S.g.pos,g.S.g.mask);const q=p&&(p.path||p)[0];if(q!=null)g.tap(q)}",
 'crowns':"if(!g.busy){const a=g.CW.solve(g.S.D);const cells=(a&&(a.cells||a))||[];for(const c of cells){if(g.S.g.m[c]!==2){g.tap(c);break}}}",
 'tiles':"if(!g.busy){const f=g.TL.frees(g.S.D,g.S.g);const T=g.S.D.t||g.S.D.tiles;let done=0;for(let i=0;i<f.length&&!done;i++)for(let j=i+1;j<f.length;j++){const a=T[f[i]],b=T[f[j]];const fa=a.f!=null?a.f:a[3],fb=b.f!=null?b.f:b[3];if(fa===fb){g.tap(f[i]);g.tap(f[j]);done=1;break}}if(!done){const b=[...document.querySelectorAll('button')].find(b=>/Shuffle/.test(b.innerText));if(b)b.click()}}",
 'pyramid':"const ps=g.PY.pairs(g.S.D,g.S.g);if(ps.length){const p=ps[0];g.tap(p[0]);if(p[1]!=null)g.tap(p[1])}else if(g.PY.canDraw(g.S.D,g.S.g))g.doDraw();else{const b=[...document.querySelectorAll('button')].find(b=>/Give up/.test(b.innerText)&&b.getClientRects().length);if(b)b.click()}",
 'sweep':"for(let k=0;k<6;k++){window.__c=(window.__c||0)+1;g.act(window.__c%400,'open')}",
 'coil':"if(g.ph==='wait')g.turn(0)", 'crossing':"if(!g.busy)g.hop(0)", 'puck':"0;", 'brick':"g.serve();try{g.move(g.S.g.b.x)}catch(e){}",
 'pinball':"window.__k=(window.__k||0)+1;if(window.__k%6===1)g.press(-1,7);if(window.__k%6===4)g.release(7)",
 'drift':"g.startLap();const k=[...document.querySelectorAll('#bKeep')].find(b=>!b.hidden&&b.getClientRects().length);if(k)k.click()",
 'sow':"for(let i=0;i<6;i++)g.myMove(i)", 'wordfall':"g.drop(Math.floor(Math.random()*(g.S.D.W||6)))",
 'labyrinth':"0;", 'biathlon':"g.setPush(true);g.fire()",
})
REALONLY=bool(os.environ.get('REALONLY'))
ARGS=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
SETG=set(re.findall(r"\{g:'([a-z]+)'",open(R+'daily5.js',encoding='utf-8').read()))
CARD="#mWin.on .sheet,.doneOverlay:not([hidden]) .doneCard"
INIT="""try{localStorage.setItem('hd-name','Test Kiwi');}catch(e){};window.__shared=[];
try{Object.defineProperty(navigator,'share',{configurable:true,value:function(d){window.__shared.push((d&&(d.text||'')+' '+(d&&d.url||''))||'');return Promise.resolve();}});}catch(e){}
try{const c=navigator.clipboard;if(c){c.writeText=function(t){window.__shared.push(String(t));return Promise.resolve();};}}catch(e){}"""
LVL="(()=>{try{const a=window.__game||window.__ripple||window.__tilt||window.__trace;if(a&&a.S&&a.S.lv)return String(a.S.lv.n);if(window.__g&&__g.S)return String(__g.S.lv&&__g.S.lv.n||__g.S.lv);}catch(e){}const e=document.querySelector('#gLv,#lvName,.lvpill,.top .tag,.top small');return e?e.innerText.trim():''})()"
import importlib.util
_sp=importlib.util.spec_from_file_location('svd','/tmp/sv/drivers.py');svd=importlib.util.module_from_spec(_sp);_sp.loader.exec_module(svd)
SLOWT={'biathlon':900,'brick':900,'pinball':1200,'puck':1600,'stones':340,'bowls':340,'slide':340,'drift':450,'zilch':260,'sticky':500,'crossing':500}
def drv(g):
    if g in svd.D: return svd.D[g]
    d=D.get(g)
    return "(()=>{const g=window.__g;%s})()"%d if d and d!='0' else None
async def finish(p,g,out,tag):
    d=drv(g);f=svd.FIN.get(g);real=False
    await p.evaluate("['__plan','__pp','__pi','__pv','__k','__lb','__ct','__ps','__pa','__on','__cd','__c','__de'].forEach(k=>{try{delete window[k]}catch(e){}})")
    import time;t0=time.time()
    for i in range(SLOWT.get(g,300)):
        try: await asyncio.wait_for(p.evaluate("__ev(%s)"%json.dumps("try{"+d+"}catch(e){window.__de=String(e&&e.stack||e)}")),25)
        except Exception: pass
        await p.wait_for_timeout(280)
        if await p.evaluate("!!document.querySelector('%s')"%CARD): real=True;break
        if f:
            try:
                if await p.evaluate("!!__ev(%s)"%json.dumps(f)): real=True;break
            except Exception: pass
        if time.time()-t0>float(os.environ.get('GCAP','400')): break
    if not real:
        out['fails'].append('solver did not reach a finish on the %s level: %s'%(tag,(await p.evaluate("window.__de||''"))[:120]));return None
    if g not in('tally',):
        try: await p.wait_for_selector(CARD,timeout=6000)
        except Exception: return None
    await p.wait_for_timeout(700);return real
async def dismiss(p,out):
    seen=False
    for _ in range(5):
        x=await p.evaluate("(()=>{const m=[...document.querySelectorAll('.modal.on:not(#mWin),[role=dialog]')].find(e=>e.getClientRects().length&&!e.closest('#mWin')&&!e.classList.contains('sheet')===true||false);const b=[...document.querySelectorAll('button')].find(b=>/^(Got it|Play|Start|Let.s go|OK)$/i.test(b.innerText.trim())&&b.getClientRects().length&&b.closest('.modal.on,[role=dialog],.howOverlay,.how'));if(b){b.click();return 1}return 0})()")
        if not x:break
        seen=True;await p.wait_for_timeout(350)
    left=await p.evaluate("[...document.querySelectorAll('.modal.on:not(#mWin)')].map(m=>m.id)")
    if left: out['fails'].append('a pop-up would not close: %s'%left);await p.evaluate("document.querySelectorAll('.modal.on:not(#mWin)').forEach(m=>m.classList.remove('on'))")
    await p.evaluate("(()=>{const sk=[...document.querySelectorAll('button')].find(b=>/^Skip$/.test(b.innerText.trim())&&b.getClientRects().length);if(sk)sk.click();})()")
    return seen
async def one(br,g):
    out={'g':g,'errs':[],'bad':[],'fails':[],'notes':[],'steps':{}};S=out['steps']
    c=await br.new_context(viewport={'width':393,'height':852},has_touch=True,is_mobile=True,color_scheme='dark')
    await c.add_init_script(INIT)
    if g in SHELL: anchor,code='/* chal:end */',"0"
    elif g in SPECIAL: anchor,code=SPECIAL[g]
    else: anchor,code='/* duel:end */',OLDFIN
    async def rt(route):
        u=route.request.url
        if urllib.parse.urlparse(u).netloc in('localhost:8765','kiwisart.com','www.kiwisart.com'):
            pth=urllib.parse.unquote(urllib.parse.urlparse(u).path).lstrip('/')
            if pth==g+'/':
                s=open(R+g+'/index.html',encoding='utf-8').read();k=s.find(anchor)
                hook="window.__ev=function(__c){return eval(__c)};\n"
                if k>0:s=s[:k]+hook+s[k:]
                return await route.fulfill(status=200,content_type='text/html; charset=utf-8',body=s)
            fp=os.path.join(R,pth)
            if os.path.isdir(fp):fp=os.path.join(fp,'index.html')
            if not os.path.isfile(fp):
                out['bad'].append(pth[:60]);return await route.fulfill(status=404,body='')
            ct={'html':'text/html; charset=utf-8','js':'text/javascript; charset=utf-8','css':'text/css','json':'application/json','svg':'image/svg+xml','png':'image/png','jpg':'image/jpeg','webp':'image/webp','woff2':'font/woff2','mp3':'audio/mpeg','webmanifest':'application/manifest+json','ico':'image/x-icon'}.get(fp.rsplit('.',1)[-1],'application/octet-stream')
            return await route.fulfill(status=200,content_type=ct,body=open(fp,'rb').read())
        return await route.abort()
    await c.route('**/*',rt);p=await c.new_page();p.on('pageerror',lambda e:out['errs'].append(str(e)[:150]))
    try:
        # A hub -> game
        await p.goto('https://kiwisart.com/games/',wait_until='load');await p.wait_for_timeout(900)
        ok=await p.evaluate("(()=>{const a=document.querySelector('a.game[data-path=\"/%s/\"]');if(!a)return false;a.click();return true})()"%g)
        if not ok: out['fails'].append('no tile on the hub')
        try: await p.wait_for_url('**/%s/**'%g,timeout=8000)
        except Exception:
            out['fails'].append('hub tile did not open the game');await p.goto('https://kiwisart.com/%s/'%g)
        await p.wait_for_load_state('load');await p.wait_for_timeout(900)
        S['home']=await p.evaluate("[document.body.classList.contains('welcoming'),document.querySelectorAll('[data-wlv], #levels .wl, #wLevels .wl, #levels button').length,document.documentElement.scrollWidth-innerWidth]")
        if not S['home'][1]: out['fails'].append('no level tiles on the game home')
        # B open first level
        await p.evaluate("(()=>{const b=document.querySelector('[data-wlv], #levels .wl, #levels button, .wl');if(b)b.click()})()");await p.wait_for_timeout(1200)
        S['howto']=await dismiss(p,out);await p.wait_for_timeout(300)
        if await p.evaluate("document.body.classList.contains('welcoming')"): out['fails'].append('first level did not open')
        lv1=await p.evaluate(LVL);S['lv1']=lv1
        await p.screenshot(path='/tmp/e2e/shots/%s_1play.png'%g)
        # D finish 1
        r1=await finish(p,g,out,'first');S['real']=bool(r1)
        if r1 is None:
            if not REALONLY: out['fails'].append('no finish card after finishing')
            raise RuntimeError('nocard')
        info=await p.evaluate("(()=>{const h=document.querySelector('%s');const r=h.getBoundingClientRect();const b=t=>[...h.querySelectorAll('.kaFinRow button')].find(x=>x.innerText.trim().endsWith(t));const nx=h.querySelector('#bNext')||[...h.querySelectorAll('.acts .btn.primary,[data-playnext],[data-a=next]')].find(e=>e.getClientRects().length);return {fit:r.top>=0&&r.bottom<=innerHeight+1,kaFin:h.classList.contains('kaFin'),x:[...h.children].some(c=>c.classList&&c.classList.contains('kaX')),share:!!b('Share'),home:!!b('Home'),chal:!!b('Challenge')||!!h.querySelector('#scCard button'),next:!!(nx&&nx.getClientRects().length),nextTxt:nx?nx.innerText.trim():'',play:h.querySelectorAll('.kaPlay a').length,title:(h.querySelector('h2')||{}).innerText||''}})()"%CARD)
        S['card']=info
        for k,msg in [('fit','finish card does not fit the screen'),('kaFin','finish card not in the standard layout'),('x','no close button'),('share','no Share button'),('home','no Home button')]:
            if not info[k] and not (g in('tally','split','balance') and k in('share','home')): out['fails'].append(msg)
        if info['play']<2: out['notes'].append('Play next row has %d tiles'%info['play'])
        if not (info['title'] or '').strip(): out['fails'].append('finish card has no title')
        await p.screenshot(path='/tmp/e2e/shots/%s_2card.png'%g)
        # set bar
        if g in SETG:
            bar=await p.evaluate("(()=>{const b=document.getElementById('d5Bar');if(!b||getComputedStyle(b).display==='none')return null;const a=b.querySelector('a');const r=b.getBoundingClientRect();return [Math.round(r.height),a?a.getAttribute('href'):null,b.innerText.replace(/\\n/g,' ').slice(0,60)]})()")
            S['bar']=bar
            if bar:
                if bar[0]>70: out['fails'].append('set bar is %dpx tall'%bar[0])
                if bar[1] and not os.path.isdir(R+bar[1].strip('/')): out['fails'].append('set bar links to a missing page '+bar[1])
            elif r1: out['notes'].append('set game, no bar after a real finish')
        # E share
        if info['share']:
            await p.evaluate("window.__shared=[];[...document.querySelectorAll('%s')][0].querySelectorAll('.kaFinRow button').forEach(b=>{if(b.innerText.trim().endsWith('Share'))b.click()})"%CARD.split(',')[0] if False else "window.__shared=[];(()=>{const h=document.querySelector('%s');const b=[...h.querySelectorAll('.kaFinRow button')].find(x=>x.innerText.trim().endsWith('Share'));if(b)b.click()})()"%CARD)
            await p.wait_for_timeout(900);sh=await p.evaluate("window.__shared");S['share']=(sh[0][:140] if sh else None)
            if not sh or len(sh[0].strip())<10: out['fails'].append('Share produced no text')
            elif 'kiwisart.com' not in sh[0]: out['notes'].append('share text has no link: '+sh[0][:80])
            elif '/%s'%g not in sh[0] and g not in('lineupduel',): out['notes'].append('share link is not this game: '+sh[0][-70:])
        # close + back
        await p.evaluate("(()=>{const h=document.querySelector('%s');const x=h&&[...h.children].find(c=>c.classList&&c.classList.contains('kaX'));if(x)x.click()})()"%CARD);await p.wait_for_timeout(900)
        closed=await p.evaluate("!document.querySelector('%s')"%CARD);S['closed']=closed
        if not closed: out['fails'].append('close button did not close the card')
        await p.screenshot(path='/tmp/e2e/shots/%s_3closed.png'%g)
        back=await p.evaluate("(()=>{const v=e=>e&&e.getClientRects().length&&!e.hidden;const k=document.getElementById('kaRes'),r=document.getElementById('bRes');if(v(k)){k.click();return 'pill'}if(v(r)){r.click();return 'result'}const o=[...document.querySelectorAll('button')].find(b=>v(b)&&/^(results?|see result)$/i.test(b.innerText.trim()));if(o){o.click();return 'results'}return null})()")
        await p.wait_for_timeout(800);S['back']=back
        reopened=await p.evaluate("!!document.querySelector('%s')"%CARD)
        if g!='tally' and not reopened: out['fails'].append('no way back to the finish card after closing it' if not back else 'the %s button did not bring the card back'%back)
        # F next level
        if info['next'] and reopened:
            await p.evaluate("(()=>{const h=document.querySelector('%s');const nx=h.querySelector('#bNext')||[...h.querySelectorAll('.acts .btn.primary,[data-playnext],[data-a=next]')].find(e=>e.getClientRects().length);nx.click()})()"%CARD)
            await p.wait_for_timeout(1500);await dismiss(p,out);await p.wait_for_timeout(300)
            st=await p.evaluate("[!!document.querySelector('%s'),document.body.classList.contains('welcoming')]"%CARD);lv2=await p.evaluate(LVL);S['lv2']=lv2
            if st[0]: out['fails'].append('finish card still showing after Next level')
            if st[1]: out['notes'].append('Next (%s) went to the home screen'%info['nextTxt'][:24])
            elif lv1 and lv2 and lv1==lv2: out['fails'].append('Next level reopened the same level (%s)'%lv1)
            await p.screenshot(path='/tmp/e2e/shots/%s_4next.png'%g)
            # G finish 2 -> Home
            if not st[1]:
                r2=await finish(p,g,out,'second')
                if r2 is None: out['fails'].append('no finish card on the second level')
        if await p.evaluate("!!document.querySelector('%s')"%CARD):
            hb=await p.evaluate("(()=>{const h=document.querySelector('%s');const b=[...h.querySelectorAll('.kaFinRow button')].find(x=>x.innerText.trim().endsWith('Home'));if(b){b.click();return true}return false})()"%CARD)
            if hb:
                await p.wait_for_timeout(1200)
                hm=await p.evaluate("[document.body.classList.contains('welcoming'),!!document.querySelector('%s'),document.querySelectorAll('.wl.done,.wl .ok,.wl .tick,[data-wlv].done,.wl.solved,.wl i.done').length,(document.getElementById('levels')||document.getElementById('wLevels')||document.body).innerText.slice(0,160).replace(/\\n+/g,' | ')]"%CARD)
                S['homeAfter']=hm
                if not hm[0] or hm[1]: out['fails'].append('Home on the finish card did not return to the home screen')
                await p.screenshot(path='/tmp/e2e/shots/%s_5home.png'%g)
                # H reopen first level
                await p.evaluate("(()=>{const b=document.querySelector('[data-wlv], #levels .wl, #levels button, .wl');if(b)b.click()})()");await p.wait_for_timeout(1500)
                S['reopen']=await p.evaluate("[document.body.classList.contains('welcoming'),!!document.querySelector('%s')]"%CARD)
                if S['reopen'][0] and S.get('real'): out['fails'].append('tapping the finished level from home did nothing')
                await p.screenshot(path='/tmp/e2e/shots/%s_6reopen.png'%g)
        S['hs']=await p.evaluate("document.documentElement.scrollWidth-innerWidth")
        if S['hs']>0: out['fails'].append('sideways scroll')
    except RuntimeError: pass
    except Exception as e: out['fatal']=str(e)[:200]
    if out['errs']: out['fails'].append('script error: '+out['errs'][0][:110])
    if out['bad']: out['fails'].append('missing file: '+out['bad'][0])
    await c.close();return out
async def main():
    part=int(sys.argv[1]);TAG=sys.argv[5]
    OUT='/tmp/e2e/res_%s_%d.json'%(TAG,part);res=json.load(open(OUT)) if os.path.exists(OUT) else []
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
        import time;T0=time.time()
        for g in P:
            if any(r['g']==g for r in res):continue
            if time.time()-T0>float(os.environ.get('BUDGET','460')): break
            try:x=await asyncio.wait_for(one(br,g),int(os.environ.get('TMO','170')))
            except Exception as e:x={'g':g,'fatal':'timeout','errs':[],'fails':['timed out'],'notes':[],'steps':{}}
            res.append(x);json.dump(res,open(OUT,'w'));print(g,'|',x.get('fatal',''),'|',x['fails'],flush=True)
        await br.close()
asyncio.run(main())
