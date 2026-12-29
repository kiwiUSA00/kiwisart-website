import sys;sys.path.insert(0,'/tmp/sv');from lib import *
async def go():
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
        for g in sys.argv[1:]:
            out={};c,p=await newpage(br,g,out)
            await p.goto('https://kiwisart.com/%s/'%g,wait_until='load');await p.wait_for_timeout(500);await openlevel(p)
            try:
                r=await p.evaluate("__ev(\"(()=>{const j=(o,n)=>{try{return JSON.stringify(o,(k,v)=>Array.isArray(v)&&v.length>40?v.slice(0,40).concat(['…'+v.length]):v).slice(0,n)}catch(e){return String(e)}};return 'S keys: '+Object.keys(S).join(',')+'\\\\n  S.p: '+j(S.p,700)+'\\\\n  S rest: '+j(Object.assign({},S,{p:0,lv:S.lv&&S.lv.n}),500)})()\")")
            except Exception as e: r='ERR '+str(e)[:200]
            s=open(R+g+'/index.html',encoding='utf-8').read();i=s.find('duel:start');body=s[:i] if i>0 else s
            a=body.find("const P0=") if "const P0=" in body else body.find("function fresh")
            fns=re.findall(r"function (\w+\([^)]*\))",body[body.find('function openLevel')-60000 if body.find('function openLevel')>60000 else 0:])
            core=set('ls track toast say fmt confetti openM closeM pause save startPlay updateUI showGame showHome renderHome openLevel solved showWin'.split())
            print('#####',g,out.get('errs',''));print(' ',r);print('  fns:',' '.join(f for f in fns if f.split('(')[0] not in core)[:1500])
            await c.close()
        await br.close()
asyncio.run(go())
