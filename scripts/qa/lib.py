import sys,json,re,asyncio,os,urllib.parse
from playwright.async_api import async_playwright
R='/home/claude/kiwisart-website/'
ARGS=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
SHELL=set("cipher chain wordfall hive outlier globe ballpark timeline drift slugger hoops skeet ramp toss shove archery biathlon darts spare skijump pinround break penalty siege plink stackem pinball brick labyrinth coil puck crossing jam crowns merge sweep tiles pyramid deal sow knight".split())
ANCH={'tally':'/* duelx:end */','balance':'/* duelx:end */','split':'window.__ks = ','sticky':'window.__game=','lineuprun':'window.__lr=','lineupduel':'window.__ld='}
def anchor(g): return '/* chal:end */' if g in SHELL else ANCH.get(g,'/* duel:end */')
HOOK="window.__ev=function(__c){return eval(__c)};\n"
CT={'html':'text/html; charset=utf-8','js':'text/javascript; charset=utf-8','css':'text/css','json':'application/json','svg':'image/svg+xml','png':'image/png','jpg':'image/jpeg','webp':'image/webp','woff2':'font/woff2','mp3':'audio/mpeg','webmanifest':'application/manifest+json','ico':'image/x-icon'}
INIT="""try{localStorage.setItem('hd-name','Test Kiwi');}catch(e){};window.__shared=[];
try{Object.defineProperty(navigator,'share',{configurable:true,value:function(d){window.__shared.push((d&&(d.text||'')+' '+(d&&d.url||''))||'');return Promise.resolve();}});}catch(e){}
try{const c=navigator.clipboard;if(c){c.writeText=function(t){window.__shared.push(String(t));return Promise.resolve();};}}catch(e){}"""
async def newpage(br,g,out,vp=(393,852)):
    c=await br.new_context(viewport={'width':vp[0],'height':vp[1]},has_touch=True,is_mobile=True,color_scheme='dark')
    await c.add_init_script(INIT)
    async def rt(route):
        u=route.request.url;pu=urllib.parse.urlparse(u)
        if pu.netloc in('localhost:8765','kiwisart.com','www.kiwisart.com'):
            pth=urllib.parse.unquote(pu.path).lstrip('/')
            if pth==g+'/':
                s=open(R+g+'/index.html',encoding='utf-8').read();k=s.find(anchor(g))
                if k>0:s=s[:k]+HOOK+s[k:]
                else: out.setdefault('errs',[]).append('no anchor')
                return await route.fulfill(status=200,content_type=CT['html'],body=s)
            fp=os.path.join(R,pth)
            if os.path.isdir(fp):fp=os.path.join(fp,'index.html')
            if not os.path.isfile(fp):
                out.setdefault('bad',[]).append(pth[:60]);return await route.fulfill(status=404,body='')
            return await route.fulfill(status=200,content_type=CT.get(fp.rsplit('.',1)[-1],'application/octet-stream'),body=open(fp,'rb').read())
        return await route.abort()
    await c.route('**/*',rt);p=await c.new_page();p.on('pageerror',lambda e:out.setdefault('errs',[]).append(str(e)[:160]))
    return c,p
async def dismiss(p):
    for _ in range(5):
        x=await p.evaluate("(()=>{const b=[...document.querySelectorAll('button')].find(b=>/^(Got it|Play|Start|Let.s go|OK)$/i.test(b.innerText.trim())&&b.getClientRects().length&&b.closest('.modal.on,[role=dialog],.howOverlay,.how'));if(b){b.click();return 1}return 0})()")
        if not x:break
        await p.wait_for_timeout(350)
    await p.evaluate("document.querySelectorAll('.modal.on:not(#mWin)').forEach(m=>m.classList.remove('on'));(()=>{const sk=[...document.querySelectorAll('button')].find(b=>/^Skip$/.test(b.innerText.trim())&&b.getClientRects().length);if(sk)sk.click();})()")
async def openlevel(p,idx=0):
    await p.evaluate("(()=>{const b=[...document.querySelectorAll('[data-wlv], #levels .wl:not(#bDuelHome):not(#bPrac), #levels button:not(#bDuelHome)')];const e=b[%d];if(e)e.click()})()"%idx)
    await p.wait_for_timeout(1100);await dismiss(p);await p.wait_for_timeout(250)
