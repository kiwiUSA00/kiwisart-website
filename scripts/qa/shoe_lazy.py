import sys,asyncio,json,datetime;sys.path.insert(0,'/tmp/sv');from lib import *
JS="""(()=>{const G=S.G,T=S.p.t,N=400;const pol={random:[()=>1+Math.floor(Math.random()*4),()=>Math.random()<.5?'h':'s'],'always stand, bet 1':[()=>1,()=>'s'],'always stand, bet max':[()=>4,()=>'s'],'hit once then stand':[()=>1,(G,s)=>s.you.length<3?'h':'s'],'basic habits bet 1':[()=>1,basic],'basic habits bet 3':[()=>3,basic]};
 const o={t:T,par:S.p.par};for(const k in pol){let w=0,sum=0;const n=k==='random'?N:1;for(let i=0;i<n;i++){const sc=score(play(G,pol[k][0],pol[k][1]));w+=sc>=T;sum+=sc;}o[k]=[Math.round(100*w/n),Math.round(sum/n)];}return o;})()"""
async def main():
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS);agg={}
        for day in sys.argv[1].split(','):
            out={};c,p=await newpage(br,'shoe',out);await p.clock.install(time=datetime.datetime.fromisoformat(day+'T12:00:00'));await p.goto('https://kiwisart.com/shoe/',wait_until='load');await p.clock.run_for(1200)
            for lv in range(4):
                await p.evaluate("document.querySelectorAll('.modal.on').forEach(m=>m.classList.remove('on'))")
                await p.evaluate("(()=>{const b=[...document.querySelectorAll('[data-wlv], #levels .wl:not(#bDuelHome):not(#bPrac), #levels button:not(#bDuelHome)')];b[%d].click()})()"%lv);await p.clock.run_for(1500)
                await p.evaluate("document.querySelectorAll('.modal.on').forEach(m=>m.classList.remove('on'))")
                try:
                    o=await p.evaluate("__ev(%s)"%json.dumps(JS))
                    for k,v in o.items():
                        if isinstance(v,list): agg.setdefault(lv,{}).setdefault(k,[]).append(v)
                    agg.setdefault(lv,{}).setdefault('t',[]).append([o['t'],o['par']])
                except Exception as e: print(day,lv,'ERR',str(e)[:120])
                await p.evaluate("(()=>{const h=[...document.querySelectorAll('button')].find(b=>/Home/.test(b.innerText)&&b.getClientRects().length);if(h)h.click();})()");await p.clock.run_for(800)
            await c.close()
        for lv in sorted(agg):
            print('level',lv,'targets',[x[0] for x in agg[lv]['t']],'pars',[x[1] for x in agg[lv]['t']])
            for k,v in agg[lv].items():
                if k!='t': print('   ',k,'| beats target on',' '.join(str(x[0])+'%' if k=='random' else ('Y' if x[0] else 'n') for x in v),'| avg points',[x[1] for x in v])
        await br.close()
asyncio.run(main())
