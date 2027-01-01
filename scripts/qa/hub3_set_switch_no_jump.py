# Switching daily sets must not flash the old card layout or move the page: sample the card on every animation frame around a tab tap.
import sys,asyncio,json,os;sys.path.insert(0,'/tmp/sv');from lib import *
async def main():
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS);bad=0
        for w in (393,320,1280):
            out={};c,p=await newpage(br,'games',out,vp=(w,900));await p.goto('https://kiwisart.com/games/',wait_until='load');await p.wait_for_timeout(3000)
            r=await p.evaluate("""async()=>{const tc=document.getElementById('todayCard'),below=document.getElementById('chFriend');const log=[];let on=true;
              const tick=()=>{if(!on)return;const d=tc.querySelector('.d5');log.push([!!tc.querySelector('.d5top .d5go')||!!tc.querySelector('.d5.all'),!!tc.querySelector('.d5ttl .lab'),Math.round(below.getBoundingClientRect().top),Math.round(scrollY)]);requestAnimationFrame(tick)};requestAnimationFrame(tick);
              const ids=['w5','t5','s5','a5','c5','b5','d5','w5','d5'];for(const id of ids){await new Promise(r=>setTimeout(r,120));tc.querySelector('.d5tab[data-set="'+id+'"]').click();}
              await new Promise(r=>setTimeout(r,300));on=false;const tops=[...new Set(log.map(x=>x[2]))],ys=[...new Set(log.map(x=>x[3]))];
              return {frames:log.length,unstyled:log.filter(x=>!x[0]||!x[1]).length,tops,ys,name:(tc.querySelector('.d5ttl b')||{}).textContent}}""")
            ok=r['frames']>20 and r['unstyled']==0 and len(r['tops'])==1 and len(r['ys'])==1;bad+=0 if ok else 1;print('ok ' if ok else 'BAD',w,json.dumps(r),out.get('errs') or '');await c.close()
        print('PROBLEMS',bad);await br.close()
asyncio.run(main())
