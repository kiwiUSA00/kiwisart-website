# Hub: challenge badges on game icons, the slim challenges line, the Challenges filter chip, the account count, all seven daily sets in view,
# the small Play pill, a set pill on each category, and the Challenge a friend sheet. Server mocked; three pending states seeded on this device.
import sys,asyncio,json,os,urllib.parse,datetime;sys.path.insert(0,'/tmp/sv');from lib import *
from playwright.async_api import async_playwright
DAY=(datetime.date.today()-datetime.date(2026,12,6)).days
SEED="""try{localStorage.setItem('hd-name','Troy');localStorage.setItem('hd-pid','dev-2');
localStorage.setItem('du-timeline-duel-%d-hard',JSON.stringify({code:'TURNCODE',name:'PluckyOwl80',race:1,secs:null}));
localStorage.setItem('du-darts-duel-%d-easy',JSON.stringify({code:'WAITCODE',name:'Troy',race:1,host:1,secs:null}));localStorage.setItem('du-darts-run-%d-easy',JSON.stringify('MYRUNWWW'));
localStorage.setItem('du-toss-duel-%d-medium',JSON.stringify({code:'RESCODE1',name:'MightyTui12',race:1,secs:null}));localStorage.setItem('du-toss-run-%d-medium',JSON.stringify('MYRUNRRR'));}catch(e){}"""%((DAY,)*5)
async def run(br,w,seed=True):
    c=await br.new_context(viewport={'width':w,'height':900},color_scheme=os.environ.get('SCHEME','light'));errs=[]
    if seed: await c.add_init_script(SEED)
    async def rt(route):
        pu=urllib.parse.urlparse(route.request.url)
        if pu.netloc in('kiwisart.com','www.kiwisart.com'):
            pth=urllib.parse.unquote(pu.path).lstrip('/');fp=os.path.join(R,pth)
            if os.path.isdir(fp):fp=os.path.join(fp,'index.html')
            if not os.path.isfile(fp): return await route.fulfill(status=404,body='')
            return await route.fulfill(status=200,content_type=CT.get(fp.rsplit('.',1)[-1],'application/octet-stream'),body=open(fp,'rb').read())
        if 'supabase.co' in pu.netloc:
            if pu.path.endswith('/game_runs') and route.request.method=='GET' and 'vs.in' in urllib.parse.unquote(pu.query):
                return await route.fulfill(status=200,content_type='application/json',body=json.dumps([{'code':'MYRUNWWW','name':'Troy','secs':40,'hints':0,'putts':24,'vs':'WAITCODE'},{'code':'MYRUNRRR','name':'Troy','secs':40,'hints':0,'putts':380,'vs':'RESCODE1'},{'code':'THEIRRRR','name':'MightyTui12','secs':50,'hints':0,'putts':395,'vs':'RESCODE1'}]))
            return await route.fulfill(status=200,content_type='application/json',body='[]' if route.request.method=='GET' else 'null')
        return await route.abort()
    await c.route('**/*',rt);p=await c.new_page();p.on('pageerror',lambda e:errs.append(str(e)[:140]))
    await p.goto('https://kiwisart.com/games/',wait_until='load');await p.wait_for_timeout(3500)
    o=await p.evaluate("""(()=>{const q=s=>document.querySelector(s),bd=g=>{const b=q('a.game.'+g+' .chbdg');return b?(b.classList.contains('w')?'clock':b.classList.contains('r')?'tick':b.textContent):''};
      const tabs=[...document.querySelectorAll('#todayCard .d5tab')],tc=q('#todayCard').getBoundingClientRect();const ln=q('#chLine'),chip=q('.chip.chc'),fr=q('#chFriend');
      return {timeline:bd('timeline'),darts:bd('darts'),toss:bd('toss'),line:ln&&!ln.hidden?ln.innerText.replace(/\\n/g,' '):'',acct:(q('#kaAcct')||{getAttribute(){return 'no button'}}).getAttribute('data-ch'),chip:chip?chip.innerText.replace(/\\n/g,' '):'',
       tabs:tabs.length,tabsIn:tabs.every(t=>{const r=t.getBoundingClientRect();return r.left>=tc.left-1&&r.right<=tc.right+1&&r.width>40}),go:!!q('#todayCard .d5top .d5go'),goTxt:(q('#todayCard .d5top .d5go')||{}).textContent,
       pills:[...document.querySelectorAll('.setpill')].map(p=>p.textContent),fr:!!fr&&fr.getBoundingClientRect().height>=56,mkHidden:!q('#mkCard')||getComputedStyle(q('#mkCard')).display==='none',
       d5b:[...document.querySelectorAll('#todayCard a.d5t .chbdg')].length,wide:document.documentElement.scrollWidth-innerWidth,dots:getComputedStyle(q('a.game.split .lvls i')||document.body).borderTopColor}})()""")
    if w==320: print('WIDE',await p.evaluate("[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.right>innerWidth+0.5&&getComputedStyle(e).position!=='fixed'}).slice(0,6).map(e=>e.tagName+'.'+String(e.className).slice(0,30)+'#'+e.id+' '+Math.round(e.getBoundingClientRect().right))"))
    await p.screenshot(path='/tmp/h2/hub3_%d_%d.png'%(w,seed),full_page=False)
    if seed and w<500:
        await p.evaluate("document.getElementById('secTrivia').scrollIntoView()");await p.wait_for_timeout(300);await p.screenshot(path='/tmp/h2/hub3b_%d.png'%w);await p.evaluate("document.getElementById('secSport').scrollIntoView()");await p.wait_for_timeout(300);await p.screenshot(path='/tmp/h2/hub3c_%d.png'%w);await p.evaluate('scrollTo(0,0)')
    r={}
    if seed:
        await p.evaluate("document.querySelector('.chip.chc').click()");await p.wait_for_timeout(300)
        r['filter']=await p.evaluate("[...document.querySelectorAll('.shelfsec:not(.trend):not(.fam) a.game:not(.hide)')].map(a=>a.className.split(' ')[1]).sort().join(',')")
        await p.evaluate("document.querySelector('.chip.chc').click()");await p.wait_for_timeout(200)
        await p.evaluate("(()=>{const a=document.querySelector('a.game.toss');a.addEventListener('click',e=>e.preventDefault());a.click();document.dispatchEvent(new CustomEvent('ka-chal'));})()");await p.wait_for_timeout(300)
        r['tossAfterOpen']=await p.evaluate("!!document.querySelector('a.game.toss .chbdg')")
        await p.evaluate("document.getElementById('chLine').click()");await p.wait_for_timeout(400);r['lineOpens']=await p.evaluate("!!document.getElementById('kaChal')&&document.querySelectorAll('#chalList .chrow').length");await p.evaluate("(document.querySelector('#kaChal .x')||{click(){}}).click()")
    await p.evaluate("document.getElementById('chFriend').click()");await p.wait_for_timeout(300)
    r['sheet']=await p.evaluate("(()=>{const m=document.getElementById('chSheet');return m?{tiles:m.querySelectorAll('.pk a').length,href:(m.querySelector('.pk a')||{getAttribute(){}}).getAttribute('href'),mk:!!m.querySelector('#mkCard')&&getComputedStyle(m.querySelector('#mkCard')).display!=='none'}:null})()")
    await p.screenshot(path='/tmp/h2/hub3s_%d_%d.png'%(w,seed));await p.evaluate("document.querySelector('#chSheet .x').click()");await p.wait_for_timeout(200)
    r['mkBack']=await p.evaluate("!document.getElementById('chSheet')&&!!document.getElementById('mkCard')&&getComputedStyle(document.getElementById('mkCard')).display==='none'")
    # a set pill switches the daily card to that set
    await p.evaluate("[...document.querySelectorAll('.setpill')].find(x=>/^Word 5/.test(x.textContent)).click()");await p.wait_for_timeout(500)
    r['pillSwitch']=await p.evaluate("(document.querySelector('#todayCard .d5ttl b')||{}).textContent+' | '+(document.querySelector('#todayCard .d5ttl .lab')||{}).textContent+' | go '+!!document.querySelector('#todayCard .d5top .d5go')")
    await c.close();return o,r,errs
async def main():
    bad=0
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
        for w,seed in ((393,True),(320,True),(393,False),(1280,True)):
            o,r,errs=await run(br,w,seed)
            ok=o['tabs']==7 and o['tabsIn'] and o['go'] and len(o['pills'])==7 and o['fr'] and o['mkHidden'] and o['wide']<=0 and not errs and r['sheet'] and r['sheet']['tiles']==5 and r['sheet']['mk'] and r['mkBack'] and r['pillSwitch'].startswith('Word 5') and r['pillSwitch'].endswith('true')
            if seed: ok=ok and o['timeline']=='1' and o['darts']=='clock' and o['toss']=='tick' and '1' in o['line'] and 'Timeline' in o['line'] and 'Challenges' in o['chip'] and r['filter']=='darts,timeline,toss' and r['tossAfterOpen'] is False and r['lineOpens']
            else: ok=ok and not o['timeline'] and not o['line'] and not o['chip']
            bad+=0 if ok else 1;print('ok ' if ok else 'BAD',w,'seeded' if seed else 'clean',json.dumps(o),json.dumps(r),errs)
        await br.close()
    print('PROBLEMS',bad)
asyncio.run(main())
