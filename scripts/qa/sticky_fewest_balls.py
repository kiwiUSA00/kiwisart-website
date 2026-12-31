import sys,asyncio,json,datetime;sys.path.insert(0,'/tmp/sv');from lib import *
JS="(()=>{const fm=FMT.easy,b=lineup('easy',S.p)[0];let prs=new Set([0]);for(let k=0;k<36;k++){const nx=new Set();for(const pr of prs)for(const f of FLD)for(const s of STY)for(const l of LEN){const r=playBall(b,b.seed,k,f,s,pr,l,false,24,fm.tough);if(r.out==='W')return k+1;nx.add(r.pr);}prs=nx;}return 999;})()"
async def main():
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS);res=[];d0=datetime.date(2026,12,31)
        for i in range(0,366,6):
            day=(d0+datetime.timedelta(days=i)).isoformat();out={};c,p=await newpage(br,'sticky',out);await p.clock.install(time=datetime.datetime.fromisoformat(day+'T12:00:00'));await p.goto('https://kiwisart.com/sticky/',wait_until='load');await p.clock.run_for(1000)
            await p.evaluate("document.querySelectorAll('.modal.on').forEach(m=>m.classList.remove('on'))")
            await p.evaluate("(()=>{const b=[...document.querySelectorAll('[data-wlv], #levels .wl:not(#bDuelHome):not(#bPrac), #levels button:not(#bDuelHome)')];b[0].click()})()");await p.clock.run_for(1200)
            try: res.append(await p.evaluate("__ev(%s)"%json.dumps(JS)))
            except Exception as e: res.append('E')
            await c.close()
        print('fewest balls possible (exact) over',len(res),'days:',res);print('max',max(x for x in res if x!='E'))
        await br.close()
asyncio.run(main())
