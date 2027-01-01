import sys,asyncio;sys.path.insert(0,'/tmp/sv');from lib import *
async def main():
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS);bad=0
        for g in sys.argv[1:]:
            out={};c,p=await newpage(br,g,out);await p.goto('https://kiwisart.com/%s/'%g,wait_until='load');await p.wait_for_timeout(2600)
            r=await p.evaluate("(()=>{const c=document.querySelector('.kh2copy'),all=[...document.querySelectorAll('.copy')];if(!c)return null;const y=c.getBoundingClientRect().bottom+scrollY,H=document.documentElement.scrollHeight;const sa=document.querySelector('section.sa');return {n:all.length,below:c.getBoundingClientRect().top>=sa.getBoundingClientRect().bottom-1,gap:Math.round(H-y),txt:c.textContent.trim().slice(0,30)}})()")
            await p.evaluate("document.querySelector('.kh2box .kh2lv').click()");await p.wait_for_timeout(700)
            ok=r and r['n']==1 and r['below'] and r['gap']<80 and not out.get('errs');bad+=0 if ok else 1;print('ok ' if ok else 'BAD',g,r,out.get('errs') or '')
            await c.close()
        print('PROBLEMS',bad);await br.close()
asyncio.run(main())
