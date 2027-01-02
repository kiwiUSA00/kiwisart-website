# Fixes from play-test feedback (Jan 2 2027):
#  1 Higher or Lower and Connect: the clock does not run while How to play is open on a first visit
#  2 dark mode: the winning tile in Higher or Lower and Ballpark's delete/clear keys have dark text on their light backgrounds
#  3 Outlier: an answer that is not on the list costs no time; one that is on the list but does not fit still costs 3 seconds
#  4 Globe on a computer: bigger Earth, nothing scrolls, and a click still drops a pin
import sys,asyncio,re;sys.path.insert(0,'/tmp/sv');from lib import *
bad=[]
def chk(ok,what,detail=''):
    print(' ','OK ' if ok else 'BAD',what,detail)
    if not ok: bad.append(what)
lum=lambda c:(lambda v:0.299*v[0]+0.587*v[1]+0.114*v[2])([int(x) for x in re.findall(r'\d+',c)[:3]])
async def page(br,g,vp,scheme='dark'):
    out={};c,p=await newpage(br,g,out,vp);await p.emulate_media(color_scheme=scheme)
    await c.route('**/azdlmhgpjdasrcuoboia.supabase.co/**',lambda r:r.fulfill(status=200,content_type='application/json',body='[]'))
    await p.goto('https://kiwisart.com/%s/'%g,wait_until='load');await p.wait_for_timeout(700);return c,p,out
async def main():
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
        for g in ['higher','connect']:
            c,p,out=await page(br,g,(393,852));await p.evaluate("document.querySelectorAll('#levels .wl')[2].click()");await p.wait_for_timeout(500)
            how=await p.evaluate("!!document.querySelector('.modal.on')");await p.wait_for_timeout(4200);t1=await p.evaluate("document.getElementById('gTime').textContent")
            await dismiss(p);await p.wait_for_timeout(2400);t2=await p.evaluate("document.getElementById('gTime').textContent")
            chk(how and t1=='0:00',g+': clock waits under How to play','(after 4s: %s)'%t1);chk(t2 in('0:02','0:03'),g+': clock runs once it is closed','(2.4s later: %s)'%t2)
            if g=='higher':
                await p.evaluate("document.getElementById('hlA').click()");await p.wait_for_timeout(1300)
                r=await p.evaluate("[...document.querySelectorAll('.hlt')].map(b=>[b.className,getComputedStyle(b).backgroundColor,getComputedStyle(b.querySelector('b')).color,getComputedStyle(b.querySelector('i')).color])")
                for cl,bg,tc,ic in r: chk(lum(bg)-lum(tc)>110 and lum(bg)-lum(ic)>110,'higher dark mode: text readable on "%s"'%cl,'bg %s text %s'%(bg,tc))
                chk(len(r)==2 and any(' hi' in x[0] for x in r),'higher: answer still on screen 1.3s after a pick')
            chk(not [e for e in out.get('errs',[]) if e!='no anchor'],g+': no script errors');await c.close()
        c,p,out=await page(br,'ballpark',(393,852));await p.evaluate("document.querySelectorAll('#levels .wl')[0].click()");await p.wait_for_timeout(500);await dismiss(p);await p.wait_for_timeout(300)
        r=await p.evaluate("[...document.querySelectorAll('.bpkeys button')].filter(b=>b.dataset.k==='⌫'||b.dataset.k==='C').map(b=>[b.dataset.k,getComputedStyle(b).backgroundColor,getComputedStyle(b).color])")
        chk(len(r)==2 and all(lum(bg)-lum(tc)>110 for k,bg,tc in r),'ballpark dark mode: delete and clear keys readable',str(r));await c.close()
        c,p,out=await page(br,'outlier',(393,852));await p.evaluate("document.querySelectorAll('#levels .wl')[0].click()");await p.wait_for_timeout(500);await dismiss(p);await p.wait_for_timeout(300)
        await p.evaluate("(document.querySelector('#olReady button')||document.getElementById('olGo')).click()");await p.wait_for_timeout(600)
        sec=lambda t:int(t.split(':')[0])*60+int(t.split(':')[1])
        a=sec(await p.evaluate("document.getElementById('olTime').textContent"));await p.fill('#olIn','zzqqxv');await p.keyboard.press('Enter');await p.wait_for_timeout(500)
        b=sec(await p.evaluate("document.getElementById('olTime').textContent"));fbt=await p.evaluate("document.getElementById('olFb').textContent")
        chk(a-b<=1 and 'No time lost' in fbt,'outlier: unknown answer costs no time','(%d -> %d) "%s"'%(a,b,fbt))
        await c.close()
        for vp in [(1440,900),(1920,1080),(1280,720)]:
            c,p,out=await page(br,'globe',vp);await p.evaluate("document.querySelectorAll('#levels .wl')[0].click()");await p.wait_for_timeout(600);await dismiss(p);await p.wait_for_timeout(2500)
            r=await p.evaluate("(()=>{const b=document.getElementById('cv').getBoundingClientRect();return [Math.round(b.width),document.documentElement.scrollHeight,innerHeight,b.left+b.width/2,b.top+b.height/2]})()")
            chk(r[1]<=r[2]+1,'globe %dx%d: nothing scrolls'%vp,'canvas %d wide'%r[0])
            if vp[1]>=900: chk(r[0]>=480,'globe %dx%d: Earth bigger than the old 416'%vp,str(r[0]))
            await p.mouse.click(r[3],r[4]);await p.wait_for_timeout(500);en=await p.evaluate("(()=>{const b=[...document.querySelectorAll('button')].find(b=>/Lock in pin/.test(b.textContent));return b&&!b.disabled})()")
            chk(bool(en),'globe %dx%d: a click drops a pin (Lock in pin is live)'%vp);chk(not [e for e in out.get('errs',[]) if e!='no anchor'],'globe: no script errors');await c.close()
        await br.close()
    print('PROBLEMS',len(bad))
asyncio.run(main())
# 5 Outlier "Suggest it": shows on an unknown answer, sends one row with the right fields, and says so
async def sug():
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS);sent=[]
        for vp in [(393,852),(320,568)]:
            out={};c,p=await newpage(br,'outlier',out,vp)
            async def h(r):
                if 'answer_suggestions' in r.request.url: sent.append(r.request.post_data)
                await r.fulfill(status=201 if r.request.method=='POST' else 200,content_type='application/json',body='[]')
            await c.route('**/azdlmhgpjdasrcuoboia.supabase.co/**',h)
            await p.goto('https://kiwisart.com/outlier/',wait_until='load');await p.wait_for_timeout(700);await p.evaluate("document.querySelectorAll('#levels .wl')[0].click()");await p.wait_for_timeout(500);await dismiss(p);await p.wait_for_timeout(300)
            await p.evaluate("(document.querySelector('#olReady button')||document.getElementById('olGo')).click()");await p.wait_for_timeout(500)
            await p.fill('#olIn','Zzqq xv');await p.keyboard.press('Enter');await p.wait_for_timeout(400)
            r=await p.evaluate("(()=>{const b=document.querySelector('.olsug');if(!b)return null;const q=b.getBoundingClientRect();return [b.textContent,q.right<=innerWidth+1&&q.bottom<=innerHeight+1,q.height]})()")
            chk(bool(r) and r[1] and r[2]>=28,'outlier %d wide: Suggest it button shows and fits'%vp[0],str(r))
            n0=len(sent);await p.evaluate("document.querySelector('.olsug').click()");await p.wait_for_timeout(600);t=await p.evaluate("document.querySelector('.olsug').textContent")
            import json;row=json.loads(sent[-1]) if len(sent)>n0 else {}
            chk(len(sent)==n0+1 and row.get('game')=='outlier' and row.get('answer')=='Zzqq xv' and row.get('cat') and len(row.get('pid',''))>=8 and set(row)=={'game','cat','prompt','answer','pid'},'outlier %d: one suggestion sent with the right fields'%vp[0],str(row)[:150]);chk('Thanks' in t,'outlier: button says thanks',t)
            await p.fill('#olIn','Zzqq xv');await p.keyboard.press('Enter');await p.wait_for_timeout(400);d=await p.evaluate("(()=>{const b=document.querySelector('.olsug');return b&&[b.disabled,b.textContent]})()")
            chk(bool(d) and d[0],'outlier: the same answer cannot be suggested twice',str(d));chk(not [e for e in out.get('errs',[]) if e!='no anchor'],'outlier: no script errors');await c.close()
        await br.close()
    print('PROBLEMS',len(bad))
asyncio.run(sug())
