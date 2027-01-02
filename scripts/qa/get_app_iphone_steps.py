# The Get app sheet on iPhone and iPad: the right steps for each browser and iOS version, the Copy link button, the switch
# between the two Safari layouts, and that the card fits with its buttons on screen.
import sys,asyncio;sys.path.insert(0,'/tmp/sv');from lib import *
UA={
 'Safari iOS 26':('Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1',(393,760),'new'),
 'Safari iOS 18':('Mozilla/5.0 (iPhone; CPU iPhone OS 18_3 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.3 Mobile/15E148 Safari/604.1',(393,760),'old'),
 'Safari iOS 16 small phone':('Mozilla/5.0 (iPhone; CPU iPhone OS 16_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1',(320,520),'old'),
 'Safari iPadOS 26':('Mozilla/5.0 (iPad; CPU OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1',(820,1100),'new'),
 'Chrome on iPhone':('Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/143.0.0.0 Mobile/15E148 Safari/604.1',(393,760),'other'),
 'Instagram in-app':('Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/22G86 Instagram 410.0.0.0 (iPhone16,2; iOS 18_6; en_US; scale=3.00)',(393,760),'inapp'),
 'Facebook in-app':('Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/21F90 [FBAN/FBIOS;FBAV/470.0.0;FBDV/iPhone15,3]',(393,760),'inapp'),
}
async def main():
    bad=0
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
        for name,(ua,vp,want) in UA.items():
            out={};c,p=await newpage(br,'games',out,vp)
            await c.add_init_script("Object.defineProperty(navigator,'userAgent',{get:()=>%r});Object.defineProperty(navigator,'platform',{get:()=>'iPhone'});"%ua)
            await p.goto('https://kiwisart.com/games/',wait_until='load');await p.wait_for_timeout(1800)
            vis=await p.evaluate("(()=>{const b=document.getElementById('bInstall');return !b.hidden&&b.getClientRects().length>0})()")
            await p.evaluate("document.getElementById('bInstall').scrollIntoView({block:'center'})");await p.click('#bInstall');await p.wait_for_timeout(500)
            r=await p.evaluate("""(()=>{const s=document.getElementById('appSheet'),c=s.querySelector('.appcard').getBoundingClientRect(),ar=document.getElementById('appArrow'),a=ar.hidden?null:ar.getBoundingClientRect(),btn=[...s.querySelectorAll('.appbtns .btn')].filter(e=>!e.hidden).map(e=>{const q=e.getBoundingClientRect();return [e.textContent,Math.round(q.height),q.bottom<=innerHeight+1&&q.top>=0]});
              return {open:!s.hidden,way:__kaApp.way(),lead:document.getElementById('appLead').textContent,steps:[...document.querySelectorAll('#appSteps li')].map(l=>l.textContent.trim()),note:document.getElementById('appNote').textContent.slice(0,60),btn,cardIn:c.top>=0&&c.bottom<=innerHeight+1&&c.left>=0&&c.right<=innerWidth+1,arrow:a?[ar.className,Math.round(a.left),Math.round(a.top),Math.round(a.bottom)]:null,overlap:a?!(a.right<c.left||a.left>c.right||a.bottom<c.top||a.top>c.bottom):false,over:document.documentElement.scrollWidth-innerWidth}})()""")
            await p.screenshot(path='/tmp/h2/getapp_%s.png'%name.replace(' ','_'))
            sw=None
            if want in('new','old'):
                await p.click('#appAlt');await p.wait_for_timeout(200);sw=await p.evaluate("[__kaApp.way(),document.querySelector('#appSteps li').textContent.trim()]")
            if want in('other','inapp'):
                await p.click('#appCopy');await p.wait_for_timeout(300);sw=await p.evaluate("document.getElementById('appCopy').textContent")
            await p.click('#appClose');closed=await p.evaluate("document.getElementById('appSheet').hidden")
            errs=[e for e in out.get('errs',[]) if e!='no anchor']
            ok=vis and r['open'] and r['way']==want and r['cardIn'] and not r['overlap'] and r['over']<=0 and all(b[1]>=40 and b[2] for b in r['btn']) and closed and not errs and len(r['steps'])>=3
            if want in('new','old'): ok=ok and sw[0]!=want
            bad+=0 if ok else 1
            print(name,'OK' if ok else 'PROBLEM','| way',r['way'],'|',r['lead']);[print('     %d. %s'%(i+1,x)) for i,x in enumerate(r['steps'])];print('     buttons',r['btn'],'| arrow',r['arrow'],'| card on screen',r['cardIn'],'| after switch/copy:',sw,'| errs',errs[:2])
            await c.close()
        # Android / desktop: the sheet must never open; the button stays hidden until the browser offers install
        out={};c,p=await newpage(br,'games',out,(393,760));await p.goto('https://kiwisart.com/games/',wait_until='load');await p.wait_for_timeout(1500)
        h=await p.evaluate("document.getElementById('bInstall').hidden");print('Not an iPhone: Get app hidden until the browser offers install:',h);bad+=0 if h else 1
        r=await p.evaluate("(async()=>{let called=0;const e=new Event('beforeinstallprompt');e.prompt=()=>{called++};e.userChoice=Promise.resolve({outcome:'dismissed'});dispatchEvent(e);const b=document.getElementById('bInstall');const shown=!b.hidden;b.click();await new Promise(r=>setTimeout(r,200));return [shown,called,document.getElementById('appSheet').hidden]})()")
        print('Android-style install offer: button shown, real dialog asked for, no sheet:',r);bad+=0 if r==[True,1,True] else 1
        await br.close()
    print('PROBLEMS',bad)
asyncio.run(main())
