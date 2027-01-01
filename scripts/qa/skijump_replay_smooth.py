# Ski Jump replay must move smoothly: sample the skier every screen frame during the slow-motion replay and count frames where he did not move, and jumps.
import sys,asyncio,json;sys.path.insert(0,'/tmp/sv');from lib import *
async def main():
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
        out={};c,p=await newpage(br,'skijump',out)
        async def fast(route):
            r=await route.fetch() if False else None
            body=open(R+'games/s3d.js','rb').read().replace(b"r=new T.WebGLRenderer({canvas:cv,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});",b"r=new T.WebGLRenderer({canvas:cv,antialias:false});r.render=function(){};")
            await route.fulfill(status=200,content_type='text/javascript',body=body)
        await p.route('**/games/s3d.js*',fast);await p.goto('https://kiwisart.com/skijump/',wait_until='load');await p.wait_for_timeout(2500)
        await openlevel(p,0);await p.wait_for_timeout(1500);await dismiss(p);await p.wait_for_timeout(500)
        print('phase',await p.evaluate("__ev('ph')"))
        await p.evaluate("__ev('press(300)')");await p.wait_for_timeout(2650);await p.evaluate("__ev('press(300)')");await p.wait_for_timeout(250);await p.evaluate("__ev('move(240)')")
        for k in range(60):
            await p.wait_for_timeout(100)
            ph=await p.evaluate("__ev('ph')")
            if ph=='fly' and k==14: await p.evaluate("__ev('release()')")
            if ph=='rep': break
        print('phase',ph,'recorded frames',await p.evaluate("__ev('rec.length')"))
        r=await p.evaluate("""()=>new Promise(res=>{const L=[];let n=0;const t=()=>{if(__ev('ph')!=='rep'||n++>400){res(L);return;}const q=__ev('J3.rig.position');L.push([+q.z.toFixed(4),+q.y.toFixed(4)]);requestAnimationFrame(t)};requestAnimationFrame(t)})""")
        same=sum(1 for i in range(1,len(r)) if r[i]==r[i-1]);dz=[abs(r[i][0]-r[i-1][0]) for i in range(1,len(r))];dz2=sorted(dz);med=dz2[len(dz2)//2] if dz2 else 0
        big=[round(x,3) for x in dz if med and x>med*6]
        print('replay frames',len(r),'frames with no movement',same,'median step',round(med,4),'jumps over 6x median (one is the camera cut to the landing)',big[:6],out.get('errs') or '')
        await br.close()
asyncio.run(main())
# measured Jan 1 2027: 242 of 391 replay frames showed no movement before the fix, 0 after
