# For each game: press Hint and nothing else. Does the game end up "solved", and does it try to post a score?
import sys,asyncio,json;sys.path.insert(0,'/tmp/sv');from lib import *
GS=sys.argv[3].split(',');part,parts=int(sys.argv[1]),int(sys.argv[2])
async def one(br,g):
    out={'g':g,'posts':[]};c,p=await newpage(br,g,out)
    p.on('request',lambda r: out['posts'].append(r.url.split('/rest/v1/')[-1].split('?')[0]) if ('supabase.co' in r.url and r.method=='POST' and '_scores' in r.url or r.url.endswith('/scores') and r.method=='POST') else None)
    try:
        await p.goto('https://kiwisart.com/%s/'%g,wait_until='load');await p.wait_for_timeout(900);await dismiss(p);await openlevel(p,0);await p.wait_for_timeout(600);await dismiss(p)
        n=0;done=0
        for i in range(140):
            r=await p.evaluate("""(()=>{const fin=document.querySelector('.doneOverlay:not([hidden]),#mWin.on');let st='';try{st=String(__ev('typeof S!=="undefined"&&S&&S.st||""'))}catch(e){}
              if(fin||st==='done'||st==='rev')return 'done:'+st;const b=[...document.querySelectorAll('button')].find(b=>/^(💡 )?Hint/.test(b.innerText.trim())&&b.getClientRects().length&&!b.disabled);if(!b)return 'nobtn';b.click();
              const y=[...document.querySelectorAll('.modal.on button,[role=dialog] button')].find(b=>/^(Yes|Use hint|Show|OK|Hint)/i.test(b.innerText.trim())&&b.getClientRects().length);if(y)y.click();return 'ok'})()""")
            if r.startswith('done'): done=1;out['st']=r;break
            if r=='ok': n+=1
            await p.wait_for_timeout(260)
        out['clicks']=n;out['done']=done;await p.wait_for_timeout(1500)
        out['card']=await p.evaluate("(()=>{const h=document.querySelector('.doneOverlay:not([hidden]) .doneCard,#mWin.on .sheet,#mWin.on');return h?h.innerText.replace(/\\s+/g,' ').slice(0,130):''})()")
    except Exception as e: out['fail']=str(e)[:100]
    await c.close();return out
async def main():
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
        for g in GS[part::parts]:
            o=await one(br,g);print(json.dumps(o),flush=True)
        await br.close()
asyncio.run(main())
