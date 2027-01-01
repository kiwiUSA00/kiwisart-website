# A fresh device that is linked to another one: the server says which levels were finished elsewhere today.
# Checks that game home screens, the hub's level dots and the daily set all show them as done.
import sys,asyncio,json;sys.path.insert(0,'/tmp/sv');from lib import *
ROWS=[('crowns','hard'),('crowns','medium'),('darts','medium'),('pyramid','medium'),('slideduel','medium'),('sticky','medium'),('tally','easy'),('tally','medium'),('tiles','medium')]
async def main():
    bad=0
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
        for linked in (True,False):
            out={};c,p=await newpage(br,'games',out)
            day=None
            async def rpc(route):
                nonlocal day
                if day is None: day=await p.evaluate("(()=>{const n=new Date();return Math.round((Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())-Date.UTC(2026,11,6))/864e5)})()")
                await route.fulfill(status=200,content_type='application/json',body=json.dumps([{'g':g,'day':day,'level':l} for g,l in ROWS] if linked else []))
            await c.route('**/rest/v1/rpc/my_done',rpc)
            await c.add_init_script("try{if(!localStorage.getItem('hd-pid'))localStorage.setItem('hd-pid',JSON.stringify('aabbccddeeff001122334455'))}catch(e){}")
            await p.goto('https://kiwisart.com/games/',wait_until='load');await p.wait_for_timeout(2500)
            dots=await p.evaluate("Object.fromEntries(['tally','crowns','darts','pyramid','slideduel','sticky','tiles','herd'].map(g=>[g,document.querySelectorAll('#'+g+'Lv i.done').length]))")
            sets=await p.evaluate("window.KD5?Object.fromEntries(KD5.SETS.map(s=>[s.id,KD5.state(s.id).n])):null")
            want={'tally':2,'crowns':2,'darts':1,'pyramid':1,'slideduel':1,'sticky':1,'tiles':1,'herd':0} if linked else {k:0 for k in ['tally','crowns','darts','pyramid','slideduel','sticky','tiles','herd']}
            ok=dots==want;bad+=0 if ok else 1
            print('linked' if linked else 'not linked','hub dots',dots,'OK' if ok else 'WRONG');print('  daily sets played',sets)
            if linked and not any(sets.values()): bad+=1;print('  daily sets did not pick up the other device')
            if not linked and any(sets.values()): bad+=1
            await p.screenshot(path='/tmp/h2/xdev_hub_%d.png'%linked)
            for g,n in [('tally',2),('crowns',2),('darts',1),('sticky',1),('herd',0),('timeline',0)]:
                await p.goto('https://kiwisart.com/%s/'%g,wait_until='load');await p.wait_for_timeout(1800)
                r=await p.evaluate("[document.querySelectorAll('.kh2box .kh2lv.kh2done').length,(document.querySelector('.kh2today')||{}).textContent,[...document.querySelectorAll('.kh2lv>span:first-child')].map(e=>e.getAttribute('data-kh2')).join(' | '),document.body.classList.contains('welcoming')]")
                w=n if linked else 0;ok=r[0]==w;bad+=0 if ok else 1
                print('  ',g,'done chips',r[0],'want',w,'OK' if ok else 'WRONG','|',r[1],'|',r[2])
                if g=='tally': await p.screenshot(path='/tmp/h2/xdev_tally_%d.png'%linked)
            if out.get('errs'): print('  page errors',out['errs'][:3])
            await c.close()
        await br.close()
    print('PROBLEMS',bad)
asyncio.run(main())
