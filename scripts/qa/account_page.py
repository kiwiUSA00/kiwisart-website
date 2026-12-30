import sys,re,json,asyncio;sys.path.insert(0,'/tmp/sv');from lib import *
from playwright.async_api import async_playwright
D=24
nj=open(R+'names.js',encoding='utf-8').read();PRE={v:k for k,v in json.loads(re.search(r'var KA_PRE = (\{.*?\});',nj).group(1)).items()}
class Srv:
    """stand-in for the player service, same replies and messages as the real one"""
    def __init__(s): s.players={'TAKEN1':{'name':'Sam','code':'TAKEN1','pids':['p-other']},'GOOD22':{'name':'Linked Kiwi','code':'GOOD22','pids':['p-phone']}};s.calls=[];s.fail=set();s.sug=0
    def of(s,pid): return next((p for p in s.players.values() if pid in p['pids']),None)
    def rpc(s,fn,b):
        s.calls.append((fn,b))
        if fn in s.fail: return 500,{'message':'boom'}
        pid=(b.get('p_pid') or '').strip('"')
        if fn=='name_new':
            p=s.of(pid)
            if not p: p={'name':'Swift Kiwi 42','code':'NEW%03d'%len(s.players),'pids':[pid]};s.players[p['code']]=p
            return 200,p['name']
        if fn=='name_suggest': s.sug+=1;return 200,['Brave Tui 7','Lucky Weka 12','Quick Kea 3'][s.sug%3]
        if fn=='name_free': n=b.get('p_name','').lower();return 200,not any(p['name'].lower()==n and pid not in p['pids'] for p in s.players.values())
        if fn=='name_set':
            n=re.sub(r'\s+',' ',b.get('p_name','')).strip()
            if not n or len(n)>16 or re.search(r'[<>]',n): return 400,{'message':'Names are 1 to 16 letters or numbers.'}
            if any(p['name'].lower()==n.lower() and pid not in p['pids'] for p in s.players.values()): return 400,{'message':'That name is taken. Try another.'}
            p=s.of(pid)
            if not p: p={'name':n,'code':'NEW%03d'%len(s.players),'pids':[pid]};s.players[p['code']]=p
            p['name']=n;return 200,n
        if fn=='my_player': p=s.of(pid);return 200,([{'name':p['name'],'code':p['code'],'devices':len(p['pids'])}] if p else [])
        if fn=='link_device':
            c=re.sub(r'[^A-Za-z0-9]','',b.get('p_code','')).upper();p=s.players.get(c)
            if not p: return 400,{'message':"That code doesn't match a player."}
            for q in s.players.values():
                if pid in q['pids']: q['pids'].remove(pid)
            p['pids'].append(pid);return 200,[{'name':p['name']}]
        if fn=='vs_mine': return 200,s.vs
        if fn=='make_mine': return 200,s.mine
        if fn=='leaders': return 200,[]
        return 200,None
    vs=[];mine=[]
async def ctx(br,srv,vp,ls,dark=False,extra=''):
    c=await br.new_context(viewport={'width':vp[0],'height':vp[1]},has_touch=True,is_mobile=True,color_scheme='dark' if dark else 'light')
    await c.add_init_script("try{if(!localStorage.getItem('__seeded')){const L=%s;for(const k in L)localStorage.setItem(k,L[k]);localStorage.setItem('__seeded','1');}}catch(e){};window.__shared=[];try{Object.defineProperty(navigator,'share',{configurable:true,value:function(d){window.__shared.push(d);return Promise.resolve();}});}catch(e){}%s"%(json.dumps(ls),extra))
    async def rt(route):
        rq=route.request;pu=urllib.parse.urlparse(rq.url)
        if pu.netloc in('kiwisart.com','www.kiwisart.com'):
            fp=os.path.join(R,urllib.parse.unquote(pu.path).lstrip('/'))
            if os.path.isdir(fp):fp=os.path.join(fp,'index.html')
            if not os.path.isfile(fp): return await route.fulfill(status=404,body='')
            return await route.fulfill(status=200,content_type=CT.get(fp.rsplit('.',1)[-1],'application/octet-stream'),body=open(fp,'rb').read())
        if 'supabase.co' in pu.netloc:
            path=pu.path.split('/rest/v1/')[-1]
            if path.startswith('rpc/') and rq.method=='POST':
                try: b=json.loads(rq.post_data or '{}')
                except Exception: b={}
                st,body=srv.rpc(path[4:],b);return await route.fulfill(status=st,content_type='application/json',body=json.dumps(body))
            return await route.fulfill(status=200,content_type='application/json',body='[]')
        return await route.abort()
    await c.route('**/*',rt);p=await c.new_page();p.errs=[];p.on('pageerror',lambda e:p.errs.append(str(e)[:200]));return c,p
SHEET="(()=>{const m=document.getElementById('kaYou');if(!m)return null;const sh=m.querySelector('.sh'),r=sh.getBoundingClientRect();const wide=[...m.querySelectorAll('*')].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().right>innerWidth+1).length;const small=[...m.querySelectorAll('button,a,input')].filter(e=>e.getClientRects().length&&(e.getBoundingClientRect().height<30)).map(e=>(e.id||e.className||e.textContent).toString().slice(0,18)+':'+Math.round(e.getBoundingClientRect().height));const clip=[...m.querySelectorAll('b,small,p,h4,span,.code')].filter(e=>e.getClientRects().length&&e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).overflow!=='visible').map(e=>e.textContent.slice(0,20));return {title:document.getElementById('kaYouT').textContent,sub:m.querySelector('.hd small').textContent,av:m.querySelector('.av').textContent,boxes:[...m.querySelectorAll('.bx h4')].map(h=>h.textContent),stats:[...m.querySelectorAll('.st div')].map(d=>d.innerText.replace(/\\n/g,' ')),name:document.getElementById('kaNameI').value,code:document.getElementById('kaCode').innerText.replace(/\\n/g,' ').slice(0,90),chal:document.getElementById('kaChalB').innerText.replace(/\\n/g,' ').slice(0,90),mine:document.getElementById('kaMine').innerText.replace(/\\n/g,' ').slice(0,150),top:Math.round(r.top),bottom:Math.round(r.bottom),vh:innerHeight,scrolls:m.scrollHeight>m.clientHeight+2,canScroll:getComputedStyle(m).overflowY,reach:(()=>{m.scrollTop=1e6;const l=document.getElementById('kaLinkF').getBoundingClientRect();const ok=l.bottom<=innerHeight+1;m.scrollTop=0;return ok})(),wide,small,clip,docW:document.documentElement.scrollWidth,bodyLock:document.body.style.overflow}})()"
async def run():
    R_=[];ok=lambda name,cond,info='':R_.append((name,bool(cond),str(info)[:230]))
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
        for vp in ((393,852),(320,568)):
          for dark in (False,True):
            tag='%dx%d %s'%(vp[0],vp[1],'dark' if dark else 'light')
            # ---------- A. brand-new visitor ----------
            srv=Srv();c,p=await ctx(br,srv,vp,{},dark)
            await p.goto('https://kiwisart.com/games/',wait_until='load');await p.wait_for_timeout(1600)
            b=await p.evaluate("(()=>{const b=document.getElementById('kaAcct');if(!b)return null;const r=b.getBoundingClientRect();return {t:b.textContent,w:Math.round(r.width),h:Math.round(r.height),vis:r.width>0&&r.right<=innerWidth,label:b.getAttribute('aria-label')}})()")
            ok(tag+' A1 account button is on the games page',b and b['vis'] and b['h']>=32,b)
            await p.evaluate("document.getElementById('kaAcct').click()");await p.wait_for_timeout(1500)
            s=await p.evaluate(SHEET)
            ok(tag+' A2 sheet opens',s is not None,s)
            ok(tag+' A3 new visitor gets a name filled in',s and s['name']=='Swift Kiwi 42' and s['title']=='Swift Kiwi 42',(s or {}).get('name'))
            ok(tag+' A3b new visitor sees their player code and the right subtitle',s and re.search(r'NEW\d{3}',s['code']) and s['sub']=='Your player name' and s['av']=='S',s and (s['code'][:30],s['sub'],s['av']))
            ok(tag+' A4 five sections shown',s and len(s['boxes'])==5,(s or {}).get('boxes'))
            ok(tag+' A5 nothing wider than the screen',s and s['wide']==0,(s or {}).get('wide'));hubw=await p.evaluate("(()=>{const m=document.getElementById('kaYou');return [m.scrollWidth,m.clientWidth,document.documentElement.scrollWidth]})()");ok(tag+' A5b the account page itself does not scroll sideways',hubw[0]<=hubw[1]+1,hubw)
            ok(tag+' A6 page scrolls to its last control',s and s['reach'] and (not s['scrolls'] or s['canScroll'] in('auto','scroll')),{k:s[k] for k in('top','bottom','vh','scrolls','canScroll','reach')} if s else None)
            ok(tag+' A7 no clipped text',s and not s['clip'],(s or {}).get('clip'))
            ok(tag+' A8 tap targets at least 30px tall',s and not s['small'],(s or {}).get('small'))
            ok(tag+' A9 page behind is locked while open',s and s['bodyLock']=='hidden')
            if vp==(393,852) or True: await p.screenshot(path='/tmp/acct/A_%s.png'%tag.replace(' ','_'))
            # close three ways
            await p.evaluate("document.querySelector('#kaYou .x').click()");await p.wait_for_timeout(200)
            ok(tag+' A10 ✕ closes and unlocks the page',await p.evaluate("!document.getElementById('kaYou')&&document.body.style.overflow===''"))
            await p.evaluate("document.getElementById('kaAcct').click()");await p.wait_for_timeout(500);await p.keyboard.press('Escape');await p.wait_for_timeout(200)
            ok(tag+' A11 Escape closes',await p.evaluate("!document.getElementById('kaYou')"))
            pass
            ok(tag+' A13 no script errors (new visitor)',not p.errs,p.errs);await c.close()
            # ---------- B. returning player: name, dice, code, link ----------
            srv=Srv();srv.players['MINE77']={'name':'Troy','code':'MINE77','pids':['aaaaaaaaaaaaaaaaaaaaaa01']}
            ls={'hd-name':json.dumps('Troy'),'hd-pid':'aaaaaaaaaaaaaaaaaaaaaa01','du-mycodes':json.dumps(['a','b','c'])}
            c,p=await ctx(br,srv,vp,ls,dark)
            await p.goto('https://kiwisart.com/games/#you',wait_until='load');await p.wait_for_timeout(2200)
            s=await p.evaluate(SHEET)
            ok(tag+' B1 /games/#you opens the sheet',s is not None)
            ok(tag+' B2 shows the name and initial',s and s['title']=='Troy' and s['av']=='T' and s['name']=='Troy',s and (s['title'],s['av']))
            ok(tag+' B3 player code shown',s and 'MINE77' in s['code'],(s or {}).get('code'))
            ok(tag+' B4 "sent 3 challenges" line',await p.evaluate("/sent 3 challenges/.test(document.getElementById('kaYou').innerText)"))
            ok(tag+' B5 hash cleared after opening',await p.evaluate("location.hash===''"))
            V=lambda js: p.evaluate(js)
            async def setname(v):
                await p.evaluate("(v)=>{const i=document.getElementById('kaNameI');i.value=v;document.getElementById('kaNameF').requestSubmit();}",v);await p.wait_for_timeout(700)
                return await p.evaluate("[document.getElementById('kaNameM').textContent,document.getElementById('kaNameM').className,document.getElementById('kaYouT').textContent,localStorage.getItem('hd-name')]")
            r=await setname('   ');ok(tag+' B6 empty name refused',r[0]=='Type a name first.' and r[3] in('Troy',json.dumps('Troy')),r)
            r=await setname('Sam');ok(tag+' B7 taken name refused with a clear message',re.search('taken',r[0],re.I) and r[3] in('Troy',json.dumps('Troy')),r)
            r=await setname('sam');ok(tag+' B8 taken name refused whatever the capitals',re.search('taken',r[0],re.I),r)
            r=await setname('Kiwi <b>Bold</b>');ok(tag+' B9 angle brackets stripped before saving',r[0]=='Saved.' and '<' not in r[2],r)
            r=await setname('Abcdefghijklmnopqrstuv');ok(tag+' B10 long name cut to 16',r[0]=='Saved.' and len(r[2])==16,r)
            r=await setname('Troy B');ok(tag+' B11 new name saves, title updates',r[0]=='Saved.' and r[2]=='Troy B' and r[3] in('Troy B',json.dumps('Troy B')),r)
            ok(tag+' B12 server got the new name',srv.players['MINE77']['name']=='Troy B',srv.players['MINE77'])
            await p.evaluate("document.getElementById('kaNameR').click()");await p.wait_for_timeout(600)
            r=await p.evaluate("[document.getElementById('kaNameI').value,document.getElementById('kaNameM').textContent,localStorage.getItem('hd-name')]")
            ok(tag+' B13 🎲 offers a new name without saving it',r[0] in('Brave Tui 7','Lucky Weka 12','Quick Kea 3') and r[1]=='Like it? Tap Save.' and r[2] in('Troy B',json.dumps('Troy B')),r)
            await p.evaluate("document.getElementById('kaNameF').requestSubmit()");await p.wait_for_timeout(600)
            r2=await p.evaluate("[document.getElementById('kaYouT').textContent,document.querySelector('#kaYou .av').textContent]")
            ok(tag+' B14 saving the 🎲 name updates title and initial',r2[0]==r[0] and r2[1]==r[0][0],r2)
            async def link(v):
                await p.evaluate("(v)=>{const i=document.getElementById('kaLinkI');i.value=v;document.getElementById('kaLinkF').requestSubmit();}",v);await p.wait_for_timeout(800)
                return await p.evaluate("[document.getElementById('kaLinkM').textContent,document.getElementById('kaLinkM').className,document.getElementById('kaYouT').textContent,localStorage.getItem('hd-name'),document.getElementById('kaCode').innerText.replace(/\\n/g,' ').slice(0,60),document.getElementById('kaNameI').value]")
            r=await link('ab!');ok(tag+' B15 bad code format refused',r[0]=='Codes are letters and numbers.',r)
            r=await link('ZZZZ99');ok(tag+' B16 wrong code refused, nothing changes',re.search("doesn.t match",r[0]) and r[2]!='Linked Kiwi',r)
            r=await link('good22');ok(tag+' B17 right code links (any capitals)',r[0].startswith('Linked!') and r[2]=='Linked Kiwi' and r[3] in('Linked Kiwi',json.dumps('Linked Kiwi')) and r[5]=='Linked Kiwi',r)
            ok(tag+' B18 code box shows the linked player’s code',('GOOD22' in r[4]),r[4])
            await p.evaluate("document.querySelector('#kaYou .x').click()");await p.wait_for_timeout(300)
            ok(tag+' B19 account button shows the new initial',await p.evaluate("document.getElementById('kaAcct').textContent")=='L')
            await p.reload(wait_until='load');await p.wait_for_timeout(1500);await p.evaluate("document.getElementById('kaAcct').click()");await p.wait_for_timeout(1200)
            s=await p.evaluate(SHEET);ok(tag+' B20 after reload the name and code are still the linked ones',s and s['title']=='Linked Kiwi' and 'GOOD22' in s['code'] and '2 devices' in s['code'],s and (s['title'],s['code']))
            ok(tag+' B21 no script errors (returning player)',not p.errs,p.errs);await c.close()
            # ---------- C. service down ----------
            srv=Srv();srv.fail={'my_player','name_set','name_suggest','link_device','vs_mine'}
            c,p=await ctx(br,srv,vp,ls,dark);await p.goto('https://kiwisart.com/games/#you',wait_until='load');await p.wait_for_timeout(2000)
            s=await p.evaluate(SHEET);ok(tag+' C1 code box says it could not load',s and 'Could not load' in s['code'],(s or {}).get('code'))
            await p.evaluate("(v)=>{const i=document.getElementById('kaNameI');i.value=v;document.getElementById('kaNameF').requestSubmit();}",'Offline Me');await p.wait_for_timeout(700)
            r=await p.evaluate("[document.getElementById('kaNameM').textContent,document.getElementById('kaNameM').className,localStorage.getItem('hd-name')]")
            ok(tag+' C2 name not saved when the service fails, with a message',r[0] and r[0]!='Saved.' and r[2] in('Troy',json.dumps('Troy')),r)
            await p.evaluate("(v)=>{const i=document.getElementById('kaLinkI');i.value=v;document.getElementById('kaLinkF').requestSubmit();}",'GOOD22');await p.wait_for_timeout(700)
            r=await p.evaluate("[document.getElementById('kaLinkM').textContent,document.getElementById('kaLinkM').className]")
            ok(tag+' C3 link failure shows a message',r[0] and not r[0].startswith('Linked') and r[0]!='Linking…',r)
            await p.evaluate("document.getElementById('kaNameR').click()");await p.wait_for_timeout(600)
            ok(tag+' C4 🎲 button usable again after a failure',await p.evaluate("!document.getElementById('kaNameR').disabled"))
            ok(tag+' C5 no script errors (service down)',not p.errs,p.errs);await c.close()
            # ---------- D. streaks, challenges, puzzles & games ----------
            srv=Srv();srv.players['MINE77']={'name':'Troy','code':'MINE77','pids':['aaaaaaaaaaaaaaaaaaaaaa01']}
            Srv.vs=[{'code':'VSAAA1','game':'duel','n1':'Troy','n2':'Sam','s1':3,'s2':2,'status':'play','turn':1,'me':1,'myturn':True,'updated_at':'2026-12-30T10:00:00Z'},{'code':'VSBBB2','game':'showdown','n1':'Ana','n2':'Troy','s1':1,'s2':4,'status':'done','turn':1,'me':2,'myturn':False,'updated_at':'2026-12-29T10:00:00Z'}]
            Srv.mine=[{'code':'PZ0001','game':'tally','size':4,'level':'easy','by_name':'Troy','created_at':'2026-12-29T10:00:00Z','solves':[{'name':'Sam','secs':61,'hints':0,'at':'2026-12-30T09:00:00Z','guesses':0,'react':'🔥'}]}]
            ls2=dict(ls);ls2.update({'ka-vs':'1','ka-make-sent':'1',PRE['herd']+'-duel-%d-easy'%D:json.dumps({'code':'RACEherd','race':True,'name':'Sam'}),PRE['herd']+'-%d-easy'%D:json.dumps({'st':'done','secs':30,'tot':30})})
            c,p=await ctx(br,srv,vp,ls2,dark);await p.goto('https://kiwisart.com/games/',wait_until='load');await p.wait_for_timeout(1800)
            played=await p.evaluate("[...document.querySelectorAll('a.game')].filter(a=>a.querySelector('.lvls i.done')).map(a=>a.className.split(' ')[1])")
            await p.evaluate("document.getElementById('kaAcct').click()");await p.wait_for_timeout(1500)
            s=await p.evaluate(SHEET)
            ok(tag+' D1 "Played today" counts the games finished today',s and s['stats'] and s['stats'][2].startswith(str(len(set(played)))) ,(s and s['stats'],sorted(set(played))))
            ok(tag+' D2 puzzles & games box: your-turn count and link',s and 'waiting on you' in s['mine'] and 'Open' in s['mine'],(s or {}).get('mine'))
            t=await p.evaluate("[...document.querySelectorAll('#kaYou .kaYt a')].map(a=>a.getAttribute('href')+' | '+a.innerText.replace(/\\n/g,' '))")
            ok(tag+' D3 the game waiting on you links to that game',t and t[0].startswith('/slideduel/?m=VSAAA1') and 'Sam' in t[0],t)
            ok(tag+' D4 challenges box counts this week’s challenge',s and re.search(r'1 (waiting on you|from the last 7 days)',s['chal']),(s or {}).get('chal'))
            await p.screenshot(path='/tmp/acct/D_%s.png'%tag.replace(' ','_'))
            await p.evaluate("document.getElementById('kaChalO').click()");await p.wait_for_timeout(900)
            ch=await p.evaluate("(()=>{const m=document.getElementById('kaChal');return m?{rows:m.querySelectorAll('.chrow').length,you:!!document.getElementById('kaYou'),txt:m.innerText.replace(/\\n/g,' ').slice(0,160),wide:[...m.querySelectorAll('*')].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().right>innerWidth+1).length}:null})()")
            ok(tag+' D5 Your challenges opens from the sheet with the row',ch and ch['rows']==1 and not ch['you'] and ch['wide']==0,ch)
            sm=await p.evaluate("[...document.querySelectorAll('#kaChal button,#kaChal a')].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().height<30).map(e=>(e.className||e.textContent).toString().slice(0,16)+':'+Math.round(e.getBoundingClientRect().height))")
            ok(tag+' D5b tap targets on Your challenges at least 30px tall',not sm,sm)
            await p.evaluate("document.querySelector('#kaChal .bk').click()");await p.wait_for_timeout(600)
            ok(tag+' D6 ‹ goes back to the You sheet',await p.evaluate("!!document.getElementById('kaYou')&&!document.getElementById('kaChal')"))
            href=await p.evaluate("document.querySelector('#kaMine a').getAttribute('href')")
            ok(tag+' D7 puzzles & games link goes to your list',href=='/make/?from=you#mine',href)
            await p.goto('https://kiwisart.com'+href,wait_until='load');await p.wait_for_timeout(2200)
            m=await p.evaluate("(()=>{const v=document.getElementById('mineView'),b=document.getElementById('bMore');return {view:!!v&&!v.hidden,back:b&&[b.textContent,b.getAttribute('href')],txt:v?v.innerText.replace(/\\n/g,' ').slice(0,900):'',wide:[...document.querySelectorAll('body *')].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().right>innerWidth+1).length,docW:document.documentElement.scrollWidth}})()")
            ok(tag+' D8 your list shows the game in play and the puzzle you sent',m['view'] and 'vs Sam' in m['txt'] and re.search('1:01',m['txt']),m['txt'][-420:])
            ok(tag+' D9 back button says ‹ You and returns to the sheet',m['back'] and m['back'][0]=='‹ You' and m['back'][1]=='/games/#you',m['back'])
            ok(tag+' D10 list page not wider than the screen',m['wide']==0 and m['docW']<=vp[0],(m['wide'],m['docW']))
            await p.evaluate("document.querySelector('#mineList [data-act=share]').click()");await p.wait_for_timeout(500)
            sh=await p.evaluate("JSON.stringify(window.__shared.slice(-1)[0]||null)")
            ok(tag+' D10b Send again shares the puzzle link',sh and 'c=PZ0001' in sh,sh)
            await p.evaluate("document.querySelector('#mineList [data-act=del]').click()");await p.wait_for_timeout(300)
            q=await p.evaluate("document.querySelector('#mineList .pzr .acts').innerText.replace(/\\n/g,' ')")
            ok(tag+' D10c Delete asks first',re.search('Delete this puzzle',q) and 'No' in q,q)
            await p.evaluate("document.querySelector('#mineList [data-act=no]').click()");await p.wait_for_timeout(300)
            ok(tag+' D10d No keeps the puzzle',await p.evaluate("document.querySelectorAll('#mineList .pzr').length")==1 and not any(f=='make_delete' for f,_ in srv.calls))
            srv.fail={'make_delete'}
            await p.evaluate("document.querySelector('#mineList [data-act=del]').click()");await p.wait_for_timeout(200);await p.evaluate("document.querySelector('#mineList [data-act=yes]').click()");await p.wait_for_timeout(600)
            ok(tag+' D10e a failed delete says so and keeps the puzzle',await p.evaluate("[document.getElementById('mineMsg').textContent,document.querySelectorAll('#mineList .pzr').length]")==['Couldn’t delete it. Try again.',1])
            srv.fail=set()
            await p.evaluate("document.querySelector('#mineList [data-act=yes]').click()");await p.wait_for_timeout(600)
            dl=[b for f,b in srv.calls if f=='make_delete']
            ok(tag+' D10f Delete removes the puzzle and tells the server',await p.evaluate("[document.getElementById('mineMsg').textContent,document.querySelectorAll('#mineList .pzr').length]")==['Deleted.',0] and dl and dl[-1].get('p_code')=='PZ0001',dl[-1:] )
            await p.evaluate("document.querySelector('#mineGames [data-act=del]').click()");await p.wait_for_timeout(300)
            q=await p.evaluate("document.querySelector('#mineGames .vgr .acts').innerText.replace(/\\n/g,' ')")
            ok(tag+' D10g deleting a game asks first',re.search('(?i)delete|remove|hide',q) and re.search('(?i)no|cancel|keep',q),q)
            smm=await p.evaluate("[...document.querySelectorAll('#mineView button,#mineView a.vgm,#bMore')].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().height<30).map(e=>(e.textContent||'').slice(0,16)+':'+Math.round(e.getBoundingClientRect().height))")
            ok(tag+' D10h tap targets on the list at least 30px tall',not smm,smm)
            await p.screenshot(path='/tmp/acct/M_%s.png'%tag.replace(' ','_'))
            await p.evaluate("document.getElementById('bMore').click()");await p.wait_for_timeout(2200)
            ok(tag+' D11 ‹ You lands on the games page with the sheet open',await p.evaluate("location.pathname==='/games/'&&!!document.getElementById('kaYou')"))
            ok(tag+' D12 no script errors (challenges, puzzles & games)',not p.errs,p.errs);await c.close()
        await br.close()
    bad=[r for r in R_ if not r[1]]
    print('checks',len(R_),'passed',len(R_)-len(bad),'failed',len(bad))
    for n,o,i in bad: print('  FAIL',n,'|',i)
    json.dump(R_,open('/tmp/acct/res.json','w'))
asyncio.run(run())
