/* Chain: word lists. Run in a folder with: npm i wordlist-english subtlex-word-frequencies badwords-list naughty-words
   COMMON = everyday words (SCOWL sizes 10-35, with a frequency floor): targets and the best possible chain are worked out from these only.
   EXTRA  = rarer but real words (SCOWL up to size 50): accepted when typed, never needed.
   Writes chain-words.json; node chain-list.js <path to rules.src.js> <path to rules.js> also fills the lists into the rules file. */
const w=require('wordlist-english'),fs=require('fs'),f=require('subtlex-word-frequencies'),m=new Map();f.forEach(x=>{const k=x.word.toLowerCase();m.set(k,(m.get(k)||0)+x.count);});
let bad=new Set();try{require('badwords-list').array.forEach(x=>bad.add(x.toLowerCase()));}catch(e){}try{require('naughty-words').en.forEach(x=>bad.add(x.toLowerCase()));}catch(e){}
('damn damned hell bloody dick cock sex sexy gay queer butt crap piss ass tit tits boob boobs knob prick slag wang willy nazi pedo pimp porn porno rape raped rapist raping slut whore hooker dildo fart farts poop poo pee peed pees penis vagina anal anus nude naked orgy erotic erotica pubic pube turd wank bimbo bollock coon dyke fag faggot gook homo honky jap kike negro nigga paki spic tranny wop retard retarded cripple midget lynch lynched lynching molest incest hentai kinky horny boner hooter hooters titty nipple groin genital genitalia rectum enema douche urine urinate feces fecal vomit puke snot booger hymen libido coitus fellatio orgasm climax bra bras thong panty gonna gotta wanna kinda gimme lemme dunno outta yeah yep nope nah hmm ugh huh aha uh um er ah oh ooh eh ha hah yo ok okay').split(' ').forEach(x=>bad.add(x));
const keep=new Set('hell bloody butt climax naked nude'.split(' '));
const ok=x=>/^[a-z]{3,10}$/.test(x)&&(!bad.has(x)||keep.has(x));
const get=ks=>{const o=new Set();ks.forEach(k=>(w[k]||[]).forEach(x=>{if(ok(x))o.add(x);}));return o;};
const c20=get(['english/10','english/20','english/american/10','english/american/20']),c35=get(['english/35','english/american/35']),c50=get(['english/40','english/50','english/american/40','english/american/50']);
const fr=x=>m.get(x)||0,common=[...new Set([...c20,...c35])].filter(x=>!keep.has(x)&&(c20.has(x)?fr(x)>=(x.length===3?300:x.length===4?80:25):fr(x)>=(x.length<=4?400:90))).sort();
const cs=new Set(common),extra=[...new Set([...c20,...c35,...c50])].filter(x=>!cs.has(x)&&(c50.has(x)&&!c20.has(x)&&!c35.has(x)?fr(x)>=3:true)).sort();
const by=a=>{const o={};a.forEach(x=>o[x.length]=(o[x.length]||0)+1);return JSON.stringify(o);};
console.log('common',common.length,by(common),'bytes',common.join(' ').length);console.log('extra',extra.length,by(extra),'bytes',extra.join(' ').length);
console.log('common sample',common.filter((x,i)=>i%700===0).join(' '));console.log('extra sample',extra.filter((x,i)=>i%900===0).join(' '));
fs.writeFileSync('chain-words.json',JSON.stringify({common,extra}));
if(process.argv[3]){const src=fs.readFileSync(process.argv[2],'utf8');fs.writeFileSync(process.argv[3],src.replace("/*COMMON*/''","'"+common.join(' ')+"'").replace("/*EXTRA*/''","'"+extra.join(' ')+"'"));console.log('wrote',process.argv[3]);}
