# One "step" of real play per game, evaluated inside the game's own script scope every tick until the level is finished.
# Each step either makes the game's own input call with a move taken from the puzzle's solution, or (where the input is a
# drag) sets the board to the solved position and calls the game's own check. The game's own code decides it is solved.
SIXLIKE="if(!anim&&!busy){const SIM=(typeof SX!=='undefined'?SX:IF);const q=solveFrom(S.mv);if(q&&q.length){const m=q[0],st=SIM.sim(S.p,S.mv);if(m[0]===0){sel=null;pick({k:'p',i:m[1]});place(m[2]);}else if(m[0]===1){sel=null;pick({k:'p',i:m[1]});$('xPark').click();}else{const s=st.tray.indexOf(m[1]);sel=null;pick({k:'t',s:s,d:m[1]});place(m[2]);}}else if(q===undefined){S.mv=[];render();}}"
D={
 'overlap':"if(!busy){S.dr=null;S.p.sol.forEach((d,i)=>{S.at[i]={a:d.a,b:d.b,va:d.va,vb:d.vb}});S.z=S.at.map((_,i)=>i);save();render();updateUI();oCheck();}",
 'sixes':SIXLIKE,'infill':SIXLIKE,
 'spokes':"if(!busy){const q=solPlacements(S).find(x=>!S.pl.some(y=>y.d===x.d));if(q){sel=-1;pick(q.d);if(S.tray[q.d][0]!==q.va)pick(q.d);tapCell(q.a);tapCell(q.b);}}",
 'ripple':"{const u=usedSet();const k=S.p.sol.findIndex((c,i)=>!u.has(i));if(k>=0){S.sel=k;tryDrop(S.p.sol[k]);}}",
 'bounce':"if(!anim&&!busy){const i=S.o.findIndex((v,k)=>v!==S.p.s[k]);if(i>=0)flip(i);else $('bGo').click();}",
 'linkup':"if(!busy){S.cur=S.p.slice();render();enter();}",
 'crease':"if(!busy){const add=S.p.c.find(i=>!S.c.includes(i)),rem=S.c.find(i=>!S.p.c.includes(i));if(add!=null)toggle(add);else if(rem!=null)toggle(rem);}",
 'lineup':"if(!busy){const N=NN();const r=S.p.w.findIndex((_,k)=>!solvedRow(k));if(r>=0){S.row=r;freshRow();S.typed=S.p.w[r].split('');enter();}}",
}
D.update({
 'rain':"if(!anim&&!busy){const i=S.a.findIndex((v,k)=>v!==S.p.h[k]);if(i>=0){if(S.a[i]!=null){sel={slot:i};tapSlot(i);}else{const k=tray().indexOf(S.p.h[i]);sel=null;tapTray(k);tapSlot(i);}}else{const b=[...document.querySelectorAll('main button')].find(b=>/rain|pour|storm/i.test(b.innerText)&&!b.disabled&&b.getClientRects().length);if(b)b.click();}}",
 'herd':"if(!busy){const T=solvedGrid(S.p),lc=lockedCells();const p=S.grid.findIndex((v,k)=>v!==T[k]&&!lc.has(k));if(p>=0){const q=S.grid.indexOf(T[p]);trySwap(p,q);}}",
 'twofold':"if(!busy){const u=tfUnsorted();if(u!=null)tfSort(u,S.p.w[u].t);else{const i=S.p.w.findIndex((_,k)=>!S.found.includes(k));if(i>=0){tfPath=S.p.w[i].c.slice();tfSubmit();}}}",
 'blanks':"if(!busy){if(!window.__plan){const memo={};const dfs=mv=>{const st=BL.sim(S.p,mv);if(st.res==='win')return mv;if(st.res)return null;const key=st.h.join(',')+'|'+mv.length;if(memo[key])return null;memo[key]=1;for(let i=0;i<st.h.length;i++){if(!st.h[i])continue;const r=dfs(mv.concat(i));if(r)return r;}return null;};window.__plan=dfs([])||[];}const m=window.__plan[S.mv.length];if(m!=null)tap(m);}",
 'strike':"if(!busy){const r=S.k.findIndex((c,k)=>c!==S.p.p[k]);if(r>=0)tap(r,S.p.p[r]);else check();}",
 'trace':"if(!busy){const w=S.p[S.i];if(S.typed.length<w.length)typeKey(w[S.typed.length]);else submit();}",
 'wordlite':"if(!busy){const ks=Object.keys(S.p.m);const bad=Object.keys(S.m).find(k=>!(k in S.p.m));const k=bad||ks.find(k=>S.m[k]!==S.p.m[k]);if(k){const [r,c]=k.split(',').map(Number);tapCell(r,c);}else check();}",
 'tilt':"{const d='UDLR'.indexOf(S.p.sol[S.moves.length]);if(d>=0)doMove(d);}",
 'exitwords':"if(!busy){const pl=plan(S.ex);if(pl&&pl[S.ex.length]!=null)tap(pl[S.ex.length]);}",
 'keypad':"if(!busy){const i=S.g.findIndex((v,k)=>v!==S.p.s[k]);if(i>=0){pick(i);put(S.p.s[i]);}else check();}",
 'wordscales':"if(!busy&&!drawScale.anim){const t=solSides(S,S.fl||0);const i=S.sd.findIndex((v,k)=>v!==t[k]);if(i>=0)move(i,t[i]);else $('bWeigh').click();}",
})
D.update({
 'glint':"if(!anim&&!busy){const pre=S.mv.every((m,j)=>S.p.line[j]===m);const q=pre?S.p.line.slice(S.mv.length):GL.solve(S.p,S.mv,120000);if(q&&q.length){const [c,r,c2,r2]=GL.swapCells(S.p,q[0]);trySwap(c,r,c2,r2);}}",
 'snapshot':"if(!busy){if(S.phase==='look')endLook();else if(S.phase==='find'){const i=S.p.c.find(x=>!S.found.includes(x));if(i!=null)tap(i);}}",
 'spark':"if(!anim&&!busy){const need=S.p.s.find(i=>!pick.includes(i)),extra=pick.find(i=>!S.p.s.includes(i));if(extra!=null)tap(extra);else if(need!=null)tap(need);else $('bGo').click();}",
 'twist':"if(!busy){const N=NN(),R=RR();let m=0;for(let i=0;i<R;i++){m=md(-S.c[i]+m,N);if(m){twist(i,m<=N/2?1:-1);break;}}}",
 'unfold':"if(!busy){const s=solFor(S,bestR(S,S.pl));const i=s.findIndex((v,k)=>!S.lk.includes(k)&&!same(S,k,S.pl[k],v));if(i>=0){put(i,s[i]);S.sel=null;save();render();updateUI();check();}else check();}",
 'tray':"if(!anim&&!busy){if(pend){/* a choice of melds is open */}const q=solveFrom(S.mv);if(q===undefined){S.mv=[];render();}else if(q&&q.length){const [i,j]=q[0];pend=null;tap(i);if(pend)commit(i,j);}}",
 'strokes':"if(!anim&&!busy){const q=solveFrom(S.mv);if(q&&q.length)act(q[0]);}",
})
D.update({
 'shut':"(()=>{if(anim||busy)return;const key=g=>g.slice().sort((a,b)=>a-b).join();const done=new Set(S.paid.map(x=>key(x.g)));const g=S.p.sol.find(g=>!done.has(key(g)));if(!g)return;const x=sel.find(i=>!g.includes(i));if(x!=null){tap(x);return;}const n=g.find(i=>!sel.includes(i));if(n!=null){tap(n);return;}$('sShut').click();})()",
 'eights':"(()=>{if(anim||busy)return;const [s,r]=want();const q=solve(S.p.h,S.pl.map(x=>x[0]),s,r);if(!q){S.pl.pop();render();return;}if(!q.length)return;const [i,t]=q[0];if(pend===i){document.querySelector('#esuits button[data-s=\"'+t+'\"]').click();return;}tap(i,document.querySelector('.ecard[data-i=\"'+i+'\"]'));})()",
 'zilch':"(()=>{if(anim||busy)return;const a=S.p.acts[S.acts.length];if(!a)return;if(S.pend){const w=a[2];const x=kept.find(i=>!w.includes(i));if(x!=null){ztoggle(x);return;}const n=w.find(i=>!kept.includes(i));if(n!=null){ztoggle(n);return;}$('zKeep').click();return;}if(a[0]==='b'){$('zBank').click();return;}if(S.k>a[1]){$('zMinus').click();return;}if(S.k<a[1]){$('zPlus').click();return;}$('zGo').click();})()",
 'rack':"(()=>{if(anim||busy)return;const C=cur();const where=t=>C.rack.includes(t)?'rack':C.sets.findIndex(s=>s.includes(t));for(const g of S.p.sol){const w=where(g[0]);if(w==='rack'){moveTo('new',g[0]);return;}const f=C.sets[w].find(x=>!g.includes(x));if(f!=null){moveTo('new',f);return;}}for(const g of S.p.sol){const w=where(g[0]);const t=g.find(x=>where(x)!==w);if(t!=null){moveTo(w,t);return;}}})()",
 'line':"(()=>{if(anim||busy)return;const q=solveFrom(S.mv);if(q===undefined){S.mv=[];render();return;}if(q&&q.length){const [k,x,e]=q[0];pend=null;commit(k,x,e);}else if(q===null&&S.mv.length){S.mv.pop();render();}})()",
 'topdog':"(()=>{if(anim||busy)return;const q=TD.solve(S.p,S.mv);if(q&&q.length)move(q[0]);else if(!q&&S.mv.length){S.mv.pop();render();}})()",
 'shoe':"(()=>{if(busy)return;const G=S.G,s=S.s;if(s.phase==='over')return;const r=hrng(S.p.s+s.pos*7+s.hand);if(s.phase==='bet')doAct('b'+Math.min(expertBet(G,s,100,r),s.boost+1));else doAct(expertPlay(G,s,100,r));})()",
})
D.update({
 'stack':"(()=>{if(busy)return;const G=S.G,s=S.s;if(s.i>=G.n)return;const m=expertMove(G,s,60,srng(S.p.s+s.i*31+s.log.length));if(m==='s'){const b=document.getElementById('bSpy')||[...document.querySelectorAll('button')].find(b=>/spy/i.test(b.textContent));b.click();return;}const k=parseInt(m.slice(1));flipOn=m.endsWith('f');playCard(k);})()",
})
D.update({
 'tumble':"(()=>{if(anim||busy)return;const G=S.G,s=S.s;if(s.scored.length>=G.hands.length)return;const b=solve(G,20,s),A=b.acts||[];const a=A[0];if(!a){const used=new Set(s.scored.map(x=>x.h));for(let h=0;h<G.hands.length;h++)if(!used.has(h)){scoreHand(h);return;}return;}if(a[0]==='s'){closePick&&0;scoreHand(+a.slice(1));return;}const sc=A.find(x=>x[0]==='s');S.aim=sc?+sc.slice(1):0;doTip(+a[1],+a[2]);})()",
 'speed':"(()=>{if(busy)return;const q=solveFrom(S.mv);if(q===undefined){S.mv=[];render();return;}if(q&&q.length){pend=null;commit(q[0]);}else if(q===null&&S.mv.length){S.mv.pop();render();}})()",
 'huddle':"(()=>{if(busy)return;const i=S.p.s.findIndex((t,i)=>!fixed(i)&&S.d[i].join()!==t.join());if(i<0)return;if(sel!==i){tapDie(i);return;}const tgt=S.p.s[i].join();const ks=Object.keys(mv);const seen=new Set([S.d[i].join()]);let q=ks.map(k=>[mv[k](S.d[i]),k]);while(q.length){const [d,k]=q.shift();const key=d.join();if(key===tgt){move(isNaN(+k)?k:+k);return;}if(seen.has(key))continue;seen.add(key);for(const k2 of ks)q.push([mv[k2](d),k]);}})()",
 'drop':"(()=>{if(anim||busy)return;const q=winFrom(S.mv);if(q)tap(q[S.mv.length]);else if(S.mv.length){S.mv.pop();render();}})()",
 'junction':"(()=>{if(busy)return;const G=S.G,s=S.s;if(s.turn>=G.turns)return;if(s.pick){let bk=-1,bv=-1e9;for(let k=0;k<5;k++){if(!canDraw(G,s,k))continue;const s1=cloneSt(s);act(G,s1,'d'+k);const v=dispatcher(G,40,s1).total;if(v>bv){bv=v;bk=k;}}if(bk>=0)doAct('d'+bk);return;}const b=dispatcher(G,70,s),a=b.acts&&b.acts[0];if(a){doAct(a);return;}for(let k=0;k<5;k++)if(canDraw(G,s,k)){doAct('d'+k);return;}})()",
 'gammon':"(()=>{if(anim||busy)return;const st=replay(S.hist,S.cur);if(st.res)return;if(!st.canMove){endTurn();return;}const win=winners(st);const nx=win.size?nextWinning(st,win):null;if(!nx){if(S.cur.length)S.cur.pop();else if(S.hist.length){S.hist.pop();}render();return;}sel=null;pickPt(nx.f);moveTo(nx.t);})()",
 'hop':"(()=>{if(anim||busy)return;const m=S.p.sol[S.mv.length];if(!m)return;if(sel!==m[0])pick(m[0]);moveTo(m[1]);})()",
 'wrap':"(()=>{if(anim||busy)return;const pre=S.mv.every((m,j)=>S.p.line[j]&&S.p.line[j][0]===m[0]&&S.p.line[j][1]===m[1]);const q=pre?S.p.line.slice(S.mv.length):WR.solve(S.p,S.mv,150000);if(q&&q.length)doMove(q[0]);})()",
 'flip':"(()=>{if(anim||busy)return;const i=S.p.line[S.mv.length];if(i!=null)tap(i);})()",
 'squeeze':"(()=>{if(anim||busy)return;const m=S.p.line[S.mv.length];if(!m)return;if(sel!==m[0])tap(m[0]);tap(m[1]);})()",
 'pinch':"(()=>{if(anim||busy)return;const i=S.p.line[S.mv.length];if(i!=null)tap(i);})()",
 'chomp':"(()=>{if(busy)return;const c=S.p.s[S.mv.length];if(c)move('urdl'.indexOf(c));})()",
})
D.update({
 'posts':"(()=>{if(anim||busy)return;const k=S.ks.length;if(k>=S.m.kicks.length)return;let b=null;try{b=bestFor(S.m,k,S.m.M||COACH,0);}catch(e){}if(b&&b.P!=null){S.P=b.P;S.H=b.H;S.C=b.C;}kickNow(false);})()",
 'pin':"(()=>{if(anim||busy||watchOn)return;const m=S.p.sol[S.mv.length];if(!m)return;aim=m[0];pace=m[1];putt();})()",
 'stones':"(()=>{if(anim||busy||watchOn)return;const m=S.p.sol[S.mv.length];if(!m)return;tx=m[0];ty=m[1];turn=m[2];sweep=m[3];throwStone();})()",
 'bowls':"(()=>{if(anim||busy||watchOn)return;const m=S.p.sol[S.mv.length];if(!m)return;tx=m[0];ty=m[1];turn=m[2];throwStone();})()",
 'slalom':"(()=>{window.__autoPro=1;if(S.res||anim())return;$('bThrow').click();})()",
 'sticky':"(()=>{if(anim||busy)return;if(S.appeal){S.appeal=false;}const k=S.balls.length;let best=null;for(const f of FLD)for(const s of STY)for(const l of LEN){const r=playBall(S.b,S.b.seed,k,f,s,S.pr,l,false,S.fm.B,S.fm.tough);if(r.out==='W'){best=[f,s,l];break;}}if(best){S.f=best[0];S.s=best[1];S.l=best[2];}bowlNow();})()",
})
SL="(()=>{const o=T();if(busy||!tsLive())return;let bs=-1e9,bm=null;for(const m of TS.moves(o.g)){const t=TS.turn(o.g,...m);const sc=((t.score||0)-(o.g.score||0))*100+(t.sc?(t.sc[0]-o.g.sc[0])*100:0)-t.pieces.reduce((a,x)=>a+x.c.length,0);if(sc>bs){bs=sc;bm=m;}}if(!bm)return;const [d,e,ln,or]=bm;o.side=e;const tg=tsTgt(o);if(e==='L'||e==='R')tg[0]=ln;else tg[1]=ln;o.ori=or;tsSwipe(d);})()"
D.update({
 'slide':SL,'slideduel':SL,
 'tally':"(()=>{if(S.solved)return;const have=new Set(S.placed.map(p=>p.id));const sol=S.puz.sol.find(x=>!have.has(x[0]));if(!sol)return;if(!S.draft){trayClick(sol[0]);cellClick(sol[1]);}for(let k=0;k<10&&S.draft;k++){const p=draftCells(S.draft);if(p.a===sol[1]&&p.b===sol[2]){if(p.va===sol[3]&&p.vb===sol[4]){commitDraft();renderAll();return;}flipDraft();}else rotateDraft();}})()",
 'split':"(()=>{if(!S||S.done)return;const c=S.cur.findIndex((v,i)=>!fixed[i]&&v!==P.sol[i]);if(c<0)return;const k=P.sol[c];active=k;beginTimer();const st={changes:new Map(),startK:k,moved:true};paintCell(st,c,k);undoStack.push([[c,st.changes.get(c)[0]]]);save();afterMove(st);})()",
 'balance':"(()=>{if(!S||S.done)return;const s=S.cur.findIndex((v,i)=>!fixed[i]&&v!==P.sol[i]);if(s<0)return;beginTimer();placeValue(P.sol[s],s);afterMove();})()",
 'lineuprun':"(()=>{if(!R||R.over||busy)return;if(fxBusy()){return;}while(typed.length)del();let w=cur();if(R.done.length>=2){for(let k=0;k<40;k++){const x=seqWord(R.seed,200+R.used+k);if(x!==w&&!R.gs.includes(x)&&inDict(x)){w=x;break;}}}for(const ch of w)press(ch);enter();})()",
})
O={'split':"[...document.querySelectorAll('button')].find(b=>b.querySelector('.go,.tick')&&b.getClientRects().length).click()",
   'balance':"[...document.querySelectorAll('button')].find(b=>b.querySelector('.go,.tick')&&b.getClientRects().length).click()"}
FIN={'tally':"S.solved&&S.doneOpen",'lineuprun':"R&&R.over&&!!document.querySelector('.modal.on')",'split':"S&&S.done&&!!document.querySelector('.doneOverlay:not([hidden]),#done:not([hidden]),.done:not([hidden])')",'balance':"S&&S.done&&!!document.querySelector('.doneOverlay:not([hidden]),#done:not([hidden]),.done:not([hidden])')"}
def BOT(body,ms=16): return "if(!window.__bot){window.__bn=0;window.__bot=setInterval(()=>{try{window.__bn++;"+body+"}catch(e){window.__de=String(e&&e.stack||e)}},%d);}"%ms
D.update({
 'jam':"if(S.st==='play'&&!fx.length){const s=JM.solve(S.D,S.g.pos);if(s&&s.first)window.__g.mv(s.first[0],s.first[1]);}",
 'knight':"if(S.st==='play'&&!busy&&!tw.length){const s=KN.solve(S.D,S.g.pos,S.g.mask);if(s&&s.first>=0)tap(s.first);else if(!s)undo();}",
 'crowns':"(()=>{if(S.st!=='play'||ph!=='play'||fx.length)return;const D=S.D,g=S.g,n=D.N*D.N;for(let c=0;c<n;c++)if(g.m[c]===2&&D.sol[c]!==1){tap(c);return;}for(let c=0;c<n;c++)if(D.sol[c]===1&&g.m[c]!==2){tap(c);return;}})()",
 'tiles':"(()=>{if(S.st!=='play'||ph!=='play'||fx.length)return;const m=TL.move(S.D,S.g);if(m){sel=-1;tap(m[0]);tap(m[1]);}else if(S.g.left>0)$('bShuf').click();})()",
 'pyramid':"(()=>{if(S.st!=='play')return;if(!window.__pp){const r=PY.solve({pyr:S.D.pyr,stock:S.D.stock},S.D.C.pass,3000000);window.__pp=r.path||[];window.__pi=0;}const m=window.__pp[window.__pi++];if(!m){return;}sel=null;if(m[0]==='k')tap(['p',m[1]]);else if(m[0]==='kw')tap(['w']);else if(m[0]==='pp'){tap(['p',m[1]]);tap(['p',m[2]]);}else if(m[0]==='pw'){tap(['p',m[1]]);tap(['w']);}else doDraw();})()",
 'chain':"(()=>{if(S.st!=='play')return;const B=S.D.bestWords||[],n=S.g.words.length;if(n<B.length&&n<S.D.n){window.__g.type(B[n]);enter();}else $('bFin').click();})()",
 'crossing':BOT("if(!S||S.st!=='play'||ph!=='play')return;const D=S.D,st=S.g,W=CR.W,n=Math.floor(st.t*20);if(dead||vis.t<.75||st.t<(window.__ct||0))return;const safeFor=(row,fx,t,dur)=>{const L=D.rows[row];for(let u=0;u<=dur+1e-6;u+=.05){const x=L.k==='river'?fx+L.dir*L.sp*u:fx;if(CR.at(D,row,x,t+u)!=='ok')return false;}return true;};const tryHop=(d,dur)=>{let row=st.row,fx=st.fx;if(d===1)row++;else if(d===3)row--;else fx+=d===0?1:-1;if(row<0||row>D.top)return false;if(D.rows[row].k!=='river'){fx=Math.round(fx);if(fx<0||fx>W-1)return false;}return safeFor(row,fx,st.t,dur);};const L=D.rows[st.row],up=Math.min(D.top,st.row+1),wet=k=>k==='river'||k==='stones';if(tryHop(1,wet(D.rows[up].k)?.7:.55)){hop(1);window.__ct=st.t+.2;return;}if(!safeFor(st.row,st.fx,st.t,.5)){for(const d of [0,2,3]){if(tryHop(d,.6)){hop(d);window.__ct=st.t+.2;break;}}return;}if(wet(L.k)||wet(D.rows[up].k)){const d=((n>>5)&1)?0:2;if(((n>>3)&1)&&tryHop(d,.6)){hop(d);window.__ct=st.t+.2;}}",30),
 'brick':BOT("if(!S||S.st!=='play'||ph!=='play')return;const g=S.g,b=g.b;if(b.stuck){window.__g.serve();return;}let tx=b.x;if(b.vy<0){const live=S.D.bricks.filter((q,k)=>g.hp[k]>0),tg=live[(window.__bn>>7)%Math.max(1,live.length)]||{x:BR.W/2},want=Math.max(-.8,Math.min(.8,(tg.x+BR.BW/2-b.x)/6));tx=b.x-want*S.D.C.pw/2;}px=tx;"),
 'puck':BOT("if(!S||S.st!=='play'||ph!=='play')return;const g=S.g,p=g.p,m=g.m[0],W=PU.W,H=PU.H,now=performance.now();if(p.y>H/2+.6){tgt=[Math.max(1,Math.min(W-1,p.x)),1.2];window.__ps=0;return;}const gx=W/2-p.x,gy=H-p.y,l=Math.hypot(gx,gy),ux=gx/l,uy=gy/l;const bx=Math.max(.55,Math.min(W-.55,p.x-ux*1.05)),by=Math.max(.55,Math.min(H/2-.55,p.y-uy*1.05));if(window.__ps&&now-window.__ps<650){tgt=[p.x+ux*1.2,Math.min(H/2-.55,p.y+uy*1.2)];return;}window.__ps=0;if(Math.hypot(m.x-bx,m.y-by)<.3||(window.__pa&&now-window.__pa>1600)){window.__ps=now;window.__pa=0;return;}if(!window.__pa)window.__pa=now;tgt=[bx,by];"),
 'labyrinth':BOT("if(!S||S.st!=='play'||ph!=='play')return;const D=S.D,b=S.b,P=D.path;if(window.__k==null||window.__lb&&Math.hypot(b.x-window.__lb[0],b.y-window.__lb[1])>.8){let bi=0,bd=1e9;P.forEach((q,i)=>{const d=Math.hypot(q[0]-b.x,q[1]-b.y);if(d<bd){bd=d;bi=i;}});window.__k=Math.min(P.length-1,bi+(bd<.3?1:0));}window.__lb=[b.x,b.y];const tg=P[Math.min(P.length-1,window.__k)];let ax=tg[0]-b.x,ay=tg[1]-b.y;for(const o of D.holes){const dx=b.x-o.x,dy=b.y-o.y,d=Math.hypot(dx,dy);if(d<o.r+.42){ax+=dx/d*(o.r+.42-d)*3.2;ay+=dy/d*(o.r+.42-d)*3.2;}}const gain=2.2;tgt=[Math.max(-1,Math.min(1,(ax*gain-b.vx*.55)/2)),Math.max(-1,Math.min(1,(ay*gain-b.vy*.55)/2))];if(Math.hypot(tg[0]-b.x,tg[1]-b.y)<.3&&window.__k<P.length-1)window.__k++;"),
 'pinball':BOT("if(!S||S.st!=='play'||ph!=='play')return;const w=S.w,b=w.b,now=performance.now();if(ready()){if(!charge){release('L');release('R');window.__on=0;press(-1,'bot');window.__t0=now;}else if(now-window.__t0>760)release('bot');return;}const act=w.t<45;const near=act&&b.y<2.9&&b.y>.5&&b.x>1.8&&b.x<7.6&&b.vy<2;if(near&&!window.__on){press(0,'L');press(1,'R');window.__on=1;window.__tn=now;}if(window.__on&&now-window.__tn>230){release('L');release('R');window.__on=0;}"),
 'drift':BOT("if(!S||S.st!=='play')return;if(ph==='ready'){IN.drag=null;IN.brk=false;if(S.best){const k=$('bKeep');if(k&&!k.hidden){k.click();return;}}startLap();return;}if(ph!=='run'||!C)return;const T=S.T;if(!window.__pv)window.__pv=DR.profile(T,.5);const pv=window.__pv,c=C,v=Math.max(c.vx,1),look=5+.4*v,si=DR.wrap(c.i+Math.round(look/T.ds),T.N),p=T.P[si],dx=p[0]-c.x,dy=p[1]-c.y,cp=Math.cos(c.psi),sp=Math.sin(c.psi),lx=dx*cp+dy*sp,ly=-dx*sp+dy*cp,eta=Math.atan2(ly,lx),want=Math.atan2(2*DR.WB*Math.sin(eta),Math.hypot(lx,ly)),vt=pv[DR.wrap(c.i+Math.round(v*.12/T.ds),T.N)],s=Math.max(-1,Math.min(1,want/DR.dmax(c.vx)));IN.drag=1;IN.dv=-s;IN.brk=v>vt+.8;"),
 'biathlon':BOT("if(!S||S.st!=='play')return;if(ph==='ready'||ph==='ski'){window.__g.setPush(true);return;}if(ph==='range'&&cd<=0&&shots<5){let i=0;while(i<5&&down[i])i++;if(i>=5)return;const w=BI.wob(S.D,st.H,rt,bout===1);aim=[(i-2)*BI.SPACE-w[0]-S.D.wind*BI.WK,-w[1]];fire();}",30),
})
D['lineupduel']="(()=>{if(!D||D.over||busy||D.turn!==1)return;let r=-1;for(let k=0;k<N;k++)if(!D.solved[k]){r=k;break;}if(r<0)return;pickRow(r);const a=D.w[r];for(let c=0;c<N;c++)if(!typed[c])press(a[c]);enter();})()"
FIN['lineupduel']="D&&D.over&&!!document.querySelector('.modal.on')"
MISS={
 'sticky':"(()=>{if(anim||busy)return;if(S.appeal){S.appeal=false;}const k=S.balls.length;let best=null;for(const f of FLD)for(const s of STY)for(const l of LEN){const r=playBall(S.b,S.b.seed,k,f,s,S.pr,l,false,S.fm.B,S.fm.tough);if(r.out!=='W'){best=[f,s,l];break;}}if(best){S.f=best[0];S.s=best[1];S.l=best[2];}bowlNow();})()",
 'shoe':"(()=>{if(busy)return;const s=S.s;if(s.phase==='over')return;if(s.phase==='bet')doAct('b1');else doAct('s');})()",
 'stack':"(()=>{if(busy)return;const G=S.G,s=S.s;if(s.i>=G.n)return;flipOn=false;playCard(0);})()",
 'tumble':"(()=>{if(anim||busy)return;const G=S.G,s=S.s;const used=new Set(s.scored.map(x=>x.h));for(let h=0;h<G.hands.length;h++)if(!used.has(h)){scoreHand(h);return;}})()",
 'junction':"(()=>{if(busy)return;const G=S.G,s=S.s;if(s.turn>=G.turns)return;for(let k=0;k<5;k++)if(canDraw(G,s,k)){doAct('d'+k);return;}})()",
 'posts':"(()=>{if(anim||busy)return;if(S.ks.length>=S.m.kicks.length)return;S.P=20;S.H=10;S.C=0;kickNow(false);})()",
}
