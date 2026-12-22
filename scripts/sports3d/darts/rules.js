/* Darts: rules. Count down from the start score and finish on a double. The hand sways, and every day the darts
   pull a little one way: work out where, and aim off. Board units are metres from the centre of the bull, y up. */
const DT=(function(){
  function rng(s){s=(s>>>0)||7;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
  const ORDER=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
  const R={bull:.00635,outer:.0159,t0:.099,t1:.107,d0:.162,d1:.170,edge:.2255};
  const CFG={easy:{t:'Pub · 101',start:101,wob:.013,bias:.010,sc:.004,show:2,max:36},medium:{t:'County · 201',start:201,wob:.017,bias:.015,sc:.005,show:1,max:54},
    hard:{t:'Pro · 301',start:301,wob:.021,bias:.020,sc:.006,show:1,max:72},insane:{t:'World · 501',start:501,wob:.025,bias:.026,sc:.007,show:0,max:99}};
  function day(seed,lv){const C=CFG[lv],r=rng(seed*23+{easy:1,medium:2,hard:3,insane:4}[lv]);r();const a=r()*6.283,m=C.bias*(.6+.4*r());
    return {lv,C,seed,bias:[Math.cos(a)*m,Math.sin(a)*m-C.bias*.25],ph:[r()*6.28,r()*6.28,r()*6.28,r()*6.28]};}
  /* what a dart at (x,y) scores: {v (points), m (1,2,3), n (segment), lab} */
  function score(x,y){const r=Math.hypot(x,y);if(r<=R.bull)return {v:50,m:2,n:25,lab:'Bull'};if(r<=R.outer)return {v:25,m:1,n:25,lab:'25'};if(r>R.d1)return {v:0,m:0,n:0,lab:'Miss'};
    let a=Math.atan2(x,y);if(a<0)a+=Math.PI*2;const n=ORDER[Math.floor((a+Math.PI/20)/(Math.PI/10))%20],m=r>=R.t0&&r<=R.t1?3:r>=R.d0?2:1;return {v:n*m,m,n,lab:(m===3?'T':m===2?'D':'')+n};}
  /* centre of a bed: m 1 single (outer), 2 double, 3 treble; n 25 with m 2 is the bull */
  function pos(n,m){if(n===25)return [0,0];const a=ORDER.indexOf(n)*Math.PI/10,r=m===3?(R.t0+R.t1)/2:m===2?(R.d0+R.d1)/2:.134;return [r*Math.sin(a),r*Math.cos(a)];}
  /* the hand: it sways, lifts as you breathe, and settles for a moment in each breath. Shakier when a dart could win. */
  const TB=1.9,MOVE=.72;
  function wob(D,t,press){const p=((t+.5)%TB)/TB,still=p>=MOVE,env=still?.3:.45+.55*Math.sin(Math.PI*p/MOVE),a=D.C.wob*(press?1.25:1),q=D.ph;
    return {x:a*env*(Math.sin(t*2.3+q[0])*.6+Math.sin(t*4.1+q[1])*.4),y:a*env*(Math.cos(t*1.9+q[2])*.6+Math.sin(t*4.7+q[3])*.4)+(still?0:a*.5*Math.sin(Math.PI*p/MOVE)),still,p};}
  /* dart number k (0-based, counting every dart of the game) thrown at time t with the sight at (ax,ay) */
  function throwAt(D,ax,ay,t,k,press){const w=wob(D,t,press),r=rng(D.seed*131+k*7+3);r();const g=()=>(r()+r()+r()+r()-2)*.87;
    const x=ax+w.x+D.bias[0]+g()*D.C.sc,y=ay+w.y+D.bias[1]+g()*D.C.sc;return Object.assign({x,y,sx:ax+w.x,sy:ay+w.y},score(x,y));}
  /* after a dart: {rem, bust, win} */
  function apply(rem,s){const left=rem-s.v;if(left===0&&s.m===2)return {rem:0,win:true,bust:false};if(left<2)return {rem,win:false,bust:true};return {rem:left,win:false,bust:false};}
  const fin=n=>n===50||(n>=2&&n<=40&&n%2===0);
  /* a sensible thing to aim at with rem left */
  function suggest(rem){const T=(n,m)=>{const p=pos(n,m);return {n,m,x:p[0],y:p[1],lab:n===25?'Bull':(m===3?'T':m===2?'D':'')+n};};
    if(rem===50)return T(25,2);if(rem<=40&&rem%2===0)return T(rem/2,2);
    if(rem<=60){for(const want of [32,40,16,36,24,20,8,12,18,4,2,10,6])if(rem-want>=1&&rem-want<=20)return T(rem-want,1);return T(1,1);}
    if(rem<=110){for(let k=20;k>=10;k--)if(fin(rem-3*k))return T(k,3);for(let k=20;k>=10;k--)if(rem-3*k>=2&&rem-3*k<=60)return T(k,3);}
    return T(rem-60>=2?20:19,3);}
  /* a steady player who knows the pull: for setting the target */
  function bot(D,know){let rem=D.C.start,n=0,t=.9;while(rem>0&&n<D.C.max){const v0=rem;for(let i=0;i<3&&rem>0&&n<D.C.max;i++){const s=suggest(rem);t+=TB;const tt=Math.floor(t/TB)*TB+TB*(MOVE+.14)-.5;
        const h=throwAt(D,s.x-(know?D.bias[0]:0),s.y-(know?D.bias[1]:0),tt,n,rem<=170&&fin(rem));n++;const a=apply(rem,h);if(a.bust){rem=v0;break;}rem=a.rem;}}return rem>0?D.C.max:n;}
  const NEED={easy:6,medium:10,hard:15,insane:24};
  /* today's rival: the whole leg is worked out from the day, so everyone faces the same opponent. You throw first.
     Returns {name, visits:[{d:[{x,y,v,lab}], s (scored), l (left), bust, win}], n (darts to finish, or 0)} */
  const NAMES=['Mack','Rosa','Dev','Ines','Bram','Suki','Otto','Faye','Jonty','Mila'],SIG={easy:.024,medium:.022,hard:.026,insane:.026};
  function rival(D){const r=rng(D.seed*977+{easy:11,medium:12,hard:13,insane:14}[D.lv]);r();const name=NAMES[Math.floor(r()*NAMES.length)],g=()=>(r()+r()+r()+r()-2)*.87,sg=SIG[D.lv],visits=[];let rem=D.C.start,n=0;
    while(rem>0&&visits.length<D.C.max/3){const v0=rem,d=[];let bust=false,win=false;for(let i=0;i<3;i++){const t=suggest(rem),k=fin(rem)?1.15:1,x=t.x+g()*sg*k,y=t.y+g()*sg*k,sc=score(x,y),a=apply(rem,sc);n++;d.push({x,y,v:sc.v,lab:sc.lab});if(a.bust){bust=true;rem=v0;break;}rem=a.rem;if(a.win){win=true;break;}}
      visits.push({d,s:v0-rem,l:rem,bust,win});}return {name,visits,n:rem===0?n:0};}
  return {CFG,ORDER,R,TB,MOVE,day,score,pos,wob,throwAt,apply,suggest,fin,bot,rival,NEED,rng};
})();
if(typeof module!=='undefined')module.exports=DT;
