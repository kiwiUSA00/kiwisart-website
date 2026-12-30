import sys,asyncio,json;sys.path.insert(0,'/tmp/sv');from lib import *
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
        for lvi,vp in ((0,(393,852)),(1,(320,568)),(3,(393,852))):
            out={};c,p=await newpage(br,'toss',out,vp)
            await p.goto('https://kiwisart.com/toss/');await p.wait_for_timeout(1500)
            how=await p.evaluate("(()=>{const m=document.getElementById('mHow');if(!m)return null;const t=m.innerText;const li=[...m.querySelectorAll('.hs li,.hk span')].filter(e=>e.getClientRects().length);return {gust:/gusts/.test(t),chip:/Same breeze and gusts/.test(t),wide:li.filter(e=>e.getBoundingClientRect().right>innerWidth+1||e.scrollWidth>e.clientWidth+2).length,open:m.classList.contains('on'),btn:(()=>{const b=[...m.querySelectorAll('button')].find(x=>/got it/i.test(x.innerText));return b?Math.round(b.getBoundingClientRect().bottom)<=innerHeight:null})()}})()")
            await dismiss(p);await openlevel(p,lvi);await p.wait_for_timeout(1200);await dismiss(p)
            msgs=[];seen=set()
            for k in range(46):
                r=await p.evaluate("(()=>{const g=window.__g;const S=g.S;const m=document.getElementById('msg').innerText;const o={ph:g.ph,m,km:S.km,kr:S.kr,e:S.e,flag:+(g.X.flagK||0).toFixed(2)+'@'+Math.round((g.X.flagA||0)*57),st:S.st};if(g.ph==='aim'){o.gust=g.TO?null:null;}return o})()")
                key=(r['e'],r['km'],r['kr'],r['ph'])
                if r['ph']=='aim' and key not in seen:
                    seen.add(key);msgs.append((r['m'][-60:],r['flag']));await p.evaluate("window.__g.toss()")
                if r['st']!='play' or len(msgs)>=6: break
                await p.wait_for_timeout(900)
            print('level',lvi,vp,'how-to',how,'\n   my turns:',msgs,'errs',out.get('errs'))
            await c.close()
        await br.close()
asyncio.run(main())
