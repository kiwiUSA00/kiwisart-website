# Every game page: the compact home must draw, fit the screen, keep every level and the challenge button tappable, and throw no errors.
import sys,asyncio,json,os;sys.path.insert(0,'/tmp/sv');from lib import *
GS=sorted(d for d in os.listdir(R) if os.path.isfile(os.path.join(R,d,'index.html')) and 'names.js' in open(os.path.join(R,d,'index.html'),encoding='utf-8',errors='ignore').read() and 'class="welcome"' in open(os.path.join(R,d,'index.html'),encoding='utf-8',errors='ignore').read())
part,parts=int(sys.argv[1]),int(sys.argv[2]);VP=(int(sys.argv[3]),int(sys.argv[4])) if len(sys.argv)>4 else (393,852)
JS="""(()=>{const W=document.querySelector('section.welcome'),b=document.querySelector('.kh2box');const vis=e=>{const r=e.getBoundingClientRect();return r.width>20&&r.height>20&&r.left>=-1&&r.right<=innerWidth+1};
 const lv=b?[...b.querySelectorAll('.kh2lv')]:[];let ch=document.getElementById('bDuelHome');if(ch&&(ch.hidden||getComputedStyle(ch).display==='none'))ch=null;const top=document.querySelector('.kh2top');
 const ov=[...(W?W.querySelectorAll('*'):[])].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.right>innerWidth+2&&getComputedStyle(e).display!=='none'}).length;
 return {kh2:document.documentElement.classList.contains('kh2'),lv:lv.length,lvOk:lv.every(vis),minH:lv.length?Math.min(...lv.map(e=>Math.round(e.getBoundingClientRect().height))):0,ch:ch?vis(ch):null,chY:ch?Math.round(ch.getBoundingClientRect().bottom):0,top:!!top&&top.querySelectorAll('.kh2r button').length,wide:document.documentElement.scrollWidth-innerWidth,ov,ic:document.querySelectorAll('.kh2ic .wlx').length,row:lv.length<2||Math.abs(lv[0].getBoundingClientRect().top-lv[1].getBoundingClientRect().top)<2,maxW:lv.length?Math.max(...lv.map(e=>Math.round(e.getBoundingClientRect().width))):0,prac:(()=>{const p=b&&b.querySelector('.kh2prac');return p?Math.round(p.getBoundingClientRect().width):0})(),y0:W?Math.round(W.getBoundingClientRect().top):-1}})()"""
async def main():
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS);bad=0
        for g in GS[part::parts]:
            out={};c,p=await newpage(br,g,out);await p.set_viewport_size({'width':VP[0],'height':VP[1]})
            try:
                await p.goto('https://kiwisart.com/%s/'%g,wait_until='load');await p.wait_for_timeout(1900);r=await p.evaluate(JS)
                # the first level chip must open the game
                opened=None
                if r['lv']:
                    await p.evaluate("document.querySelector('.kh2box .kh2lv').click()");await p.wait_for_timeout(900)
                    opened=await p.evaluate("(()=>{const W=document.querySelector('section.welcome');return (!W||W.hidden||getComputedStyle(W).display==='none')?'game':(document.querySelector('.modal.on')?'modal':false)})()")
                ok=r['row'] and (r['lv']<2 or r['maxW']<=VP[0]*0.62) and r['prac']<=VP[0]*0.7 and r['kh2'] and r['lv']>=1 and r['lvOk'] and r['minH']>=44 and r['wide']<=0 and r['ov']==0 and r['top']>=1 and opened and not out.get('errs') and (r['ch'] is not False)
                if not ok: bad+=1
                print('ok ' if ok else 'BAD',g,json.dumps(r),'opened',opened,out.get('errs') or '',flush=True)
            except Exception as e: bad+=1;print('BAD',g,str(e)[:100],flush=True)
            await c.close()
        print('PART',part,'games',len(GS[part::parts]),'problems',bad);await br.close()
asyncio.run(main())
