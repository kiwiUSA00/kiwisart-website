# The Tally & LineUp row is gone: those games lead the Number and Word sections, and LineUp Levels has a card in Word.
import sys,asyncio;sys.path.insert(0,'/tmp/sv');from lib import *
async def main():
    bad=0
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
        for w in (393,320,1280):
            out={};c,p=await newpage(br,'games',out,(w,852));await p.goto('https://kiwisart.com/games/',wait_until='load');await p.wait_for_timeout(2500)
            r=await p.evaluate("""(()=>{const vis=e=>e.getClientRects().length>0,sec=id=>{const h=document.getElementById(id);return h?h.closest('section'):null},first=id=>[...sec(id).querySelectorAll('a.game')].filter(vis).slice(0,5).map(a=>a.querySelector('h3').textContent);
              return {fam:!!document.querySelector('.shelfsec.fam'),famText:[...document.querySelectorAll('h2')].some(h=>/Tally & LineUp|family/.test(h.textContent)&&vis(h)),num:first('secNum'),word:first('secWord'),heads:[...document.querySelectorAll('.shelfsec h2')].filter(vis).map(h=>h.textContent.trim()).slice(0,8),over:document.documentElement.scrollWidth-innerWidth,see:[...document.querySelectorAll('.seeall')].filter(vis).map(e=>e.textContent.trim()).slice(0,3)}})()""")
            ok=not r['fam'] and not r['famText'] and r['num'][:4]==['Tally','Tally Stack','Tally Slide','Tally Duel'] and r['word'][:4]==['LineUp','LineUp Run','LineUp Duel','LineUp Levels'] and r['over']<=0
            bad+=0 if ok else 1;print(w,'OK' if ok else 'WRONG',r)
            # search, a filter, and the Levels card link
            await p.fill('input[type=search],#q','levels');await p.wait_for_timeout(500)
            hit=await p.evaluate("[...document.querySelectorAll('a.game')].filter(a=>a.getClientRects().length).map(a=>a.querySelector('h3').textContent).slice(0,4)")
            href=await p.evaluate("document.querySelector('a.game.lulevels').getAttribute('href')")
            print('   search levels ->',hit,'| link',href,'| errors',[e for e in out.get('errs',[]) if e!='no anchor'][:3])
            if [e for e in out.get('errs',[]) if e!='no anchor']: bad+=1
            await p.fill('input[type=search],#q','');await p.wait_for_timeout(300);await p.evaluate("window.scrollTo(0,document.getElementById('secNum').getBoundingClientRect().top+scrollY-80)");await p.wait_for_timeout(300);await p.screenshot(path='/tmp/h2/fam_%d.png'%w);await c.close()
        await br.close()
    print('PROBLEMS',bad)
asyncio.run(main())
