# On a device without the owner key, no game shows a leaderboard: not on its home screen, not inside a level, and not on the
# finish card (the finish card's board parts are checked by forcing the card open). Also checks the hub.
# With the owner key set, reports how many pages show one (that is the owner's private view).
import sys,asyncio,json,re;sys.path.insert(0,'/tmp/sv');from lib import *
cat=open('/home/claude/kiwisart-website/games/catalog.js',encoding='utf-8').read();GAMES=re.findall(r'"g":"([a-z0-9]+)"',cat)
SEE="""(()=>{const vis=e=>{if(!e.getClientRects().length)return false;const s=getComputedStyle(e);return s.visibility!=='hidden'&&s.display!=='none'&&+s.opacity>0.05;},hits=[];
 document.querySelectorAll('button,a,h2,h3,section,div,p,span').forEach(e=>{const own=[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join(' ');
   if(/leader\\s?board|leaders\\b|top scores|best times today|post (your|my) (score|time)/i.test(own)&&vis(e)&&!e.closest('.sa,.seo,footer,#mHow,.how,details'))hits.push((e.id||e.className||e.tagName)+': '+own.trim().slice(0,40));});
 document.querySelectorAll('#bLb,#bLbOpen,#gp,#postedNote,#mLb,#wBoard,#lbWrap,#lbModal,.lbask,[data-openboard],p.lbn,.kaAll').forEach(e=>{if(vis(e))hits.push('shown: '+(e.id||e.className));});return hits})()"""
async def sweep(br,owner,games):
    bad={}
    c=await br.new_context(viewport={'width':393,'height':852});c2,p=await newpage(br,'games',{},(393,852));await c.close()
    if owner: await c2.add_init_script("try{localStorage.setItem('ka-lb-owner','1')}catch(e){}")
    await c2.route('**/azdlmhgpjdasrcuoboia.supabase.co/**',lambda r:r.fulfill(status=200,content_type='application/json',body='[]'))
    for g in games:
        try:
            await p.goto('https://kiwisart.com/%s/'%g,wait_until='load');await p.wait_for_timeout(900);h=await p.evaluate(SEE)
            # inside a level
            await p.evaluate("(()=>{const b=document.querySelector('#levels .wl,.kh2box .kh2lv');if(b)b.click()})()");await p.wait_for_timeout(700);await dismiss(p)
            h+=['in level: '+x for x in await p.evaluate(SEE)]
            # the finish card, forced open
            await p.evaluate("(()=>{const m=document.getElementById('mWin')||document.getElementById('win');if(m){m.classList.add('on','show');m.hidden=false;m.style.display=''}})()");await p.wait_for_timeout(250)
            h+=['finish card: '+x for x in await p.evaluate(SEE)]
            if h: bad[g]=sorted(set(h))[:4]
        except Exception as e: bad[g]=['could not check: '+str(e)[:60]]
    await p.goto('https://kiwisart.com/games/',wait_until='load');await p.wait_for_timeout(1500);h=await p.evaluate(SEE)
    if h: bad['(hub)']=sorted(set(h))[:4]
    await c2.close();return bad
async def main():
    games=sys.argv[1:] or GAMES
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
        bad=await sweep(br,False,games);print('Ordinary device: pages checked',len(games)+1,'| pages showing a leaderboard:',len(bad))
        for g,h in bad.items(): print('   ',g,h)
        own=await sweep(br,True,games[:12]+['outlier']);print('With the owner key (12 games + Outlier + hub): pages showing one:',len(own),list(own)[:14])
        await br.close()
    print('PROBLEMS',len(bad))
asyncio.run(main())
