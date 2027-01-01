# Every daily set's card: screenshot each, and measure the contrast of each piece of text against what is actually painted behind it.
import sys,asyncio,json,io;sys.path.insert(0,'/tmp/sv');from lib import *
from PIL import Image
def lum(c):
    f=lambda v:(v/255/12.92) if v/255<=0.03928 else ((v/255+0.055)/1.055)**2.4
    return 0.2126*f(c[0])+0.7152*f(c[1])+0.0722*f(c[2])
def cr(a,b):
    x,y=sorted([lum(a),lum(b)],reverse=True);return (x+0.05)/(y+0.05)
async def main():
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS);bad=0;shots=[]
        out={};c,p=await newpage(br,'games',out,vp=(393,900));await p.goto('https://kiwisart.com/games/',wait_until='load');await p.wait_for_timeout(3000)
        for sid in ['d5','w5','t5','s5','a5','c5','b5']:
            await p.evaluate("document.querySelector('#todayCard .d5tab[data-set=\"%s\"]').click()"%sid);await p.wait_for_timeout(400)
            els=await p.evaluate("""(()=>{const tc=document.getElementById('todayCard');const pick=(sel,name)=>[...tc.querySelectorAll(sel)].map(e=>{const r=e.getBoundingClientRect(),cs=getComputedStyle(e);return {name,txt:e.textContent.trim().slice(0,14),x:r.left,y:r.top,w:r.width,h:r.height,col:cs.color.match(/\\d+/g).slice(0,3).map(Number),bg:(cs.backgroundColor.match(/[\\d.]+/g)||[]).map(Number),fs:parseFloat(cs.fontSize),fw:+cs.fontWeight}});
              return [...pick('.d5ttl .lab','label'),...pick('.d5ttl b','title'),...pick('.d5tab','chip'),...pick('.d5t .nm','tile name'),...pick('.d5go','play'),...pick('.d5lv b','levels')].concat((()=>{const t=tc.querySelector('.d5tabs').getBoundingClientRect(),l=tc.querySelector('.d5tab:last-of-type').getBoundingClientRect();return [{name:'7 sets a day',txt:'7 sets',x:l.right+8,y:l.top,w:t.right-l.right-10,h:l.height,col:[255,255,255],fs:11.8,fw:900}]})())})()""")
            png=await p.screenshot();im=Image.open(io.BytesIO(png)).convert('RGB');names=[x['txt'] for x in els if x['name']=='tile name']
            low=[]
            for e in els:
                # background = what is painted around the text: just inside the edge for a chip or pill (its own fill), just outside the box for bare text
                x0,y0,x1,y1=int(e['x']),int(e['y']),int(e['x']+max(2,e['w'])),int(e['y']+max(2,e['h']));px=[]
                if e['name'] in('chip','play'):
                    bg=e.get('bg') or []
                    if len(bg)>=3 and (len(bg)<4 or bg[3]>0.85): px=[tuple(int(v) for v in bg[:3])]   # a solid fill of its own
                else:
                    for xx in range(x0,x1,3):
                        for yy in (y0-2,y1+1):
                            if 0<=yy<im.height and 0<=xx<im.width: px.append(im.getpixel((xx,yy)))
                px=[c for c in px if not (c[0]>230 and 180<c[1]<230 and c[2]<120)]  # not the yellow ring round the next tile
                if not px: continue
                worst=sorted(cr(e['col'],c) for c in px)[len(px)//10]   # the 10th-percentile spot, so one stray pixel does not decide it
                need=3.0 if (e['fs']>=18.66 or (e['fs']>=14 and e['fw']>=700)) else 4.5
                if worst<need: low.append((e['name'],e['txt'],round(worst,2),need))
            want=['Deal','Eights','Pyramid','Strokes','Zilch'] if sid=='c5' else None;okset=(names==want) if want else True
            ok=not low and okset;bad+=0 if ok else 1;print('ok ' if ok else 'BAD',sid,names,'low contrast:',low[:8],flush=True)
            cardbox=await p.evaluate("(()=>{const r=document.querySelector('#todayCard').getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]})()");shots.append(im.crop((0,int(cardbox[1])-4,393,int(cardbox[3])+4)))
        H=max(s.height for s in shots);o=Image.new('RGB',(393*4,H*2),(20,20,20))
        for k,s in enumerate(shots):o.paste(s,(393*(k%4),H*(k//4)))
        o.save('/tmp/h2/sets.png');print('PROBLEMS',bad,out.get('errs'));await br.close()
asyncio.run(main())
