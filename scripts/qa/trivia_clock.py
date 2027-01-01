# The clock on Connect and Higher or Lower: it runs during play, stops while the page is hidden, and the time shows on the finish card, home and share text.
import sys,asyncio;sys.path.insert(0,'/tmp/sv');from lib import *
async def main():
    bad=0
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
        for G_,vp in [(g,v) for g in ('connect','higher') for v in ((393,852),(320,568))]:
            out={};sent=[];c,p=await newpage(br,G_,out,vp);PRE={'connect':'kconn1','higher':'khigh1'}[G_]
            async def rpc(route):
                if route.request.method=='POST' and (G_+'_scores') in route.request.url: sent.append(route.request.post_data)
                await route.fulfill(status=201 if route.request.method=='POST' else 200,content_type='application/json',body='[]')
            await c.route('**/azdlmhgpjdasrcuoboia.supabase.co/**',rpc);await c.add_init_script("try{localStorage.setItem('%s-seenhow','true')"%PRE+"}catch(e){}")
            await p.goto('https://kiwisart.com/%s/'%G_,wait_until='load');await p.wait_for_timeout(1300)
            await p.evaluate("document.querySelectorAll('#levels .wl')[3].click()");await p.wait_for_timeout(3300)
            t1=await p.evaluate("document.getElementById('gTime').textContent")
            bar=await p.evaluate("(()=>{const b=document.getElementById('bar').getBoundingClientRect(),m=[...document.querySelectorAll('#bar .meter')].map(e=>e.getBoundingClientRect());return {over:document.documentElement.scrollWidth-innerWidth,rows:new Set(m.map(r=>Math.round(r.top))).size,inside:m.every(r=>r.left>=-1&&r.right<=innerWidth+1),n:m.length}})()")
            await p.screenshot(path='/tmp/h2/clock_%s_%d.png'%(G_,vp[0]))
            # hidden for 3 s: the clock must not move
            await p.evaluate("Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))");a=await p.evaluate("__g.S.t");await p.wait_for_timeout(3000)
            await p.evaluate("Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'))");await p.wait_for_timeout(700)
            t2=await p.evaluate("document.getElementById('gTime').textContent")
            sec=lambda s:int(s.split(':')[0])*60+int(s.split(':')[1])
            await p.evaluate("window.__fast=1");
            for _ in range(20):
                if await p.evaluate("__g.ph")=='over': break
                await p.evaluate("(()=>{const S=__g.S;if(S.D.puzzles){const q=S.D.puzzles[S.g.i];document.querySelectorAll('#cnOpts .cnopt')[q.ans].click()}else{const r=S.D.rounds[S.g.i];document.getElementById(r.ans===0?'hlA':'hlB').click()}})()");await p.wait_for_timeout(300)
            await p.wait_for_timeout(2200)
            fin=await p.evaluate("({stats:[...document.querySelectorAll('#wStats .cstat')].map(e=>e.textContent),note:document.getElementById('wNote').textContent,t:document.getElementById('gTime').textContent,secs:__g.S.sv.secs,head:(document.getElementById('cnNo')||document.getElementById('hlQ')).textContent})");await p.screenshot(path='/tmp/h2/clock_fin_%s_%d.png'%(G_,vp[0]))
            await p.wait_for_timeout(2500);t3=await p.evaluate("document.getElementById('gTime').textContent")
            await p.goto('https://kiwisart.com/%s/'%G_,wait_until='load');await p.wait_for_timeout(1300)
            home=await p.evaluate("[...document.querySelectorAll('.kh2box .kh2lv')].map(e=>e.querySelector('span').getAttribute('data-kh2'))[3]")
            ok=sec(t1)>=2 and sec(t2)-sec(t1)<=2 and bar['over']<=0 and bar['rows']==1 and bar['inside'] and bar['n']==4 and any('Time' in x for x in fin['stats']) and fin['t']==t3 and sent and '"secs":' in sent[0]  # a finish faster than the server's minimum is sent as that minimum
            bad+=0 if ok else 1
            print(G_,vp[0],'OK' if ok else 'PROBLEM','clock after 3s',t1,'| after 3s hidden',t2,'| bar',bar,'| finish',fin,'| 2.5s later',t3,'| home chip',home,'| sent',(sent or [''])[0][:120],'| errs',[e for e in out.get('errs',[]) if e!='no anchor'][:2])
            await c.close()
        await br.close()
    print('PROBLEMS',bad)
asyncio.run(main())
