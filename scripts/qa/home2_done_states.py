import sys,asyncio;sys.path.insert(0,'/tmp/sv');from lib import *
SIM="""(n)=>{const lv=[...document.querySelectorAll('.kh2box .kh2lv')];const subs=['Finished in 1:12','Finished in 3:48 · 2 hints','Revealed','Finished in 12:05'];lv.slice(0,n).forEach((e,i)=>{const g=e.querySelector('.go');if(g){g.className='tick';g.textContent='✓';}const s=e.querySelector('small');if(s)s.textContent=subs[i%4];});}"""
async def main():
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS);k=0
        for g,n,w in [('herd',2,393),('herd',4,393),('tally',4,320),('timeline',2,320)]:
            out={};c,p=await newpage(br,g,out);await p.set_viewport_size({'width':w,'height':700});await p.goto('https://kiwisart.com/%s/'%g,wait_until='load');await p.wait_for_timeout(1800)
            await p.evaluate(SIM,n);await p.wait_for_timeout(500)
            print(g,n,await p.evaluate("[document.querySelector('.kh2today').textContent,(document.querySelector('.kh2all')||{}).textContent,[...document.querySelectorAll('.kh2lv>span:first-child')].map(e=>e.dataset.kh2),document.querySelectorAll('.kh2next').length,document.documentElement.scrollWidth-innerWidth]"))
            await p.screenshot(path='/tmp/h2/done%d.png'%k);k+=1;await c.close()
        await br.close()
asyncio.run(main())
