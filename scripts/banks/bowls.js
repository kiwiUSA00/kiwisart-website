/* Bowls: generator and checker. Usage: node scripts/banks/bowls.js check [n] | gen <level> <out.json> | splice <dir>
   bowls-rules.js is the rules code copied from bowls/index.html. A puzzle is the jack distance J, the day's green (hidden pace, bias,
   patches, worn strip, slopes), red's starting bowls, four gold spots, and the best end found by a beam search ("best seen"). */
const L=require('./lib.js'),BW=require('./bowls-rules.js'),fs=require('fs'),FILE='bowls/index.html';
const pack=p=>[p.J,p.ice,p.red.flatMap(s=>[s.x,s.y]),p.spots.flat(),p.sol.flatMap(s=>s.slice(0,3)),p.best];
const unpack=e=>{const red=[],spots=[],sol=[];for(let i=0;i<e[2].length;i+=2)red.push({x:e[2][i],y:e[2][i+1],team:'op',id:'o'+i/2});for(let i=0;i<e[3].length;i+=2)spots.push([e[3][i],e[3][i+1]]);for(let i=0;i<e[4].length;i+=3)sol.push(e[4].slice(i,i+3).concat([0]));return {J:e[0],ice:e[1],red,spots,sol,best:e[5]};};
const total=(p,lv,mv)=>{const r=BW.end(p,lv,mv,p.ice),s=BW.score(r.stones);return s.pts-s.red+r.stars;};
const SPEC={easy:{J:[78,92],SPD:[.93,1.07],CR:[1,1],frost:1,falls:0,red:0},medium:{J:[74,98],SPD:[.9,1.1],CR:[.76,1.3],frost:1,falls:1,red:1,dy:[-9,-4]},hard:{J:[72,100],SPD:[.89,1.12],CR:[.65,1.4],frost:2,falls:1,red:2,dy:[-9,2.2]},insane:{J:[72,100],SPD:[.86,1.14],CR:[.62,1.49],frost:2,falls:2,red:3,dy:[-9,2.2]}};
function search(p,lv,beam){const sharp=(BW.RULES[lv]||BW.RULES.easy).sharp,M=12,J=p.J,C=[];
  for(let x=-4;x<=4;x+=1)for(const t of [1,-1]){for(const dy of [-5,-3,-2,-1,0,1,2,3,5])C.push([x,+(J+dy).toFixed(1),t,0]);C.push([x,118,t,0]);}
  const redGo=(st,k)=>{const aim=BW.redAim(st,lv,k),th=BW.redThrowX(aim,p.ice,sharp,J);th.id='r'+k;th.team='op';return BW.play(st,th,p.ice).stones;};
  const val=(st,stars)=>{const s=BW.score(st);return s.pts-s.red+stars+(s.shot==='me'?.3:0);};
  let lay=[{st:redGo([{x:0,y:J,team:'jack',id:'j'}].concat(p.red.map(s=>({...s}))),0),mv:[],stars:0}];
  for(let k=0;k<4;k++){const nx=[];for(const b of lay){const spot=p.spots[k],sx=+(Math.round(spot[0]*2)/2).toFixed(1),sy=+(J+Math.round(spot[1]-J)).toFixed(1),extra=C.concat([[sx,sy,1,0],[sx,sy,-1,0]]),loc=[];
      for(const c of extra){const tm=BW.throwFor(c[0],c[1],c[2],0,J);tm.id='m'+k;const r=BW.play(b.st,tm,p.ice);let stars=b.stars;if(!r.outMe&&Math.hypot(r.end[0]-spot[0],r.end[1]-spot[1])<=BW.STAR)stars++;loc.push({st:r.stones,mv:b.mv.concat([c]),stars,v:val(r.stones,stars)});}
      loc.sort((a,c)=>c.v-a.v);const seen=new Set();let n=0;for(const o of loc){const key=o.st.map(s=>s.team+Math.round(s.x*2)+','+Math.round(s.y*2)).sort().join('|')+o.stars;if(seen.has(key))continue;seen.add(key);if(k<3){o.st=redGo(o.st,k+1);o.v2=val(o.st,o.stars);}else o.v2=o.v;nx.push(o);if(++n>=M)break;}}
    nx.sort((a,c)=>(c.v2-a.v2)||(c.v-a.v));lay=nx.slice(0,beam);}
  let best=null;for(const o of lay.slice(0,3)){const v=total(p,lv,o.mv);if(!best||v>best.v)best={v,mv:o.mv};}return best;}
function make(lv,r){const S=SPEC[lv],u=(a,b,d)=>+(a+r()*(b-a)).toFixed(d==null?3:d),J=u(S.J[0],S.J[1],1),F={lane:{x:u(-2.5,2.5,1),w:u(1.6,2.4,2),y0:15,y1:118},LK:u(.78,.88),LC:u(.75,.9),FS:u(1.15,1.35),FC:u(.6,.85),FA:u(.05,.1,4),frost:[],falls:[]};
  for(let i=0;i<S.frost;i++)F.frost.push([u(-6,6,1),u(25,86,1),u(2.2,3.6,1),u(7,15,1)]);for(let i=0;i<S.falls;i++)F.falls.push([u(-4,4,1),u(35,96,1),u(3.5,6,1),u(10,20,1),r()<.5?1:-1]);
  const red=[];let g=0;while(red.length<S.red&&g++<200){const s={x:u(-2.5,2.5,2),y:+(J+u(S.dy[0],S.dy[1],2)).toFixed(2),team:'op',id:'o'+red.length};if(Math.hypot(s.x,s.y-J)>1&&red.every(q=>Math.hypot(q.x-s.x,q.y-s.y)>1.2))red.push(s);}
  const spots=[];g=0;while(spots.length<4&&g++<200){const s=[u(-2,2,1),+(J+u(-4,3.5,1)).toFixed(1)];if(Math.hypot(s[0],s[1]-J)>.8&&spots.every(q=>Math.hypot(q[0]-s[0],q[1]-s[1])>1)&&red.every(q=>Math.hypot(q.x-s[0],q.y-s[1])>1))spots.push(s);}
  if(red.length<S.red||spots.length<4)return null;const p={J,ice:{SPD:u(S.SPD[0],S.SPD[1]),CR:u(S.CR[0],S.CR[1]),F},red,spots},b=search(p,lv,5);if(!b||b.v<(lv==='easy'?4:1))return null;p.sol=b.mv;p.best=b.v;return p;}
const mode=process.argv[2]||'check';
if(mode==='check'){const B=L.read(FILE,'BOWLS'),n=+(process.argv[3]||20);let bad=0;for(const lv of L.LV){let mine=0,theirs=0,t0=Date.now();const step=Math.max(1,Math.floor(B[lv].length/n));let c=0;B[lv].forEach((e,i)=>{const p=unpack(e);if(JSON.stringify(pack(p))!==JSON.stringify(e))bad++;if(i%step===0){c++;if(total(p,lv,p.sol)!==p.best)bad++;const b=search(p,lv,5);mine+=b.v;theirs+=p.best;}});console.log(lv,B[lv].length,'sampled',c,'stored best avg',(theirs/c).toFixed(2),'my search avg',(mine/c).toFixed(2),((Date.now()-t0)/c/1000).toFixed(1)+'s each');}console.log('bad',bad);}
else if(mode==='gen'){const lv=process.argv[3],out=process.argv[4],B=L.read(FILE,'BOWLS'),have=fs.existsSync(out)?JSON.parse(fs.readFileSync(out)):[],r=L.rng(110000+lv.length*97+have.length*13),need=L.NEED-B[lv].length;while(have.length<need){const p=make(lv,r);if(!p)continue;have.push(pack(p));fs.writeFileSync(out,JSON.stringify(have));}console.log(lv,'made',have.length);}
else{const dir=process.argv[3],B=L.read(FILE,'BOWLS');for(const lv of L.LV){const add=JSON.parse(fs.readFileSync(dir+'/bowls-'+lv+'.json'));B[lv]=B[lv].concat(add).slice(0,L.NEED);console.log(lv,'now',B[lv].length);}L.write(FILE,'BOWLS',B);}
