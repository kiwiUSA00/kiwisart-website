# The seven trivia games on future dates (tomorrow, mid-June and 31 Dec 2027): every level opens, shows content and throws no error.
import sys,asyncio,datetime;sys.path.insert(0,'/tmp/sv');from lib import *
GAMES=sys.argv[1:] or ['outlier','globe','ballpark','timeline','higher','connect','whoami']
SHOW={'outlier':"(document.getElementById('olReady')||document.getElementById('olQ')||{}).textContent",'globe':"document.getElementById('msg').textContent",'ballpark':"document.getElementById('msg').textContent",'timeline':"document.getElementById('msg').textContent",
 'higher':"document.getElementById('hlQ').textContent+' | '+document.getElementById('hlA').textContent+' / '+document.getElementById('hlB').textContent",'connect':"document.getElementById('cnClues').textContent.slice(0,40)+' | '+document.querySelectorAll('#cnOpts .cnopt').length+' answers'",'whoami':"document.getElementById('whClues').textContent.slice(0,70)"}
async def main():
    bad=0;dates=[datetime.datetime(2027,1,3,12),datetime.datetime(2027,6,15,12),datetime.datetime(2027,12,31,12)]
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
        for dt in dates:
            for g in GAMES:
                out={};c,p=await newpage(br,g,out,(393,852));await p.clock.set_fixed_time(dt)
                await c.route('**/azdlmhgpjdasrcuoboia.supabase.co/**',lambda r:r.fulfill(status=200,content_type='application/json',body='[]'))
                res=[]
                for li in range(4):
                    await p.goto('https://kiwisart.com/%s/'%g,wait_until='load');await p.wait_for_timeout(700)
                    n=await p.evaluate("document.querySelectorAll('#levels .wl').length")
                    await p.evaluate("(i)=>{const b=document.querySelectorAll('#levels .wl')[i];if(b)b.click()}",li);await p.wait_for_timeout(500);await dismiss(p);await p.wait_for_timeout(200)
                    t=await p.evaluate("(()=>{try{return String(%s)}catch(e){return 'ERR '+e.message}})()"%SHOW[g]);res.append(t.strip()[:60])
                errs=[e for e in out.get('errs',[]) if e!='no anchor']
                ok=not errs and all(r and not r.startswith('ERR') for r in res)
                bad+=0 if ok else 1;print(dt.date(),g,'OK' if ok else 'PROBLEM','|',res[0],'|',res[3][:40],'| errs',errs[:2]);await c.close()
        await br.close()
    print('PROBLEMS',bad)
asyncio.run(main())
