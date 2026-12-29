import sys,json,re,asyncio,os,urllib.parse
from playwright.async_api import async_playwright
R='/home/claude/kiwisart-website/'
part=int(sys.argv[1]);n=int(sys.argv[2]);W=int(sys.argv[3]);H=int(sys.argv[4]);TAG=sys.argv[5];ONLY=sys.argv[6].split(',') if len(sys.argv)>6 and sys.argv[6]!='x' else None;FAKE=len(sys.argv)>7
hub=open(R+'games/index.html',encoding='utf-8').read()
P=[];[P.append(x) for x in re.findall(r'<a class="game [^"]*" href="[^"]*" data-path="/([^"]+)/"',hub) if x not in P]
if ONLY:P=[p for p in P if p in ONLY]
P=[g for i,g in enumerate(P) if i%n==part]
SHELL=set("cipher chain wordfall hive outlier globe ballpark timeline drift slugger hoops skeet ramp toss shove archery biathlon darts spare skijump pinround break penalty siege plink stackem pinball brick labyrinth coil puck crossing jam crowns merge sweep tiles pyramid deal sow knight".split())
OLDFIN="try{S.st='done';if(!(S.tot>0))S.tot=41;}catch(e){} showWin();"
SPECIAL={'tally':('/* duelx:end */',"S.solved=true;S.doneOpen=true;S.elapsed=209;S.rating=S.rating||'Clean solve';S.newBest=true;recordSolve();renderDone();"),'balance':('/* duelx:end */',"finish(false);"),'split':('window.__ks = ',"finish(false);"),'sticky':('window.__game=',OLDFIN),'lineuprun':('window.__lr=',"finish();showEnd();"),'lineupduel':('window.__ld=',"resign();")}
FAKEEND="endCard({eyebrow:'Easy · #23',title:'Nicely done',big:'120',badge:'points',stats:[['3/5','In your band'],['2','Tight hits'],['4%','Closest guess']],note:'A note line.',level:G.LV[0].n,putts:120,secs:44,canPost:true,again:'Practice round'});"
D={ 'cipher':"g.doHint()", 'wordfall':"g.drop(Math.floor(Math.random()*7))", 'outlier':"g.ph==='ready'?g.begin():g.ph==='play'?g.doPass():g.next()",
 'globe':"g.ph==='aim'?(g.setPin({lat:10,lon:10}),g.lockIn()):g.next()", 'ballpark':"g.ph==='ask'?(g.key('5'),g.pick(1)):g.next()", 'timeline':"g.put(Math.floor(Math.random()*6))",
 'drift':"g.startLap()", 'slugger':"g.go()", 'hoops':"g.shoot()", 'skeet':"g.go()", 'ramp':"g.roll(.5)", 'toss':"g.toss()", 'shove':"g.shove()", 'archery':"g.shoot(.5)",
 'biathlon':"0", 'darts':"g.throwDart()", 'spare':"g.roll(.7)", 'skijump':"g.press(0);setTimeout(()=>g.release(),120)", 'pinround':"g.putt()", 'break':"g.shootNow()",
 'penalty':"g.shoot();g.dive(0,1)", 'siege':"g.fire()", 'plink':"g.doDrop()", 'stackem':"g.doDrop()", 'pinball':"g.press(-1,9);setTimeout(()=>g.release(9),200)", 'brick':"g.serve()",
 'labyrinth':"g.tilt(1,1)", 'coil':"g.turn(0)", 'crossing':"0", 'merge':"g.drop(.5)", 'sweep':"g.act(Math.floor(Math.random()*30),'open')", 'deal':"g.tapCard((g.S.g.hand||[])[0]);g.tapCard((g.S.g.hand||[])[1]);g.doPlay()",
 'sow':"0", 'chain':"0",'hive':"0",'puck':"0",'jam':"0",'crowns':"0",'tiles':"0",'pyramid':"g.doHint();g.doDraw()",'knight':"0" }
ARGS=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
SMP="""window.__smp=[];window.__t0=performance.now();(function f(){try{const h=document.querySelector('#mWin.on .sheet,.doneOverlay .doneCard,.kaRevM .sheet');
 if(h&&h.getClientRects().length){const els=[...h.querySelectorAll('button,a,h2,h3,h4,.stat,.st,.big,.badge,p')].filter(e=>e.getClientRects().length);
  const sig=(h.classList.contains('kaFin')?'F':'RAW')+'|'+els.map(e=>e.tagName[0]+(e.id||String(e.className).split(' ')[0])).join(',')+'|'+Math.round(h.offsetHeight/6);
  const L=window.__smp;if(!L.length||L[L.length-1].s!==sig)L.push({t:Math.round(performance.now()-window.__t0),s:sig});}}catch(e){}
 if(performance.now()-window.__t0<3200)requestAnimationFrame(f);})();"""
CHK="""(()=>{const h=document.querySelector('#mWin.on .sheet,.doneOverlay .doneCard,.kaRevM .sheet');const o={vh:innerHeight,host:null,clip:[],hs:document.documentElement.scrollWidth-innerWidth};
 if(h){const r=h.getBoundingClientRect();const sc=h.closest('.modal,.doneOverlay')||h;o.host=[Math.round(r.top),Math.round(r.bottom),Math.round(r.left),Math.round(r.right),h.scrollHeight-h.clientHeight,sc.scrollHeight-sc.clientHeight,h.classList.contains('kaFin')];
  o.btns=[...h.querySelectorAll('button,a')].filter(e=>e.getClientRects().length).map(e=>{const b=e.getBoundingClientRect();return [(e.innerText||'').trim().slice(0,22),Math.round(b.width),Math.round(b.height),e.scrollWidth>e.clientWidth+1]});}
 const vis=e=>{const r=e.getBoundingClientRect();return r.width>20&&r.height>12&&r.bottom>0&&r.top<innerHeight};
 for(const e of document.querySelectorAll('main *, .modal.on *, .doneOverlay *, #d5Bar, #d5Bar *')){if(!vis(e))continue;const cs=getComputedStyle(e);
  if(/(hidden|auto|scroll|clip)/.test(cs.overflowY)&&e.scrollHeight>e.clientHeight+3&&e.tagName!=='CANVAS'&&(e.innerText||'').trim().length>12)o.clip.push(['Y',e.tagName+'#'+e.id+'.'+String(e.className).slice(0,24),e.clientHeight,e.scrollHeight,cs.overflowY]);
  if(/(hidden|clip)/.test(cs.overflowX)&&e.scrollWidth>e.clientWidth+3&&e.children.length===0&&cs.textOverflow!=='ellipsis'&&(e.innerText||'').trim().length>3)o.clip.push(['X',e.tagName+'#'+e.id+'.'+String(e.className).slice(0,24),e.clientWidth,e.scrollWidth,(e.innerText||'').slice(0,30)]);}
 const b=document.getElementById('d5Bar');if(b){const r=b.getBoundingClientRect();o.bar=[Math.round(r.top),Math.round(r.height),Math.round(r.width)];}
 o.clip=o.clip.slice(0,8);return o})()"""
async def one(br,g):
    out={'g':g,'errs':[]}
    c=await br.new_context(viewport={'width':W,'height':H},has_touch=True,is_mobile=True,color_scheme='dark',device_scale_factor=1)
    await c.add_init_script("try{localStorage.setItem('hd-name','Test Kiwi');}catch(e){}")
    if g in SHELL: anchor,code='/* chal:end */',"0"
    elif g in SPECIAL: anchor,code=SPECIAL[g]
    else: anchor,code='/* duel:end */',OLDFIN
    async def rt(route):
        u=route.request.url
        if 'localhost:8765' in u:
            if urllib.parse.urlparse(u).path=='/%s/'%g:
                s=open(R+g+'/index.html',encoding='utf-8').read();k=s.find(anchor)
                hook="window.__fin=function(){%s};window.__fake=function(){%s};\n"%(code,FAKEEND if g in SHELL else code)
                if k>0:s=s[:k]+hook+s[k:]
                else: out['errs'].append('no anchor')
                return await route.fulfill(status=200,content_type='text/html; charset=utf-8',body=s)
            if os.environ.get('OLDMORE') and urllib.parse.urlparse(u).path=='/games/more.js':
                import subprocess
                return await route.fulfill(status=200,content_type='text/javascript',body=subprocess.run(['git','-C',R,'show','HEAD:games/more.js'],capture_output=True,text=True).stdout)
            pth=urllib.parse.unquote(urllib.parse.urlparse(u).path).lstrip('/')
            fp=os.path.join(R,pth)
            if os.path.isdir(fp):fp=os.path.join(fp,'index.html')
            if not os.path.isfile(fp):return await route.fulfill(status=404,body='')
            ct={'html':'text/html; charset=utf-8','js':'text/javascript; charset=utf-8','css':'text/css','json':'application/json','svg':'image/svg+xml','png':'image/png','jpg':'image/jpeg','webp':'image/webp','woff2':'font/woff2','mp3':'audio/mpeg'}.get(fp.rsplit('.',1)[-1],'application/octet-stream')
            return await route.fulfill(status=200,content_type=ct,body=open(fp,'rb').read())
        return await route.abort()
    await c.route('**/*',rt);p=await c.new_page();p.on('pageerror',lambda e:out['errs'].append(str(e)[:140]))
    try:
        await p.goto('http://localhost:8765/%s/'%g,wait_until='load');await p.wait_for_timeout(700)
        await p.evaluate("(()=>{const b=document.querySelector('[data-wlv], #levels .wl, #levels button, .wl');if(b)b.click()})()");await p.wait_for_timeout(1100)
        for _ in range(4):
            x=await p.evaluate("(()=>{const m=document.querySelector('.modal.on:not(#mWin)');if(!m)return 0;const b=[...m.querySelectorAll('button')].filter(b=>b.offsetParent).pop();if(b)b.click();return 1})()")
            if not x:break
            await p.wait_for_timeout(300)
        await p.evaluate("(()=>{const b=[...document.querySelectorAll('button')].find(b=>/^Got it$/.test(b.innerText.trim())&&b.offsetParent);if(b)b.click()})()");await p.wait_for_timeout(250)
        await p.evaluate("document.querySelectorAll('.modal.on:not(#mWin)').forEach(m=>m.classList.remove('on'));const sk=[...document.querySelectorAll('button')].find(b=>/^Skip$/.test(b.innerText.trim())&&b.offsetParent);if(sk)sk.click();")
        await p.wait_for_timeout(300)
        out['home']=await p.evaluate("document.body.classList.contains('welcoming')")
        await p.evaluate(SMP)
        real=False
        if g in SHELL and not FAKE and D.get(g,'0')!='0':
            for i in range(170):
                try: await p.evaluate("(()=>{const g=window.__g;try{%s}catch(e){window.__de=String(e)}})()"%D[g])
                except Exception: pass
                await p.wait_for_timeout(350)
                if await p.evaluate("!!document.querySelector('#mWin.on')"): real=True;break
                if i%8==0: await p.evaluate("window.__t0=performance.now();window.__smp=[];");await p.evaluate(SMP)
            out['drv']=await p.evaluate("window.__de||''")
        if not real:
            await p.evaluate("window.__t0=performance.now();window.__smp=[];")
            await p.evaluate(SMP)
            try: await p.evaluate("(g.__fin?0:0)" if False else ("__fake()" if g in SHELL else "__fin()"))
            except Exception as e: out['errs'].append('fin: '+str(e)[:160])
        out['real']=real
        await p.wait_for_timeout(3400 if not real else 2600)
        out['smp']=await p.evaluate("window.__smp");out['chk']=await p.evaluate(CHK)
        await p.screenshot(path='/tmp/au/shots/%s_%s.png'%(TAG,g))
        X="(()=>{const h=document.querySelector('#mWin.on .sheet,.doneOverlay:not([hidden]) .doneCard,.kaRevM .sheet');if(!h)return null;const x=[...h.children].find(c=>c.classList&&c.classList.contains('kaX'));if(!x)return 'none';const r=x.getBoundingClientRect(),hr=h.getBoundingClientRect();const e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return [Math.round(r.top-hr.top),Math.round(hr.right-r.right),Math.round(r.width),e===x,r.top>=0&&r.bottom<=innerHeight]})()"
        out['x']=await p.evaluate(X)
        if isinstance(out['x'],list):
            try: await p.tap('#mWin.on .sheet > .kaX, .doneOverlay:not([hidden]) .doneCard > .kaX',timeout=2500)
            except Exception as e: out['xtap']='tap failed '+str(e)[:60]
            await p.wait_for_timeout(1100)
            out['closed']=await p.evaluate("!document.querySelector('#mWin.on .sheet,.doneOverlay:not([hidden]) .doneCard')")
            out['back']=await p.evaluate("(()=>{const r=document.getElementById('bRes'),k=document.getElementById('kaRes');const v=e=>e&&e.getClientRects().length&&!e.hidden;return v(k)?'pill':v(r)?'result button':[...document.querySelectorAll('button')].filter(b=>v(b)&&/result|see card|view result|show result/i.test(b.innerText)).map(b=>b.innerText.trim().slice(0,20))[0]||'NONE'})()")
            if out['back']=='pill':
                try:
                    await p.tap('#kaRes',timeout=2500);await p.wait_for_timeout(500)
                    out['reopen']=await p.evaluate("!!document.querySelector('#mWin.on .sheet')")
                except Exception as e: out['reopen']='tap failed'
            elif out['back']=='result button':
                try:
                    await p.tap('#bRes',timeout=2500);await p.wait_for_timeout(700)
                    out['reopen']=await p.evaluate("!!document.querySelector('#mWin.on .sheet')")
                except Exception as e: out['reopen']='tap failed'
            await p.screenshot(path='/tmp/au/shots/%s_%s_closed.png'%(TAG,g))
    except Exception as e: out['fatal']=str(e)[:200]
    await c.close();return out
async def main():
    OUT='/tmp/au/res_%s_%d.json'%(TAG,part);res=json.load(open(OUT)) if os.path.exists(OUT) else []
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
        for g in P:
            if any(r['g']==g for r in res):continue
            try:x=await asyncio.wait_for(one(br,g),int(os.environ.get('TMO','110')))
            except Exception as e:x={'g':g,'fatal':'timeout','errs':[]}
            res.append(x);json.dump(res,open(OUT,'w'));print(g,'real' if x.get('real') else 'fake',x.get('fatal',''),len(x.get('smp') or []),flush=True)
        await br.close()
asyncio.run(main())
