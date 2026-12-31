// Penalty: lazy takers (always the middle; always the same corner; never reading the run-up) against one who mixes corners and reads the run-up.
// usage: node penalty_lazy.js [days] [json per-level overrides]
const fs=require('fs');const m={exports:{}};new Function('module',fs.readFileSync(__dirname+'/../sports3d/penalty/rules.js','utf8'))(m);const PK=m.exports;
const cfg=process.argv[3]?JSON.parse(process.argv[3]):{};for(const lv in cfg)Object.assign(PK.CFG[lv],cfg[lv]);const N=+process.argv[2]||300;
function game(D,r,aimF,diveF){const me=[],rv=[],hist=[];let st=PK.status(me,rv),t=1+r()*3;while(!st.over){if(st.turn==='you'){const a=aimF(me.length,r);t+=4+r()*3;const k=PK.kick(D,me.length,hist,a[0],a[1],a[2]?t-((t+.4)%PK.TB)+PK.TB*.85-.4:t,st.round>=4);hist.push([k.x,k.y]);me.push(k.res==='goal');}
    else{const i=rv.length,d=diveF(D.kicks[i%PK.MAXR],r);rv.push(PK.face(D,i,d[0],d[1]).res==='goal');}st=PK.status(me,rv);}return st;}
const S={'middle, no dive':[()=>[0,1.1,0],()=>[null,null]],'middle, dive middle':[()=>[0,1.1,0],()=>[0,1]],'same corner, dive same side':[()=>[2.6,.6,0],()=>[2.45,.8]],'same corner timed, dive same side':[()=>[2.6,.6,1],()=>[2.45,.8]],
 'mixes corners timed, reads run-up':[(i,r)=>[(r()<.5?-1:1)*2.6,r()<.4?1.7:.6,1],(k,r)=>[k.tell*2.45,r()<.4?1.7:.7]]};
for(const lv of ['easy','medium','hard','insane']){const o=[];for(const k in S){let w=0,l=0;for(let d=0;d<N;d++){const st=game(PK.day(20261206+24+d,lv),PK.rng(d*53+11),S[k][0],S[k][1]);w+=st.win;l+=st.lose;}o.push(k+' '+Math.round(100*w/N)+'%');}console.log(lv,'|',o.join(' | '));}
