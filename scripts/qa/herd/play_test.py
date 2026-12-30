import sys,asyncio,json;sys.path.insert(0,'/tmp/sv');from lib import *
from playwright.async_api import async_playwright
PLAY=r"""(async()=>{const N=NN(),grp=i=>Math.floor(i/N),W=ms=>new Promise(r=>setTimeout(r,ms));const t0=S.p.t;
 const perms=a=>a.length<2?[a]:a.flatMap((x,i)=>perms(a.filter((_,j)=>j!==i)).map(p=>[x,...p]));
 let best=null;for(const o of['c','r']){const lines=[...Array(N).keys()].map(c=>[...Array(N).keys()].map(r=>o==='c'?r*N+c:c*N+r));
   if(lines.some(l=>new Set(l.map(q=>grp(S.grid[q]))).size!==N))continue;
   for(const pi of perms([...Array(N).keys()])){let c=0;for(const l of lines)for(let a=0;a<N;a++)for(let b=a+1;b<N;b++)if(pi[grp(S.grid[l[a]])]>pi[grp(S.grid[l[b]])])c++;if(!best||c<best.c)best={c,pi,lines};}}

 for(const l of best.lines){let moved=true,guard=0;while(moved&&guard++<60){moved=false;const lc=lockedCells(),free=l.filter(q=>!lc.has(q));
   for(let a=0;a<free.length-1;a++){const x=free[a],y=free[a+1];if(best.pi[grp(S.grid[x])]>best.pi[grp(S.grid[y])]){if(!adj(x,y))return {err:'not neighbors',x,y};tapT(x);tapT(y);await W(260);moved=true;break;}}}}
 await W(1900);return {st:S.st,sw:S.sw,t:t0,plan:best.c,locks:S.lock.length,sent:$('wSent')?$('wSent').textContent:'',win:$('mWin').classList.contains('on')};})()"""
async def run(day_iso,lvi,vp,shot=None,hint=False):
    out={'errs':[]}
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
        c,p=await newpage(br,'herd',out,vp) if False else (None,None)
        ctx=await br.new_context(viewport={'width':vp[0],'height':vp[1]},has_touch=True,is_mobile=True)
        await ctx.add_init_script(INIT+"(function(){const O=Date,off=O.parse('%sT12:00:00')-O.now();function D(...a){return a.length?new O(...a):new O(O.now()+off);}D.prototype=O.prototype;D.now=()=>O.now()+off;D.UTC=O.UTC;D.parse=O.parse;window.Date=D;})();"%day_iso)
        import urllib.parse,os
        async def rt(route):
            u=route.request.url;pu=urllib.parse.urlparse(u)
            if pu.netloc in('kiwisart.com','www.kiwisart.com'):
                pth=urllib.parse.unquote(pu.path).lstrip('/')
                if pth=='herd/':
                    s=open(R+'herd/index.html',encoding='utf-8').read();k=s.find(anchor('herd'));s=s[:k]+HOOK+s[k:]
                    return await route.fulfill(status=200,content_type='text/html',body=s)
                fp=os.path.join(R,pth)
                if os.path.isdir(fp):fp=os.path.join(fp,'index.html')
                if not os.path.isfile(fp): return await route.fulfill(status=404,body='')
                return await route.fulfill(status=200,content_type=CT.get(fp.rsplit('.',1)[-1],'application/octet-stream'),body=open(fp,'rb').read())
            if 'supabase.co' in pu.netloc: return await route.fulfill(status=200,content_type='application/json',body='[]')
            return await route.abort()
        await ctx.route('**/*',rt);p=await ctx.new_page()
        p.on('pageerror',lambda e:out['errs'].append(str(e)[:200]))
        await p.goto('https://kiwisart.com/herd/');await p.wait_for_timeout(1200);await dismiss(p)
        out['day']=await p.evaluate("__ev('DAY')")
        out['cards']=await p.evaluate("[...document.querySelectorAll('#levels .wl,#levels button')].map(b=>b.innerText.replace(/\\n/g,' / ')).slice(0,6)")
        await p.evaluate("__ev('openLevel(LV[%d])')"%lvi);await p.wait_for_timeout(900);await dismiss(p);await p.wait_for_timeout(400)
        out['meter']=await p.evaluate("document.getElementById('hintMeter').textContent")
        out['same']=await p.evaluate("__ev('JSON.stringify(S.p.c)')")
        out['fit']=await p.evaluate("(()=>{const b=[...document.querySelectorAll('.hdt')];const bad=b.filter(x=>x.scrollWidth>x.clientWidth+1).map(x=>x.textContent);const r=document.getElementById('board').getBoundingClientRect();return {tiles:b.length,clipped:bad,boardBottom:Math.round(r.bottom),vw:innerWidth,docW:document.documentElement.scrollWidth}})()")
        if hint:
            await p.evaluate("document.getElementById('bHint').click()");await p.wait_for_timeout(500)
            out['afterHint']=await p.evaluate("[document.getElementById('hintMeter').textContent,document.getElementById('bHint').disabled,__ev('S.hg.length')]")
        if shot: await p.screenshot(path=shot)
        out['play']=await p.evaluate("__ev(%s)"%json.dumps(PLAY))
        if shot: await p.screenshot(path=shot.replace('.png','_win.png'))
        await br.close()
    return out
if __name__=='__main__':
    day,lvi=sys.argv[1],int(sys.argv[2]);vp=tuple(int(x) for x in sys.argv[3].split('x')) if len(sys.argv)>3 else (393,852)
    print(json.dumps(asyncio.run(run(day,lvi,vp,sys.argv[4] if len(sys.argv)>4 else None,hint=True)))[:1500])
