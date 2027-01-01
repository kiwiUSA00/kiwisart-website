# the two round buttons in the top bar: the drawn icon must sit in the middle of its circle, in Chrome and in WebKit (Safari's engine)
import sys,asyncio,json;sys.path.insert(0,'/tmp/sv');from lib import *
JS="""[...document.querySelectorAll('.kh2r>button:not([hidden])')].map(b=>{const r=b.getBoundingClientRect(),s=getComputedStyle(b,'::before');const bw=parseFloat(getComputedStyle(b).borderLeftWidth);
 return {w:r.width,h:r.height,pos:s.position,left:s.left,top:s.top,ml:s.marginLeft,mt:s.marginTop,iw:s.width,inner:r.width-2*bw}})"""
async def main():
    async with async_playwright() as pw:
        for eng in sys.argv[1].split(','):
            try:
                br=await (pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS) if eng=='chrome' else pw.webkit.launch())
            except Exception as e: print(eng,'not available here:',str(e)[:80]);continue
            for g in sys.argv[2:]:
                out={};c,p=await newpage(br,g,out);await p.set_viewport_size({'width':393,'height':852});await p.goto('https://kiwisart.com/%s/'%g,wait_until='load');await p.wait_for_timeout(2500)
                r=await p.evaluate(JS);bad=[x for x in r if abs(x['w']-44)>.6 or abs(x['h']-44)>.6 or x['pos']!='absolute' or abs(float(x['left'][:-2])+float(x['ml'][:-2])+10-x['inner']/2)>.6 or abs(float(x['top'][:-2])+float(x['mt'][:-2])+10-x['inner']/2)>.6]
                print(eng,g,'ok' if r and not bad else 'BAD',len(r),json.dumps(bad)[:300])
                await p.screenshot(path='/tmp/h2/ctr_%s_%s.png'%(eng,g),clip={'x':233,'y':0,'width':160,'height':70});await c.close()
            await br.close()
asyncio.run(main())
