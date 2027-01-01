# Navigation keeps your place: set pill scrolls up to the daily card; hub scroll/sections/rows come back after Back and after All games; a game reopens the level you were in after Back or reload.
import sys,asyncio,json,os;sys.path.insert(0,'/tmp/sv');from lib import *
HUBSTATE="""(()=>({y:Math.round(scrollY),sportsOpen:document.querySelector('.shelfsec[aria-labelledby="secSport"]').classList.contains('open'),row:Math.round(document.getElementById('newRow').scrollLeft),f:window.kaHubF&&window.kaHubF(),set:(document.querySelector('#todayCard .d5ttl b')||{}).textContent}))()"""
async def main():
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS);bad=0
        def rep(name,ok,info):
            nonlocal bad;bad+=0 if ok else 1;print('ok ' if ok else 'BAD',name,json.dumps(info)[:330],flush=True)
        for w in (() if os.environ.get('GAMESONLY') else (393,320)):
            out={};c,p=await newpage(br,'games',out,vp=(w,800));await p.goto('https://kiwisart.com/games/',wait_until='load');await p.wait_for_timeout(3000)
            # A: set pill
            await p.evaluate("document.getElementById('secSport').scrollIntoView()");await p.wait_for_timeout(300);y0=await p.evaluate("scrollY")
            await p.evaluate("[...document.querySelectorAll('.setpill')].find(x=>/^Sports 5/.test(x.textContent)).click()");await p.wait_for_timeout(1500)
            a=await p.evaluate("({top:Math.round(document.getElementById('todayCard').getBoundingClientRect().top),set:(document.querySelector('#todayCard .d5ttl b')||{}).textContent,y:Math.round(scrollY)})");a['from']=y0
            rep('%d set pill scrolls to the daily card'%w,y0>600 and abs(a['top']-10)<=14 and a['set'].startswith('Sports 5'),a)
            # B: leave from deep in the page, come back
            await p.evaluate("(()=>{const s=document.querySelector('.shelfsec[aria-labelledby=\"secSport\"]');s.querySelector('.seeall').click();document.getElementById('secArcade').scrollIntoView();document.getElementById('newRow').scrollLeft=180;})()");await p.wait_for_timeout(500)
            before=await p.evaluate(HUBSTATE)
            await p.evaluate("document.querySelector('a.game.siege').click()");await p.wait_for_load_state('load');await p.wait_for_timeout(2500)
            at=await p.evaluate("location.pathname")
            await p.go_back(wait_until='load');await p.wait_for_timeout(3500);back=await p.evaluate(HUBSTATE)
            same=lambda x:abs(x['y']-before['y'])<=12 and x['sportsOpen'] and abs(x['row']-before['row'])<=12 and x['set']==before['set']
            rep('%d Back from a game restores the hub'%w,at=='/siege/' and before['y']>800 and same(back),{'before':before,'back':back})
            # All games pill from the game (a fresh navigation)
            await p.evaluate("document.querySelector('a.game.siege').click()");await p.wait_for_load_state('load');await p.wait_for_timeout(3000)
            await p.evaluate("(document.querySelector('.kh2top a')||document.querySelector('a.kaMorePill')).click()");await p.wait_for_load_state('load');await p.wait_for_timeout(3800);allg=await p.evaluate(HUBSTATE)
            rep('%d All games from the game restores the hub'%w,same(allg),{'allgames':allg,'type':await p.evaluate("performance.getEntriesByType('navigation')[0].type")})
            # a plain new visit starts at the top
            await p.goto('https://kiwisart.com/games/',wait_until='load');await p.wait_for_timeout(2500);fresh=await p.evaluate(HUBSTATE)
            rep('%d plain visit starts at the top'%w,fresh['y']<5 and not fresh['sportsOpen'],fresh)
            await c.close()
        # C: games reopen the level you were in
        for g in sys.argv[1:]:
            out={};c,p=await newpage(br,g,out);await p.goto('https://kiwisart.com/%s/'%g,wait_until='load');await p.wait_for_timeout(2500)
            n=await p.evaluate("document.querySelectorAll('.kh2box .kh2lv').length");idx=1 if n>1 else 0
            await p.evaluate("document.querySelectorAll('.kh2box .kh2lv')[%d].click()"%idx);await p.wait_for_timeout(1500);await dismiss(p);await p.wait_for_timeout(400)
            inplay="(()=>!document.body.classList.contains('welcoming'))()"
            a0=await p.evaluate(inplay)
            await p.reload(wait_until='load');await p.wait_for_timeout(4500);a1=await p.evaluate(inplay)
            await p.goto('https://kiwisart.com/games/',wait_until='load');await p.wait_for_timeout(1200);await p.go_back(wait_until='load');await p.wait_for_timeout(4500);a2=await p.evaluate(inplay)
            await p.goto('https://kiwisart.com/%s/'%g,wait_until='load');await p.wait_for_timeout(3000);a3=await p.evaluate(inplay)
            rep('%s level reopens after reload and Back, not on a new visit'%g,a0 and a1 and a2 and not a3 and not out.get('errs'),{'opened':a0,'reload':a1,'back':a2,'newVisit':a3,'errs':out.get('errs')})
            await c.close()
        print('PROBLEMS',bad);await br.close()
asyncio.run(main())
