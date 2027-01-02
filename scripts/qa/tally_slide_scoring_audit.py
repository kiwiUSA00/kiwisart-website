# Tally Duel and Tally Slide (daily + all 50 Levels): an independent re-count of every clear in thousands of random and greedy turns.
# For each turn it works out, with its own code, which rows and columns hit their total, what the points should be
# (totals cleared x lines at once x combo, x1.5 for a chain where that rule is on, x2 lines, gems, stones) and what the
# board and totals should look like afterwards, and compares that with what the game did.
# It adds a temporary hook to the two pages while it runs and removes it again.
import sys,asyncio,json,subprocess;sys.path.insert(0,'/tmp/sv');from lib import *
ROOT='/home/claude/kiwisart-website/'
HOOK2={'slideduel/index.html':'window.__dbg={TS:TS,lvc:null,total:TS_TOTAL};window.__ts={','slide/index.html':'window.__dbg={TS:TS,lvc:n=>tsLvC(n),nlv:(typeof TS_LEVELS!=="undefined"?TS_LEVELS.length:0)};window.__ts={'}
AUDIT=r"""
async(arg)=>{const TS=__dbg.TS,out={turns:0,clears:0,multi:0,chains:0,combos:0,bad:[],maxPts:0,cfgs:0};
 const R=TS.rng(arg.seed);
 function check(g0,m,who,tag){
   const pre=TS.clone(g0);TS.slide(pre,m[0]);if(!TS.enter(pre,m[1],m[2],m[3]))return null;
   const y=TS.clone(g0);const t=TS.turn(y,...m);if(!t){out.bad.push(tag+' turn refused a legal move');return null;}
   // ---- independent count ----
   const N=pre.N;let P=pre.pieces.map(p=>({id:p.id,c:p.c.map(x=>x.slice()),v:p.v.slice(),x2:p.x2,st:p.st})),rows=pre.rows.slice(),cols=pre.cols.slice(),ti=pre.ti,gems=(pre.gems||[]).map(x=>x.slice());
   let pts=0,base=0,passes=0,lines=0,gemN=0,stN=0,first=null;
   for(let k=0;k<12;k++){const rs=Array(N).fill(0),cs=Array(N).fill(0),rn=Array(N).fill(0),cn=Array(N).fill(0);P.forEach(p=>p.c.forEach(([r,c],i)=>{rs[r]+=p.v[i];cs[c]+=p.v[i];rn[r]++;cn[c]++;}));
     const cr=[],cc=[];for(let i=0;i<N;i++){if(rn[i]>=pre.minN&&rs[i]===rows[i])cr.push(i);if(cn[i]>=pre.minN&&cs[i]===cols[i])cc.push(i);}
     if(!cr.length&&!cc.length)break;if(!first)first=[cr.slice(),cc.slice()];
     const dR=new Set(),dC=new Set();P.forEach(p=>{if(p.x2)p.c.forEach(([r,c])=>{dR.add(r);dC.add(c);});});
     let tot=0;cr.forEach(i=>tot+=rows[i]*(dR.has(i)?2:1));cc.forEach(i=>tot+=cols[i]*(dC.has(i)?2:1));const n=cr.length+cc.length;base+=tot*n;lines+=n;passes++;
     const gone=(r,c)=>cr.includes(r)||cc.includes(c);gemN+=gems.filter(([r,c])=>gone(r,c)).length;gems=gems.filter(([r,c])=>!gone(r,c));stN+=P.filter(p=>p.st&&gone(p.c[0][0],p.c[0][1])).length;
     P.forEach(p=>{const kc=[],kv=[];p.c.forEach(([r,c],i)=>{if(!gone(r,c)){kc.push([r,c]);kv.push(p.v[i]);}});p.c=kc;p.v=kv;});P=P.filter(p=>p.c.length);
     P.forEach(p=>{p.c=p.c.map(([r,c])=>[r+cr.filter(x=>x>r).length,c-cc.filter(x=>x<c).length]);});
     const nt=()=>Math.min(pre.cap,pre.tq[ti++%pre.tq.length]);const nr=cr.map(()=>nt()),nc=cc.map(()=>nt());rows=nr.concat(rows.filter((_,i)=>!cr.includes(i)));cols=cols.filter((_,i)=>!cc.includes(i)).concat(nc);
     if(pre.gemN){/* new gems are placed by the game; not re-derived here */break;}}
   const combo=passes?(g0.combo||0)+1:0;if(passes){pts=base*combo;if(pre.chainB&&passes>1)pts=Math.round(pts*1.5);pts+=gemN*(pre.gemV||0)+stN*10;}
   const cl=t.last,got=t.score-g0.score;out.turns++;
   const gemsOn=!!pre.gemN;
   if(!!cl!==!!passes&&!gemsOn)out.bad.push(tag+' clear mismatch: game '+(cl?'cleared':'did not clear')+', count says '+(passes?'clear':'none'));
   if(cl){out.clears++;if(cl.n>1)out.multi++;if(cl.chain>1)out.chains++;if(cl.combo>1)out.combos++;out.maxPts=Math.max(out.maxPts,got);
     if(JSON.stringify([cl.passes[0].rows,cl.passes[0].cols])!==JSON.stringify(first))out.bad.push(tag+' first lines differ '+JSON.stringify([cl.passes[0].rows,cl.passes[0].cols])+' vs '+JSON.stringify(first));
     if(!gemsOn||cl.chain===1){if(got!==pts)out.bad.push(tag+' points: game +'+got+', count +'+pts+' (base '+base+', combo '+combo+', passes '+passes+')');
       if(JSON.stringify(t.rows)!==JSON.stringify(rows)||JSON.stringify(t.cols)!==JSON.stringify(cols))out.bad.push(tag+' totals after clear differ');
       const key=a=>JSON.stringify(a.filter(p=>!p.st||1).map(p=>[p.c,p.v]).sort());const tp=t.pieces.filter(p=>p.id!==t.newStone);if(key(tp)!==key(P))out.bad.push(tag+' board after clear differs');}}
   // nothing finished may be left standing, and every total must be in range
   const sm=TS.sums(t);for(let i=0;i<N;i++){if(sm.rn[i]>=t.minN&&sm.rs[i]===t.rows[i])out.bad.push(tag+' a finished row was left on the board');if(sm.cn[i]>=t.minN&&sm.cs[i]===t.cols[i])out.bad.push(tag+' a finished column was left on the board');
     for(const v of [t.rows[i],t.cols[i]])if(!(v>=arg.lo&&v<=Math.max(arg.hi,t.cap))||(!arg.odd&&v%2))out.bad.push(tag+' total out of range: '+v);}
   return t;}
 for(const cfg of arg.cfgs){out.cfgs++;arg.lo=cfg.lo||10;arg.hi=cfg.hi||20;arg.odd=cfg.odd||0;
   for(let gi=0;gi<arg.games;gi++){let g=TS.newGame(Math.floor(R()*2e9)+1,cfg.n||6,cfg.c);const lim=cfg.turns;
     {const sm=TS.sums(g);for(let i=0;i<g.N;i++){if(sm.rn[i]&&sm.rs[i]===g.rows[i])out.bad.push(cfg.tag+' starts with a finished row');if(sm.cn[i]&&sm.cs[i]===g.cols[i])out.bad.push(cfg.tag+' starts with a finished column');}}
     for(let k=0;k<lim&&!g.over;k++){const ms=TS.moves(g);if(!ms.length)break;let m=ms[Math.floor(R()*ms.length)];
       if(R()<.6){let best=-1;for(let j=0;j<Math.min(ms.length,60);j++){const c=ms[Math.floor(R()*ms.length)],t=TS.turn(TS.clone(g),...c);if(t&&t.score-g.score>best){best=t.score-g.score;m=c;}}}
       const t=check(g,m,k%2,cfg.tag+' g'+gi+' t'+k);if(!t)break;g=t;if(out.bad.length>25)return out;}
     if(out.turns%400===0)await new Promise(r=>setTimeout(r,0));}}
 return out;}
"""
async def main():
    bad=0
    for f,h in HOOK2.items():
        s=open(ROOT+f,encoding='utf-8').read();assert s.count('window.__ts={')==1,f;open(ROOT+f,'w',encoding='utf-8').write(s.replace('window.__ts={',h))
    try:
        async with async_playwright() as pw:
            br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=ARGS)
            out={};c,p=await newpage(br,'slideduel',out);await p.goto('https://kiwisart.com/slideduel/',wait_until='load');await p.wait_for_timeout(1200)
            r=await p.evaluate(AUDIT,{'seed':4242,'games':int(sys.argv[1]) if len(sys.argv)>1 else 150,'cfgs':[{'tag':'duel','c':None,'turns':20}]})
            print('Tally Duel:',{k:v for k,v in r.items() if k!='bad'},'PROBLEMS',len(r['bad']));[print('   ',b) for b in r['bad'][:8]];bad+=len(r['bad']);await c.close()
            out={};c,p=await newpage(br,'slide',out);await p.goto('https://kiwisart.com/slide/',wait_until='load');await p.wait_for_timeout(1200)
            nlv=await p.evaluate("__dbg.nlv||50");cf=await p.evaluate("(n)=>{const a=[];for(let i=1;i<=n;i++){const L=__dbg.lvc(i);if(!L)continue;a.push({tag:'level '+i,n:L.n||6,lo:L.lo||10,hi:L.hi||20,odd:L.odd||0,turns:L.end?30:(L.lim||20),c:{lim:L.end?0:(L.lim||20),lo:L.lo||10,hi:L.hi||20,x2:L.x2||0,chain:L.chain||0,gems:L.gems||0,odd:L.odd||0,stone:L.stone||0,ice:L.ice||0}});}return a}",nlv)
            r=await p.evaluate(AUDIT,{'seed':777,'games':150,'cfgs':[{'tag':'daily','c':{'lim':20},'turns':20}]})
            print('Tally Slide daily:',{k:v for k,v in r.items() if k!='bad'},'PROBLEMS',len(r['bad']));[print('   ',b) for b in r['bad'][:8]];bad+=len(r['bad'])
            r=await p.evaluate(AUDIT,{'seed':99,'games':12,'cfgs':cf})
            print('Tally Slide Levels (%d levels):'%len(cf),{k:v for k,v in r.items() if k!='bad'},'PROBLEMS',len(r['bad']));[print('   ',b) for b in r['bad'][:12]];bad+=len(r['bad'])
            await br.close()
    finally:
        subprocess.run(['git','-C',ROOT,'checkout','slideduel/index.html','slide/index.html'])
    print('PROBLEMS',bad)
asyncio.run(main())
