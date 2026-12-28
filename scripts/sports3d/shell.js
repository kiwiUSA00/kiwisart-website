/* Shared flow for the 3D sports games (after lineup-family/core.js): daily levels on the home screen, one saved
   state per day and level in the hub's format, the end card, posting a score and the leaderboard.
   A game sets G = {P0, TABLE, LV:[{n,t,sub,col}], sub(lv,saved), open(lv,practice), fmtScore(putts), share()}. */
let G=null;
const keyOf=lv=>G.P0+DAY+'-'+lv;
const savedOf=lv=>ls.get(keyOf(lv),null);
function homeTiles(){const box=$('levels');box.innerHTML='';$('dateline').hidden=false;$('dateline').textContent='#'+(DAY+1)+' · '+new Date().toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'});
  G.LV.forEach(L=>{const sv=savedOf(L.n),b=document.createElement('button');b.type='button';b.className='wl';b.dataset.lv=L.n;const done=sv&&sv.st==='done';
    b.innerHTML='<span>'+esc(L.t)+'<small>'+esc(G.sub(L,sv)||L.sub)+'</small></span>'+(done?'<span class="tick">✓</span>':'<span class="go">›</span>');b.onclick=()=>{track('level_open',{level:L.n});G.open(L.n,false);};box.appendChild(b);});
  if(G.practice!==false){const b=document.createElement('button');b.type='button';b.className='wl';b.id='bPrac';b.style.background='var(--c1)';b.innerHTML='<span>Practice<small>New conditions every time</small></span><span class="go">›</span>';b.onclick=()=>G.open('hard',true);box.appendChild(b);}
  const stk=ls.get(G.P0+'streak',{last:-9,count:0}),on=stk.last>=DAY-1&&stk.count>0;$('tStreak').hidden=!on;$('streak').textContent=stk.count;}
function dayDone(){const stk=ls.get(G.P0+'streak',{last:-9,count:0});if(stk.last!==DAY)ls.set(G.P0+'streak',{last:DAY,count:stk.last===DAY-1?stk.count+1:1});}
/* ---------- sound: small synthesised effects, no files. The on/off choice is remembered. ---------- */
const SND=(()=>{let ac=null,on=true,master=null,nb=null;try{on=localStorage.getItem('ka-snd')!=='0';}catch(e){}const loops={};
  const ctx=()=>{if(!on)return null;try{if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return null;ac=new A();master=ac.createGain();master.gain.value=.5;master.connect(ac.destination);const n=ac.sampleRate*2;nb=ac.createBuffer(1,n,ac.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;}if(ac.state==='suspended')ac.resume();return ac;}catch(e){return null;}};
  const env=(g,t,a,d,pk)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,pk),t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);};
  function noise(o){const c=ctx();if(!c)return;try{const t=c.currentTime+(o.at||0),s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=nb;s.loop=true;f.type=o.type||'bandpass';f.frequency.setValueAtTime(o.f||1000,t);if(o.f2)f.frequency.exponentialRampToValueAtTime(o.f2,t+(o.d||.2));f.Q.value=o.q||1;env(g,t,o.a||.005,o.d||.2,o.g||.3);s.connect(f);f.connect(g);g.connect(master);s.start(t,Math.random());s.stop(t+(o.a||.005)+(o.d||.2)+.05);}catch(e){}}
  function tone(o){const c=ctx();if(!c)return;try{const t=c.currentTime+(o.at||0),s=c.createOscillator(),g=c.createGain();s.type=o.type||'sine';s.frequency.setValueAtTime(o.f,t);if(o.f2)s.frequency.exponentialRampToValueAtTime(o.f2,t+(o.d||.2));env(g,t,o.a||.004,o.d||.2,o.g||.2);s.connect(g);g.connect(master);s.start(t);s.stop(t+(o.a||.004)+(o.d||.2)+.05);}catch(e){}}
  /* a held sound (rolling ball, wind): call every frame with what it should be now, or with null to stop it */
  function loop(name,o){let L=loops[name];if(!o||!on){if(L){try{L.g.gain.setTargetAtTime(0,ac.currentTime,.06);const s=L.s;setTimeout(()=>{try{s.stop();}catch(e){}},350);}catch(e){}delete loops[name];}return;}const c=ctx();if(!c)return;
    try{if(!L){const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=nb;s.loop=true;f.type=o.type||'bandpass';g.gain.value=0;s.connect(f);f.connect(g);g.connect(master);s.start(0,Math.random());L=loops[name]={s,f,g};}
      L.f.frequency.setTargetAtTime(o.f||500,c.currentTime,.08);L.f.Q.value=o.q||.7;L.g.gain.setTargetAtTime(o.g||0,c.currentTime,.08);}catch(e){}}
  const stopAll=()=>Object.keys(loops).forEach(k=>loop(k,null));
  return {noise,tone,loop,stopAll,get on(){return on;},set(v){on=!!v;try{localStorage.setItem('ka-snd',on?'1':'0');}catch(e){}if(!on)stopAll();else ctx();},
    crowd:(g,d)=>{noise({f:900,q:.5,a:.3,d:d||1.6,g:g||.2});noise({f:2300,q:.8,a:.35,d:(d||1.6)*.8,g:(g||.2)*.5});},
    chime:()=>{[660,880,1320].forEach((f,i)=>tone({f,at:i*.09,d:.5,g:.15,type:'triangle'}));},
    clang:at=>{[1180,1870,2640,3310].forEach((f,i)=>tone({f,at,d:.5-i*.08,g:.11/(i+1)+.03}));noise({f:3000,q:2,d:.05,g:.22,at});},
    thud:g=>{tone({f:120,f2:45,d:.18,g:g||.45});noise({f:300,type:'lowpass',d:.1,g:(g||.45)*.6});}};})();
document.addEventListener('visibilitychange',()=>{if(document.hidden)SND.stopAll();});
/* these games are drawn in 3D; say so plainly if the browser can't start it */
function gl3ok(){try{const c=document.createElement('canvas');return !!(window.THREE&&window.S3D&&(c.getContext('webgl2')||c.getContext('webgl')));}catch(e){return false;}}
function goHome3(){SND.stopAll();closeM('mWin');homeTiles();showHome();}
/* o: {eyebrow,title,big,badge,stats:[[value,label]],note,level,putts,secs,canPost} */
let END=null;
/* the score service refuses a time under these (seconds), so a very quick finish is sent as the least it accepts */
const MINSECS={easy:5,medium:5,hard:6,insane:8};
function endCard(o){END=o;$('wEyebrow').textContent=o.eyebrow||'';$('wTitle').textContent=o.title||'';$('wBig').textContent=o.big;$('wBadge').textContent=o.badge||'';$('wNote').textContent=o.note||'';$('wNote').hidden=!o.note;
  $('wStats').innerHTML=(o.stats||[]).map(s=>'<div class="cstat"><b>'+esc(s[0])+'</b><span>'+esc(s[1])+'</span></div>').join('');
  const posted=ls.get(G.P0+'posted-'+DAY+'-'+o.level,false);$('gp').style.display=o.canPost&&!posted&&SB_URL?'':'none';
  /* once the player has a name, post the score automatically (the same as the older games do), so a finished level is stored even while the Post box is hidden */
  if(o.canPost&&!posted&&SB_URL&&!o.autoPost){o.autoPost=1;const send=n=>{const nm=cleanName(n||'');if(!nm)return;postRow(G.TABLE,{day:DAY,level:o.level,name:nm,secs:Math.max(MINSECS[o.level]||8,Math.round(o.secs||0)),hints:0,pid:pid(),putts:Math.max(0,Math.min(32000,Math.round(o.putts)))}).then(r=>{if(r!=='ok')return;ls.set(G.P0+'posted-'+DAY+'-'+o.level,true);track('post_score');if(END===o){$('gp').style.display='none';$('postedNote').hidden=false;$('postedNote').textContent='✓ You’re on today’s leaderboard as '+nm+'.';}});};
    /* no name yet (the first request for one failed, say offline at the time): ask again now, then post */
    if(getName())send(getName());else if(window.kaEnsureName)window.kaEnsureName().then(send).catch(()=>{});}$('nm').value=getName();$('postedNote').hidden=!(o.canPost&&posted);if(posted)$('postedNote').textContent='✓ You’re on today’s leaderboard.';
  $('bWAgain').hidden=!o.again;if(o.again)$('bWAgain').textContent=o.again;const i=G.LV.findIndex(L=>L.n===o.level),nx=o.canPost?G.LV[i+1]:null;$('bNext').hidden=!nx;if(nx){$('bNext').textContent='Next: '+nx.t;$('bNext').onclick=()=>{closeM('mWin');G.open(nx.n,false);};}
  openM('mWin');}
function bindShell(){
  {const o=G.open;G.open=function(){if(!gl3ok()){toast('This game needs 3D graphics, which this browser could not start. Try another browser or device.',4200);return;}return o.apply(this,arguments);};if(G.again){const a2=G.again;G.again=function(){if(!gl3ok())return;return a2.apply(this,arguments);};}}
  {const b=$('bSnd');if(b){const show=()=>{b.textContent=SND.on?'🔊':'🔇';b.setAttribute('aria-pressed',SND.on?'true':'false');};show();b.onclick=e=>{e.stopPropagation();SND.set(!SND.on);show();if(SND.on)SND.tone({f:660,d:.12,g:.15});};b.addEventListener('pointerdown',e=>e.stopPropagation());}}
  $('bPost').onclick=async function(){const o=END;if(!o)return;const name=cleanName($('nm').value);if(!name){toast('Type a name first');return;}setName(name);this.disabled=true;
    const r=await postRow(G.TABLE,{day:DAY,level:o.level,name,secs:Math.max(MINSECS[o.level]||8,Math.round(o.secs||0)),hints:0,pid:pid(),putts:Math.max(0,Math.min(32000,Math.round(o.putts)))});
    if(r==='ok'){ls.set(G.P0+'posted-'+DAY+'-'+o.level,true);$('gp').style.display='none';$('postedNote').hidden=false;$('postedNote').textContent='✓ You’re on today’s leaderboard as '+name+'.';track('post_score');}
    else toast(r==='offline'?'Offline – try again later':r&&r!=='fail'?'Could not post: '+r:'Could not post right now',2600);this.disabled=false;};
  let lbLv='easy';const openLb=async lv=>{lbLv=lv||lbLv;openM('mLb');$('lbLv').innerHTML=G.LV.map(L=>'<button type="button" class="'+(L.n===lbLv?'on':'')+'" data-l="'+L.n+'">'+esc(L.t)+'</button>').join('');$('lbLv').querySelectorAll('button').forEach(b=>b.onclick=()=>openLb(b.dataset.l));
    $('lbBody').innerHTML='<p class="lbn" style="text-align:center">Loading…</p>';const rows=await lbRows(G.TABLE,'select=name,putts,secs&day=eq.'+DAY+'&level=eq.'+lbLv+'&order=putts.asc,secs.asc&limit=50');$('lbBody').innerHTML=lbTable(rows,x=>'<b>'+esc(G.fmtScore(x.putts,lbLv))+'</b>');};
  $('bLb').onclick=()=>openLb();$('bLbOpen').onclick=()=>{closeM('mWin');openLb(END&&END.level);};
  $('bHow').onclick=$('bHelp').onclick=()=>openM('mHow');$('bBack').onclick=$('bWHome').onclick=()=>{if(G.leave)G.leave();goHome3();};
  $('bShare').onclick=()=>shareText(G.share(),'Result copied');$('bWAgain').onclick=()=>{closeM('mWin');if(G.again)G.again();};
  $('bSeeBoard').onclick=()=>{closeM('mWin');window.scrollTo(0,0);};$('bRes').onclick=()=>{if(END)openM('mWin');};}
function cvSize(ratio,maxW){const w=Math.max(260,Math.min(document.documentElement.clientWidth-16,maxW||420)-4);return [w,Math.round(w*(ratio||.8))];}

/* size the picture to fit one screen: w is the page width, the height is ratio r0 of it, up to r1 where the screen allows */
function sizeCv(r0,r1){const w=Math.max(260,Math.min(document.documentElement.clientWidth-16,420)-4),cv=$('cv');let h=Math.round(w*r0);try{const top=cv.getBoundingClientRect().top+window.scrollY,below=($('msg').offsetHeight||22)+$('ctl').offsetHeight+26;h=Math.max(210,Math.min(Math.round(w*r1),Math.min(window.innerHeight,window.visualViewport?window.visualViewport.height:1e9)-top-below));}catch(e){}return [w,h];}
