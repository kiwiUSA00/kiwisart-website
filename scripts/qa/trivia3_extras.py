# Higher or Lower, Connect, Who Am I: first-run How to play, resume after a reload mid-level, Practice (no score sent),
# the Challenge button on the home screen, and a desktop-width look.
import sys,asyncio,json;sys.path.insert(0,'/tmp/sv');from lib import *
STEP={'higher':"(()=>{const S=__g.S,r=S.D.rounds[S.g.i];document.getElementById(r.ans===0?'hlA':'hlB').click()})()",
      'connect':"(()=>{const S=__g.S,p=S.D.puzzles[S.g.i];document.querySelectorAll('#cnOpts .cnopt')[p.ans].click()})()",
      'whoami':"(()=>{const S=__g.S,s=S.D.subjects[S.g.i];__g.pick(s.ans)})()"}
async def main():
    bad=0
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
        for g in ['higher','connect','whoami']:
            out={};posts=[];c,p=await newpage(br,g,out,(393,852))
            async def rpc(route):
                if route.request.method=='POST' and '_scores' in route.request.url: posts.append(1)
                await route.fulfill(status=201 if route.request.method=='POST' else 200,content_type='application/json',body='[]')
            await c.route('**/azdlmhgpjdasrcuoboia.supabase.co/**',rpc);await c.add_init_script("window.__fast=1")
            await p.goto('https://kiwisart.com/%s/'%g,wait_until='load');await p.wait_for_timeout(1500)
            home=await p.evaluate("({ch:!!([...document.querySelectorAll('#bDuelHome,.kh2ch')].find(e=>e.getClientRects().length)),prac:!!document.querySelector('.kh2prac'),lb:[...document.querySelectorAll('#bLb')].some(e=>e.getClientRects().length),about:document.querySelectorAll('.sa .sam li').length,copy:(document.querySelector('.kh2copy')||{}).textContent})")
            await p.evaluate("document.querySelectorAll('#levels .wl')[1].click()");await p.wait_for_timeout(700)
            how=await p.evaluate("(()=>{const m=document.getElementById('mHow');return m&&m.classList.contains('on')?m.querySelectorAll('li,.step').length:0})()")
            await p.screenshot(path='/tmp/h2/t3x_%s_how.png'%g);await dismiss(p);await p.wait_for_timeout(300)
            await p.evaluate(STEP[g]);await p.wait_for_timeout(400);await p.evaluate(STEP[g]);await p.wait_for_timeout(400)
            before=await p.evaluate("JSON.stringify([__g.S.g.i,__g.S.g.pts||__g.S.g.right])")
            await p.reload(wait_until='load');await p.wait_for_timeout(1500)
            back=await p.evaluate("(()=>{try{return JSON.stringify([__g.S.g.i,__g.S.g.pts||__g.S.g.right])}catch(e){return 'home'}})()")
            if back=='home':
                await p.evaluate("document.querySelectorAll('#levels .wl')[1].click()");await p.wait_for_timeout(600);back=await p.evaluate("JSON.stringify([__g.S.g.i,__g.S.g.pts||__g.S.g.right])")
            # practice
            await p.goto('https://kiwisart.com/%s/'%g,wait_until='load');await p.wait_for_timeout(1300);n0=len(posts)
            await p.evaluate("(document.getElementById('bPrac')||document.querySelector('.kh2prac')).click()");await p.wait_for_timeout(600)
            chip=await p.evaluate("document.getElementById('dayChip').textContent")
            for _ in range(22):
                if await p.evaluate("__g.ph")=='over': break
                await p.evaluate(STEP[g]);await p.wait_for_timeout(220)
            await p.wait_for_timeout(1600);win=await p.evaluate("(()=>{const m=document.getElementById('mWin');return m&&m.classList.contains('on')?document.getElementById('wBig').textContent:null})()")
            await p.screenshot(path='/tmp/h2/t3x_%s_win.png'%g)
            errs=[e for e in out.get('errs',[]) if e!='no anchor']
            ok=home['ch'] and home['prac'] and not home['lb'] and home['about']==6 and how>=4 and before==back and chip.startswith('Practice') and win and len(posts)==n0 and not errs
            bad+=0 if ok else 1
            print(g,'OK' if ok else 'PROBLEM',home,'| how steps',how,'| resume',before,'->',back,'| practice',chip,'finish',win,'sent',len(posts)-n0,'| errs',errs[:2])
            await c.close()
            out={};c,p=await newpage(br,g,out,(1280,800));await c.add_init_script("window.__fast=1;try{localStorage.setItem('%s-seenhow','true')}catch(e){}"%({'higher':'khigh1','connect':'kconn1','whoami':'kwho1'}[g]))
            await p.goto('https://kiwisart.com/%s/'%g,wait_until='load');await p.wait_for_timeout(1300);await p.screenshot(path='/tmp/h2/t3x_%s_deskhome.png'%g)
            await p.evaluate("document.querySelectorAll('#levels .wl')[3].click()");await p.wait_for_timeout(700)
            d=await p.evaluate("(()=>{const w=document.getElementById('g3wrap').getBoundingClientRect();return [Math.round(w.width),Math.round(w.height),document.documentElement.scrollWidth-innerWidth]})()")
            await p.screenshot(path='/tmp/h2/t3x_%s_desk.png'%g);print('   desktop card',d);bad+=1 if d[2]>0 or d[0]<260 else 0;await c.close()
        await br.close()
    print('PROBLEMS',bad)
asyncio.run(main())
