/* Break: rules. A daily pool table. Clear the numbered balls: the cue ball must strike the lowest ball first, and any ball that drops counts.
   Every day the cloth runs a little faster or slower and the cushions bounce a little more or less: learn it from your first shots.
   Table units are metres: x across (-W/2..W/2), y along (-L/2..L/2). The same shot always gives the same result. */
const BK=(function(){
  function rng(s){s=(s>>>0)||7;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  const W=.99,L=1.98,R=.028575,HX=W/2,HY=L/2,PK=[[-HX,-HY,.082],[HX,-HY,.082],[-HX,0,.066],[HX,0,.066],[-HX,HY,.082],[HX,HY,.082]],HEAD=[0,-L/4],PMIN=.6,PMAX=6.5;
  const CFG={easy:{t:'Three ball',n:3,guide:3,v:.12,max:14},medium:{t:'Five ball',n:5,guide:2,v:.2,max:22},hard:{t:'Seven ball',n:7,guide:1,v:.28,max:30},insane:{t:'Nine ball',n:9,guide:0,v:.34,max:40}};
  function day(seed,lv){const C=CFG[lv],r=rng(seed*37+{easy:1,medium:2,hard:3,insane:4}[lv]);r();const SPD=+(1+(r()*2-1)*C.v).toFixed(3),CU=+(.76*(1+(r()*2-1)*C.v*.6)).toFixed(3),b=[{id:0,x:HEAD[0],y:HEAD[1]}];
    for(let id=1;id<=C.n;id++){for(let tr=0;tr<400;tr++){const x=(r()*2-1)*(HX-.11),y=(r()*2-1)*(HY-.11);if(b.some(o=>Math.hypot(o.x-x,o.y-y)<(o.id?.13:.24)))continue;if(PK.some(p=>Math.hypot(p[0]-x,p[1]-y)<.16))continue;b.push({id,x:+x.toFixed(4),y:+y.toFixed(4)});break;}}
    return {lv,C,seed,SPD,CU,start:b};}
  /* one shot: the cue ball leaves at angle ang (radians, 0 = +x) and speed pow. st: [{id,x,y}] of the balls on the table.
     Returns {fr:[[x,y,...] per frame at 60 a second, in the order of st, NaN once potted], ev:[{f,k,sp}], first, pot:[ids], scratch, end:[{id,x,y}]} */
  function shoot(D,st,ang,pow){const n=st.length,x=st.map(b=>b.x),y=st.map(b=>b.y),vx=new Array(n).fill(0),vy=new Array(n).fill(0),on=new Array(n).fill(true),dt=1/300,dec=.2/D.SPD,fr=[],ev=[],pot=[];let first=-1,scratch=false;
    const c=st.findIndex(b=>b.id===0);vx[c]=Math.cos(ang)*pow;vy[c]=Math.sin(ang)*pow;
    for(let s=0;s<300*16;s++){let mov=false;
      for(let i=0;i<n;i++){if(!on[i])continue;const sp=Math.hypot(vx[i],vy[i]);if(sp<.004){vx[i]=vy[i]=0;continue;}mov=true;const ns=Math.max(0,sp-dec*dt);vx[i]*=ns/sp;vy[i]*=ns/sp;x[i]+=vx[i]*dt;y[i]+=vy[i]*dt;
        let gone=false;for(const p of PK){if(Math.hypot(x[i]-p[0],y[i]-p[1])<p[2]){gone=true;break;}}if(!gone&&(Math.abs(x[i])>HX+R||Math.abs(y[i])>HY+R))gone=true;
        if(gone){on[i]=false;vx[i]=vy[i]=0;if(st[i].id===0)scratch=true;else pot.push(st[i].id);ev.push({f:fr.length,k:'pot',sp,i});continue;}
        const nearC=Math.abs(x[i])>HX-.075&&Math.abs(y[i])>HY-.075,nearS=Math.abs(y[i])<.058;
        if(!nearC){if(!nearS){if(x[i]<-HX+R&&vx[i]<0){x[i]=-HX+R;vx[i]*=-D.CU;vy[i]*=.96;ev.push({f:fr.length,k:'cush',sp});}else if(x[i]>HX-R&&vx[i]>0){x[i]=HX-R;vx[i]*=-D.CU;vy[i]*=.96;ev.push({f:fr.length,k:'cush',sp});}}
          if(y[i]<-HY+R&&vy[i]<0){y[i]=-HY+R;vy[i]*=-D.CU;vx[i]*=.96;ev.push({f:fr.length,k:'cush',sp});}else if(y[i]>HY-R&&vy[i]>0){y[i]=HY-R;vy[i]*=-D.CU;vx[i]*=.96;ev.push({f:fr.length,k:'cush',sp});}}}
      for(let i=0;i<n;i++){if(!on[i])continue;for(let j=i+1;j<n;j++){if(!on[j])continue;const dx=x[j]-x[i],dy=y[j]-y[i],d=Math.hypot(dx,dy);if(d>=2*R||d===0)continue;const nx=dx/d,ny=dy/d,rv=(vx[j]-vx[i])*nx+(vy[j]-vy[i])*ny,o=(2*R-d)/2;x[i]-=nx*o;y[i]-=ny*o;x[j]+=nx*o;y[j]+=ny*o;if(rv>=0)continue;
          const k=-(1+.96)*rv/2;vx[i]-=k*nx;vy[i]-=k*ny;vx[j]+=k*nx;vy[j]+=k*ny;if(first<0&&(i===c||j===c))first=st[i===c?j:i].id;ev.push({f:fr.length,k:'hit',sp:-rv});}}
      if(s%5===0){const row=[];for(let i=0;i<n;i++){row.push(on[i]?x[i]:NaN,on[i]?y[i]:NaN);}fr.push(row);}if(!mov)break;}
    return {fr,ev,first:first<0?0:first,pot,scratch,end:st.map((b,i)=>({id:b.id,x:x[i],y:y[i],on:on[i]})).filter(b=>b.on||b.id===0).map(b=>({id:b.id,x:b.on?+b.x.toFixed(4):NaN,y:b.on?+b.y.toFixed(4):NaN}))};}
  const lowest=st=>st.reduce((m,b)=>b.id&&(m===0||b.id<m)?b.id:m,0);
  /* after a shot: the new table, whether it was a foul and why. A foul costs one extra shot. */
  function apply(D,st,res){const low=lowest(st),why=res.scratch?'scratch':res.first===0?'miss':res.first!==low?'wrong':'';let nb=res.end.filter(b=>b.id===0||!res.pot.includes(b.id));const cue=nb.find(b=>b.id===0);
    if(res.scratch||isNaN(cue.x)){let px=HEAD[0],py=HEAD[1];for(let k=0;k<60&&nb.some(b=>b.id&&Math.hypot(b.x-px,b.y-py)<2.2*R);k++){px=HEAD[0]+((k%7)-3)*.07;py=HEAD[1]-Math.floor(k/7)*.07;}cue.x=px;cue.y=py;}
    return {st:nb,foul:!!why,why,cost:why?2:1,done:!nb.some(b=>b.id)};}
  /* what the cue ball meets first on line ang: {x,y (where the cue ball will be), id (ball struck, 0 for a cushion), ox,oy (the way the struck ball leaves), cx,cy (the way the cue ball leaves)} */
  function guide(st,ang){const c=st.find(b=>b.id===0),ux=Math.cos(ang),uy=Math.sin(ang);let best=1e9,hit=null;for(const b of st){if(!b.id)continue;const dx=b.x-c.x,dy=b.y-c.y,t=dx*ux+dy*uy;if(t<=0)continue;const p2=dx*dx+dy*dy-t*t;if(p2>=4*R*R)continue;const s=t-Math.sqrt(4*R*R-p2);if(s<best){best=s;hit=b;}}
    if(hit){const gx=c.x+ux*best,gy=c.y+uy*best,ox=(hit.x-gx)/(2*R),oy=(hit.y-gy)/(2*R),d=ux*ox+uy*oy;return {x:gx,y:gy,id:hit.id,ox,oy,cx:ux-d*ox,cy:uy-d*oy,full:d};}
    let t=1e9;if(ux>0)t=Math.min(t,(HX-R-c.x)/ux);if(ux<0)t=Math.min(t,(-HX+R-c.x)/ux);if(uy>0)t=Math.min(t,(HY-R-c.y)/uy);if(uy<0)t=Math.min(t,(-HY+R-c.y)/uy);return {x:c.x+ux*t,y:c.y+uy*t,id:0};}
  /* today's rival plays the same table: a tidy potter with a small error in the aim. Returns {name, shots (0 if not cleared)} */
  const NAMES=['Rex','Mabel','Ozzy','Priya','Lenny','Cleo','Gus','Tess','Dara','Milo'],SIG={easy:.01,medium:.008,hard:.006,insane:.005};
  function rival(D){const r=rng(D.seed*811+{easy:31,medium:32,hard:33,insane:34}[D.lv]);r();const name=NAMES[Math.floor(r()*NAMES.length)],g=()=>(r()+r()+r()+r()-2)*.87;let st=D.start.map(b=>Object.assign({},b)),shots=0;
    while(st.some(b=>b.id)&&shots<D.C.max){const low=lowest(st),c=st.find(b=>b.id===0),t=st.find(b=>b.id===low);let best=null;
      for(const p of PK){const dx=p[0]-t.x,dy=p[1]-t.y,d=Math.hypot(dx,dy),gx=t.x-dx/d*2*R,gy=t.y-dy/d*2*R,a=Math.atan2(gy-c.y,gx-c.x),cut=(Math.cos(a)*dx+Math.sin(a)*dy)/d;if(cut<.25)continue;if(guide(st,a).id!==low)continue;
        for(const pw of [1.5,2.3,3.3]){const res=shoot(D,st,a,pw);if(res.scratch||res.first!==low||!res.pot.includes(low))continue;const sc=cut*2-pw*.1+res.pot.length;if(!best||sc>best.sc)best={a,pw,sc};}}
      const a=best?best.a:Math.atan2(t.y-c.y,t.x-c.x),pw=best?best.pw:1.6,res=shoot(D,st,a+g()*SIG[D.lv]*(best?1:2),pw),ap=apply(D,st,res);st=ap.st;shots+=ap.cost;}
    return {name,shots:st.some(b=>b.id)?0:shots};}
  return {W,L,R,HX,HY,PK,HEAD,PMIN,PMAX,CFG,day,shoot,apply,guide,lowest,rival,rng};
})();
if(typeof module!=='undefined')module.exports=BK;
