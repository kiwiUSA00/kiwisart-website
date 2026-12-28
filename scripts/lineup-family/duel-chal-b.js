renderHome=function(){homeTiles();};
{const se=showEnd;showEnd=function(){se.apply(this,arguments);try{if(D&&D.mode==='daily'&&D.over){const o={canPost:true,level:D.lv,putts:32000-(D.sc[0]-D.sc[1]+100),secs:Math.max(8,D.secs||0)};END=o;scCard(o);}else{const c=$('scCard');if(c)c.remove();}}catch(e){}};}
$('bRes').onclick=()=>showEnd();
if(isHome())renderHome();
