# Higher or Lower, Connect, Who Am I: open every level at two phone widths, check nothing is cut off, play to a finish
# (some right, some wrong), check the finish card, that a score is sent, and that home then shows the level as done.
import sys,asyncio,json,os;sys.path.insert(0,'/tmp/sv');from lib import *
PLAY={
 'higher':"""async()=>{const g=__g;let n=0;while(__g.ph!=='over'&&n++<40){if(__g.ph==='play'){const S=g.S,r=S.D.rounds[S.g.i];document.getElementById((n%4===0?1-r.ans:r.ans)===0?'hlA':'hlB').click();}await new Promise(r=>setTimeout(r,60));}return __g.S.sv&&__g.S.sv.total}""",
 'connect':"""async()=>{let n=0;while(__g.ph!=='over'&&n++<80){if(__g.ph==='play'){const S=__g.S,p=S.D.puzzles[S.g.i];if(S.g.i%2===1&&S.g.shown<3){document.getElementById('cnMore').click();}else{const o=S.g.i===2?(p.ans+1)%p.opts.length:p.ans;document.querySelectorAll('#cnOpts .cnopt')[o].click();}}await new Promise(r=>setTimeout(r,60));}return __g.S.sv&&__g.S.sv.total}""",
 'whoami':"""async()=>{let n=0,wrong=0;while(__g.ph!=='over'&&n++<120){if(__g.ph==='play'){const S=__g.S,s=S.D.subjects[S.g.i],type=!S.D.C.o;if(S.g.i===1&&S.g.shown<2){document.getElementById('whMore').click();}else if(S.g.i===2&&!wrong){wrong=1;if(type){const inp=document.getElementById('whIn'),bad=__g.WH.NAMES.find(x=>x!==s.ans);inp.value=bad.slice(0,6);inp.dispatchEvent(new Event('input'));await new Promise(r=>setTimeout(r,30));[...document.querySelectorAll('.whs')].find(b=>b.dataset.o!==s.ans).click();}else [...document.querySelectorAll('#whOpts .cnopt')].find(b=>b.dataset.o!==s.ans).click();}
   else if(type){const inp=document.getElementById('whIn');inp.value=s.ans.replace(/^The /,'').slice(0,5);inp.dispatchEvent(new Event('input'));await new Promise(r=>setTimeout(r,30));const b=[...document.querySelectorAll('.whs')].find(b=>b.dataset.o===s.ans);if(!b)return 'NO SUGGESTION for '+s.ans;b.click();}else [...document.querySelectorAll('#whOpts .cnopt')].find(b=>b.dataset.o===s.ans).click();}await new Promise(r=>setTimeout(r,60));}return __g.S.sv&&__g.S.sv.total}"""}
FIT="""(()=>{const w=document.getElementById('g3wrap').getBoundingClientRect(),bad=[];document.querySelectorAll('#g3wrap button:not([hidden]):not(#g3snd):not(.g3snd),#g3wrap .cnclue,#g3wrap .whclue,#g3wrap .hlq,#g3wrap input').forEach(e=>{if(!e.getClientRects().length)return;const r=e.getBoundingClientRect();if(r.right>w.right+1||r.left<w.left-1||r.bottom>w.bottom+1)bad.push((e.className||e.id)+' '+Math.round(r.bottom-w.bottom));if(e.tagName==='BUTTON'&&r.height<38&&!/snd/.test(e.className+e.id))bad.push('small '+(e.className||e.id)+' '+Math.round(r.height));if(e.scrollWidth>e.clientWidth+2||(e.tagName!=='INPUT'&&e.scrollHeight>e.clientHeight+3))bad.push('clipped text '+(e.textContent||'').slice(0,24));});
 const sc=document.querySelector('#cnOpts,#whOpts');if(sc&&sc.scrollHeight>sc.clientHeight+2)bad.push('answers scroll');return {bad,over:document.documentElement.scrollWidth-innerWidth,scroll:sc&&sc.scrollHeight>sc.clientHeight+2,wrap:[Math.round(w.width),Math.round(w.height)],pageH:document.documentElement.scrollHeight,vh:innerHeight}})()"""
async def main():
    bad=0;games=sys.argv[1:] or ['higher','connect','whoami']
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
        for g in games:
            for vp in ((393,852),(320,568)):
                for li,lv in enumerate(['easy','medium','hard','insane']):
                    out={};posts=[];c,p=await newpage(br,g,out,vp)
                    async def rpc(route):
                        u=route.request.url
                        if route.request.method=='POST' and '_scores' in u: posts.append(u.split('/')[-1].split('?')[0])
                        await route.fulfill(status=201 if route.request.method=='POST' else 200,content_type='application/json',body='[]')
                    await c.route('**/azdlmhgpjdasrcuoboia.supabase.co/**',rpc)
                    await c.add_init_script("window.__fast=1;try{localStorage.setItem('%s',JSON.stringify(true))}catch(e){}"%({'higher':'khigh1-seenhow','connect':'kconn1-seenhow','whoami':'kwho1-seenhow'}[g]))
                    await p.goto('https://kiwisart.com/%s/'%g,wait_until='load');await p.wait_for_timeout(1500)
                    chips=await p.evaluate("[...document.querySelectorAll('.kh2box .kh2lv')].length")
                    await p.evaluate("document.querySelectorAll('#levels .wl')[%d].click()"%li);await p.wait_for_timeout(700)
                    if g!='higher' and lv in('hard','insane') and g=='connect': await p.evaluate("document.getElementById('cnMore').click();document.getElementById('cnMore').click();document.getElementById('cnMore').click()")
                    if g=='whoami':
                        await p.evaluate("(()=>{const S=__g.S;for(let i=1;i<S.D.C.c;i++)document.getElementById('whMore').click()})()")
                        if lv in('hard','insane'): await p.evaluate("(()=>{const i=document.getElementById('whIn');i.value='ma';i.dispatchEvent(new Event('input'))})()")
                    await p.wait_for_timeout(250);f=await p.evaluate(FIT);await p.screenshot(path='/tmp/h2/t3_%s_%d_%s.png'%(g,vp[0],lv))
                    # restart the level clean, then play
                    await p.evaluate("(()=>{for(const k of Object.keys(localStorage))if(/^(khigh1|kconn1|kwho1)-\\d/.test(k))localStorage.removeItem(k)})()");await p.reload(wait_until='load');await p.wait_for_timeout(1200)
                    await p.evaluate("document.querySelectorAll('#levels .wl')[%d].click()"%li);await p.wait_for_timeout(500)
                    tot=await p.evaluate(PLAY[g]);await p.wait_for_timeout(1800)
                    win=await p.evaluate("(()=>{const m=document.getElementById('mWin');return m&&m.classList.contains('on')?[document.getElementById('wTitle').textContent,document.getElementById('wBig').textContent,document.getElementById('wBadge').textContent]:null})()")
                    await p.wait_for_timeout(1500)
                    await p.goto('https://kiwisart.com/%s/'%g,wait_until='load');await p.wait_for_timeout(1300)
                    home=await p.evaluate("[...document.querySelectorAll('.kh2box .kh2lv')].map(e=>e.classList.contains('kh2done')?e.querySelector('span').getAttribute('data-kh2'):'-')")
                    errs=[e for e in out.get('errs',[]) if e!='no anchor']
                    ok=chips==4 and not f['bad'] and f['over']<=0 and isinstance(tot,(int,float)) and win and home[li]!='-' and not errs and len(posts)>=1
                    bad+=0 if ok else 1
                    print(g,vp[0],lv,'OK' if ok else 'PROBLEM','| fit',f['bad'][:4],'scroll' if f['scroll'] else '','card',f['wrap'],'| total',tot,'| finish',win,'| home',home,'| posted',posts[:2],'| errs',errs[:2],'| 404',out.get('bad',[])[:3])
                    await c.close()
        await br.close()
    print('PROBLEMS',bad)
asyncio.run(main())
