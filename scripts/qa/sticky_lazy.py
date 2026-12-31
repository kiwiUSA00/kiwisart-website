# Sticky: a bowler who picks field, style and length at random, and one who repeats the same ball, across days and levels.
import sys,asyncio,json,datetime;sys.path.insert(0,'/tmp/sv');from lib import *
import os
JS="""(()=>{const out={};%sfor(const lv of ['easy','medium','hard','insane']){const fm=FMT[lv],p=S.p;let r3=0,rw=0,N=300,sum=0;
  for(let i=0;i<N;i++){const n=simMatch(lv,p,()=>[FLD[Math.floor(Math.random()*FLD.length)],STY[Math.floor(Math.random()*STY.length)],LEN[Math.floor(Math.random()*LEN.length)]]);if(n<999){rw++;sum+=n;if(stars(n,fm)>=3)r3++;}}
  let best=999,b3=0,cnt=0;for(const f of FLD)for(const s of STY)for(const l of LEN){const n=simMatch(lv,p,()=>[f,s,l]);cnt++;if(n<best)best=n;if(n<999&&stars(n,fm)>=3)b3++;}
  out[lv]={B:fm.B,randWicket:Math.round(100*rw/N),rand3star:Math.round(100*r3/N),randAvgBalls:rw?Math.round(sum/rw):null,sameBall3star:Math.round(100*b3/cnt),sameBallBest:best};}return out;})()"""%os.environ.get("PRE","")
async def main():
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS);agg={}
        for day in sys.argv[1].split(','):
            out={};c,p=await newpage(br,'sticky',out);await p.clock.install(time=datetime.datetime.fromisoformat(day+'T12:00:00'));await p.goto('https://kiwisart.com/sticky/',wait_until='load');await p.clock.run_for(1200)
            await p.evaluate("document.querySelectorAll('.modal.on').forEach(m=>m.classList.remove('on'))")
            await p.evaluate("(()=>{const b=[...document.querySelectorAll('[data-wlv], #levels .wl:not(#bDuelHome):not(#bPrac), #levels button:not(#bDuelHome)')];b[0].click()})()");await p.clock.run_for(1500)
            try:
                o=await p.evaluate("__ev(%s)"%json.dumps(JS))
                for lv,v in o.items(): agg.setdefault(lv,[]).append(v)
            except Exception as e: print(day,'ERR',str(e)[:160])
            await c.close()
        for lv,v in agg.items():
            print(lv,'balls',v[0]['B'],'| random: wicket(s)',[x['randWicket'] for x in v],'% 3-star',[x['rand3star'] for x in v],'% avg balls',[x['randAvgBalls'] for x in v],'| same ball every time: 3-star',[x['sameBall3star'] for x in v],'% of the 72 choices, best',[x['sameBallBest'] for x in v])
        await br.close()
asyncio.run(main())
