# Tally Duel: after a clear, the game says how the points add up, and the bot's last score stays on screen during your turn.
# Plays today's Sharp duel (taking the best-scoring move each turn) until the bot clears, then reads the messages.
import sys,asyncio,re;sys.path.insert(0,'/tmp/sv');from lib import *
async def main():
    bad=0
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
        for vp in ((393,852),(320,568)):
            out={};c,p=await newpage(br,'slideduel',out,vp);await p.goto('https://kiwisart.com/slideduel/',wait_until='load');await p.wait_for_timeout(1300)
            await p.evaluate("document.querySelector('#levels .wl[data-lv=medium]').click()");await p.wait_for_timeout(1200);await dismiss(p);await p.wait_for_timeout(400)
            seen=[];kept=None
            for turn in range(8):
                while await p.evaluate("__ts.bot()||__ts.busy()"): await p.wait_for_timeout(150)
                await p.evaluate("(()=>{const m=__ts.pick(__ts.o.g,'medium');__ts.aim(m);__ts.swipe(m[0])})()")
                for _ in range(40):
                    await p.wait_for_timeout(150);m=await p.evaluate("[document.getElementById('msg').textContent,document.getElementById('tsS').textContent,document.getElementById('tsL').textContent,__ts.bot()]")
                    if m[0] not in [s[0] for s in seen]: seen.append(m)
                    if ' = +' in m[0] and 'bot scored' in m[0] and not m[3]: kept=m;break
                if kept: break
            await p.wait_for_timeout(900);await p.screenshot(path='/tmp/h2/duelwhy_%d.png'%vp[0])
            fit=await p.evaluate("(()=>{const m=document.getElementById('msg').getBoundingClientRect(),g=document.getElementById('tsGrid').getBoundingClientRect();return {msgH:Math.round(m.height),over:document.documentElement.scrollWidth-innerWidth,boardBottom:Math.round(g.bottom),vh:innerHeight}})()")
            ok=False
            if kept:
                nums=[int(x) for x in re.findall(r'\((\d+)\)',kept[0])];tot=int(re.search(r'= \+(\d+)',kept[0]).group(1));mult=[int(x) for x in re.findall(r'×(\d+)',kept[0])];exp=sum(nums)
                for x in mult: exp*=x
                ok=('chain' in kept[0]) or exp==tot
            bad+=0 if ok and fit['over']<=0 else 1
            print(vp[0],'OK' if ok else 'PROBLEM','| kept on your turn:',kept and kept[0],'| you',kept and kept[1],'bot',kept and kept[2],'|',fit)
            for s in seen: 
                if ' = +' in s[0]: print('    said:',s[0][:150])
            print('    all:',[s[0][:70]+' '+s[1]+'-'+s[2] for s in seen][:10])
            print('    errors',[e for e in out.get('errs',[]) if e!='no anchor'][:2]);await c.close()
        await br.close()
    print('PROBLEMS',bad)
asyncio.run(main())
