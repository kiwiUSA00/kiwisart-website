import sys,asyncio,json;sys.path.insert(0,'/tmp/sv');from lib import *
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
        for lvi in range(4):
            out={};c,p=await newpage(br,'wordfall',out)
            await p.goto('https://kiwisart.com/wordfall/');await p.wait_for_timeout(1500);await dismiss(p)
            await openlevel(p,lvi);await p.wait_for_timeout(1200);await dismiss(p);await p.wait_for_timeout(500)
            r=await p.evaluate("""(async()=>{const g=window.__g,W=ms=>new Promise(r=>setTimeout(r,ms));const S=g.S;S.lesson=null;const D=S.D;
              const plan=[['c',0],['a',1],['t',2], ['l',4],['w',4],['o',4], ['t',0],['a',1],['c',2], ['c',5],['a',5],['t',5], ['d',3],['e',3],['n',0]];
              const rest=D.seq.slice(S.g.idx+plan.length);D.seq=D.seq.slice(0,S.g.idx).concat(plan.map(x=>x[0]),rest);const log=[];
              for(const [ch,col] of plan){let t=0;while(t++<60){const before=S.g.idx;await g.drop(col);await W(350);if(S.g.idx>before)break;}log.push(ch+col+':'+S.g.score);await W(700);}
              return {lv:S.lv,H:D.H,score:S.g.score,words:S.g.words.slice(),left:S.g.g.map(c=>c.join('')),log:log.join(' '),chips:(document.querySelector('.wfwords')||{}).innerText||''};})()""")
            exp_words=['cat','owl','ten'] if False else None
            print(lvi,json.dumps(r),out.get('errs'));await c.close()
        await br.close()
asyncio.run(main())
