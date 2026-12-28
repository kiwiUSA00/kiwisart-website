/* Challenge a friend on LineUp Duel: the module the shell games use (sports3d/chal.js), with this game's home screen and finish card plugged in.
   Everyone in a race plays the same daily grid against the same bot; the bigger winning margin wins. */
let G={P0,TABLE,LV,fmtScore:p=>{const m=31900-p;return (m>0?'+':'')+m+' vs the bot';},open:lv=>start(lvOf(lv),'daily')},END=null;
const savedOf=lv=>ls.get(P0+DAY+'-'+lv,null);
const scRH=renderHome;let homeTiles=function(){scRH();},endCard=function(){};
