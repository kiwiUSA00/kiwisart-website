# A player who does not think at all: random taps, drags and keys for about 45 seconds. Does the game end as solved or won?
import sys,asyncio,json,random;sys.path.insert(0,'/tmp/sv');from lib import *
part,parts=int(sys.argv[1]),int(sys.argv[2]);GS=sys.argv[3].split(',');LVI=int(sys.argv[4]) if len(sys.argv)>4 else 0
JS="""(()=>{const fin=document.querySelector('.doneOverlay:not([hidden]),#mWin.on');let st='';try{st=String(__ev('typeof S!=="undefined"&&S&&S.st||""'))}catch(e){}
 if(fin||st==='done'||st==='rev')return {done:1,st};
 const bad=/hint|reveal|home|share|menu|how|challenge|practice|leader|sound|skip|give up|quit|new|restart|reset|clear|back|close|✕|×|settings|install|sign|you$/i;
 const vis=e=>{const r=e.getBoundingClientRect();return r.width>8&&r.height>8&&r.top>=0&&r.bottom<=innerHeight+2&&getComputedStyle(e).visibility!=='hidden'};
 const bs=[...document.querySelectorAll('button,[role=button],.cell,.tile,.card,.die,.key,td,[data-i],[data-c],[data-k],[data-idx],svg circle,svg rect,svg g[data-i]')].filter(e=>!e.disabled&&vis(e)&&!bad.test((e.innerText||e.getAttribute('aria-label')||'').trim())&&!e.closest('header,nav,.kaYou,.topbar,#levels'));
 const cv=[...document.querySelectorAll('canvas,svg,#board,.board,.grid')].filter(vis).sort((a,b)=>b.getBoundingClientRect().width*b.getBoundingClientRect().height-a.getBoundingClientRect().width*a.getBoundingClientRect().height)[0];
 const r=cv?cv.getBoundingClientRect():null;return {done:0,n:bs.length,pick:bs.length?(()=>{const e=bs[Math.floor(Math.random()*bs.length)],q=e.getBoundingClientRect();return [q.left+q.width/2,q.top+q.height/2]})():null,cv:r?[r.left,r.top,r.width,r.height]:null};})()"""
async def one(br,g):
    out={'g':g,'posts':[]};c,p=await newpage(br,g,out);rnd=random.Random(int(__import__('os').environ.get('SEED','1'))*7919+len(g))
    p.on('request',lambda r: out['posts'].append(1) if (r.method=='POST' and ('_scores' in r.url or r.url.split('?')[0].endswith('/rest/v1/scores'))) else None)
    try:
        await p.goto('https://kiwisart.com/%s/'%g,wait_until='load');await p.wait_for_timeout(900);await dismiss(p);await openlevel(p,LVI);await p.wait_for_timeout(600);await dismiss(p);acts=0
        for i in range(260):
            s=await p.evaluate(JS)
            if s.get('done'): out['done']=1;out['st']=s.get('st');break
            u=rnd.random()
            try:
                if s.get('pick') and u<.55: await p.mouse.click(*s['pick'])
                elif s.get('cv') and u<.8:
                    x,y,w,h=s['cv'];await p.mouse.click(x+rnd.random()*w,y+rnd.random()*h)
                elif s.get('cv') and u<.92:
                    x,y,w,h=s['cv'];await p.mouse.move(x+rnd.random()*w,y+rnd.random()*h);await p.mouse.down();await p.mouse.move(x+rnd.random()*w,y+rnd.random()*h,steps=4);await p.mouse.up()
                else: await p.keyboard.press(rnd.choice(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter','Space','a','e','s','t','1','2','3','4']))
                acts+=1
            except Exception: pass
            await p.wait_for_timeout(140)
            if i%25==24: await p.evaluate("document.querySelectorAll('.modal.on:not(#mWin)').forEach(m=>m.classList.remove('on'))")
        out['acts']=acts;await p.wait_for_timeout(1500)
        out['card']=await p.evaluate("(()=>{const h=document.querySelector('.doneOverlay:not([hidden]) .doneCard,#mWin.on .sheet,#mWin.on');return h?h.innerText.replace(/\\s+/g,' ').slice(0,120):''})()")
    except Exception as e: out['fail']=str(e)[:100]
    await c.close();out['posts']=len(out['posts']);return out
async def main():
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
        for g in GS[part::parts]:
            try:o=await asyncio.wait_for(one(br,g),timeout=120)
            except Exception as e:o={'g':g,'fail':'timeout'}
            print(json.dumps(o),flush=True)
        await br.close()
asyncio.run(main())
