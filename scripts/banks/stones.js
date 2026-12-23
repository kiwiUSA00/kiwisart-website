/* Stones: generator and checker. Usage: node scripts/banks/stones.js check [n] | gen <level> <out.json> | splice <dir>
   stones-rules.js is the rules code copied from stones/index.html (ice physics, red's rule, running an end).
   A puzzle is the day's ice (hidden speed, curl, frost, worn lane, falls), red's starting stones, four gold spots, and the best end found.
   The best end comes from a beam search over your four throws; the game shows it as "best seen". */
const L=require('./lib.js'),SN=require('./stones-rules.js'),fs=require('fs'),FILE='stones/index.html';
const pack=p=>[p.ice,p.red.flatMap(s=>[s.x,s.y]),p.spots.flat(),p.sol.flat(),p.best];
const unpack=e=>{const red=[],spots=[],sol=[];for(let i=0;i<e[1].length;i+=2)red.push({x:e[1][i],y:e[1][i+1],team:'op',id:'o'+i/2});for(let i=0;i<e[2].length;i+=2)spots.push([e[2][i],e[2][i+1]]);for(let i=0;i<e[3].length;i+=4)sol.push(e[3].slice(i,i+4));return {ice:e[0],red,spots,sol,best:e[4]};};
const total=(p,lv,mv)=>{const r=SN.end(p,lv,mv,p.ice),s=SN.score(r.stones);return s.pts-s.red+r.stars;};
const SPEC={easy:{SPD:[.92,1.08],CR:[1,1],frost:1,falls:0,red:0},medium:{SPD:[.9,1.1],CR:[.71,1.34],frost:1,falls:1,red:1,rx:[-2.2,2.2],ry:[79,86]},hard:{SPD:[.88,1.12],CR:[.61,1.5],frost:2,falls:1,red:2,rx:[-4.9,4.9],ry:[79,97.8]},insane:{SPD:[.88,1.12],CR:[.6,1.58],frost:2,falls:2,red:3,rx:[-4.9,4.9],ry:[79,97.8]}};
/* candidate throws: where the stone would stop on plain ice (x, depth), which way it curls, swept or not. Depth past the back line = a hit. */
const CAND=[];for(let x=-4;x<=4;x+=1)for(const y of [82,85,88,90,92,94,96,98,104,112,120])for(const t of [1,-1])for(const sw of [0,1]){if(sw&&y>100)continue;CAND.push([x,y,t,sw]);}
function search(p,lv,beam){const sharp=(SN.RULES[lv]||SN.RULES.easy).sharp,M=14;
  const redGo=(st,k)=>{const aim=SN.redAim(st,lv,k),th=SN.redThrowX(aim,p.ice,sharp);th.id='r'+k;th.team='op';return SN.play(st,th,p.ice).stones;};
  const val=(st,stars)=>{const s=SN.score(st);return s.pts-s.red+stars+(s.shot==='me'?.3:0)+.02*st.filter(q=>q.team==='me').length;};
  let lay=[{st:redGo(p.red.map(s=>({...s})),0),mv:[],stars:0}];
  for(let k=0;k<4;k++){const nx=[];for(const b of lay){const spot=p.spots[k],sx=+(Math.round(spot[0]*2)/2).toFixed(1),sy=Math.round(spot[1]),extra=CAND.concat([[sx,sy,1,0],[sx,sy,-1,0],[sx,sy,1,1],[sx,sy,-1,1]]);const loc=[];
      for(const c of extra){const tm=SN.throwFor(...c);tm.id='m'+k;const r=SN.play(b.st,tm,p.ice);let stars=b.stars;if(!r.outMe&&Math.hypot(r.end[0]-spot[0],r.end[1]-spot[1])<=SN.STAR)stars++;loc.push({st:r.stones,mv:b.mv.concat([c]),stars,v:val(r.stones,stars)});}
      loc.sort((a,c)=>c.v-a.v);const seen=new Set();let n=0;for(const o of loc){const key=o.st.map(s=>s.team+Math.round(s.x*2)+','+Math.round(s.y*2)).sort().join('|')+o.stars;if(seen.has(key))continue;seen.add(key);if(k<3){o.st=redGo(o.st,k+1);o.v2=val(o.st,o.stars);}else o.v2=o.v;nx.push(o);if(++n>=M)break;}}
    nx.sort((a,c)=>(c.v2-a.v2)||(c.v-a.v));lay=nx.slice(0,beam);}
  let best=null;for(const o of lay.slice(0,3)){const v=total(p,lv,o.mv);if(!best||v>best.v)best={v,mv:o.mv};}
  /* polish: nudge each throw and keep any change that scores more over the whole end */
  for(let pass=0;pass<2&&best.v<8;pass++){let better=false;for(let k=3;k>=0;k--){const c=best.mv[k];for(const d of [[.5,0],[-.5,0],[1,0],[-1,0],[0,1],[0,-1],[0,2],[0,-2],'t','s']){const n=c.slice();if(d==='t')n[2]=-n[2];else if(d==='s'){if(n[1]>100)continue;n[3]=1-n[3];}else{n[0]=+(n[0]+d[0]).toFixed(1);n[1]+=d[1];if(Math.abs(n[0])>4||n[1]<82||n[1]>126)continue;}
        const mv=best.mv.slice();mv[k]=n;const v=total(p,lv,mv);if(v>best.v){best={v,mv};better=true;break;}}}if(!better)break;}
  return best;}
function make(lv,r){const S=SPEC[lv],u=(a,b,d)=>+(a+r()*(b-a)).toFixed(d==null?3:d),F={lane:{x:u(-1.2,1.2,1),w:u(1.1,1.6,2),y0:20,y1:99},LK:u(.74,.86),LC:u(.7,.85),FS:u(1.2,1.45),FC:u(1.3,1.7),FA:u(.04,.08,4),frost:[],falls:[]};
  for(let i=0;i<S.frost;i++)F.frost.push([u(-5,5,1),u(30,90,1),u(1.8,3.2,1),u(6,14,1)]);for(let i=0;i<S.falls;i++)F.falls.push([u(-3,3,1),u(40,92,1),u(3,5.5,1),u(10,20,1),r()<.5?1:-1]);
  const red=[];let g=0;while(red.length<S.red&&g++<200){const s={x:u(S.rx[0],S.rx[1],2),y:u(S.ry[0],S.ry[1],2),team:'op',id:'o'+red.length};if(red.every(q=>Math.hypot(q.x-s.x,q.y-s.y)>1.4))red.push(s);}
  const spots=[];g=0;while(spots.length<4&&g++<200){const s=[u(-4,4,1),u(84,97.5,1)];if(spots.every(q=>Math.hypot(q[0]-s[0],q[1]-s[1])>1.2)&&red.every(q=>Math.hypot(q.x-s[0],q.y-s[1])>1.2))spots.push(s);}
  const p={ice:{SPD:u(S.SPD[0],S.SPD[1]),CR:u(S.CR[0],S.CR[1]),F},red,spots},b=search(p,lv,5);if(!b||b.v<4)return null;p.sol=b.mv;p.best=b.v;return p;}
const mode=process.argv[2]||'check';
if(mode==='check'){const B=L.read(FILE,'STONES'),n=+(process.argv[3]||20);let bad=0;for(const lv of L.LV){let mine=0,theirs=0,t0=Date.now();const step=Math.max(1,Math.floor(B[lv].length/n));let c=0;B[lv].forEach((e,i)=>{const p=unpack(e);if(JSON.stringify(pack(p))!==JSON.stringify(e))bad++;if(i%step===0){c++;if(total(p,lv,p.sol)!==p.best)bad++;const b=search(p,lv,5);mine+=b.v;theirs+=p.best;}});console.log(lv,B[lv].length,'sampled',c,'stored best avg',(theirs/c).toFixed(2),'my search avg',(mine/c).toFixed(2),((Date.now()-t0)/c/1000).toFixed(1)+'s each');}console.log('bad',bad);}
else if(mode==='gen'){const lv=process.argv[3],out=process.argv[4],B=L.read(FILE,'STONES'),have=fs.existsSync(out)?JSON.parse(fs.readFileSync(out)):[],r=L.rng(220000+lv.length*83+have.length*13),need=L.NEED-B[lv].length;while(have.length<need){const p=make(lv,r);if(!p)continue;have.push(pack(p));fs.writeFileSync(out,JSON.stringify(have));}console.log(lv,'made',have.length);}
else{const dir=process.argv[3],B=L.read(FILE,'STONES');for(const lv of L.LV){const add=JSON.parse(fs.readFileSync(dir+'/stones-'+lv+'.json'));B[lv]=B[lv].concat(add).slice(0,L.NEED);console.log(lv,'now',B[lv].length);}L.write(FILE,'STONES',B);}
