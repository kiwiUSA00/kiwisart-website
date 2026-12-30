// Wordfall word list, wider: every common-dictionary word (SCOWL sizes 10 to 35, American and British spellings),
// plus less common words that people still use a lot (sizes 40 and 50 with real-world frequency).
const w=require('wordlist-english'),fs=require('fs'),f=require('subtlex-word-frequencies'),m=new Map();f.forEach(x=>{const k=x.word.toLowerCase();m.set(k,(m.get(k)||0)+x.count);});
const old=fs.readFileSync(__dirname+'/wordfall-blocklist.txt','utf8');
const badLine=/\('([^']+)'\)?\.split\(' '\)\.forEach\(x=>bad\.add/.exec(old)||/\('([a-z ]+)'/.exec(old.split('\n')[2]);
let bad=new Set();try{require('badwords-list').array.forEach(x=>bad.add(x.toLowerCase()));}catch(e){}try{require('naughty-words').en.forEach(x=>bad.add(x.toLowerCase()));}catch(e){}
(badLine?badLine[1]:'').split(' ').forEach(x=>bad.add(x));
const keep=new Set('kill kills killed gun guns die dies died dead rum gin beer wine drug drugs weed pot god gods fat fats bum bums nun nuns jerk jerks suck sucks hey hi tart tarts'.split(' '));
const extraBad=new Set('coon coons gook gooks dyke dykes fag fags nigga cunt cunts clit clits shit shits fuck fucks turd turds dick dicks boob boobs piss porn porno pimp pimps fart farts hymen pubic fecal boner boners bimbo bimbos wino winos fanny shag shags lube scat tits pubes prick pricks whore whores slut sluts hooker hookers rapes raping rapist rapists nazis nazi negro negroes homos lesbo spic spics wop wops kike kikes tranny retard retards molest molests incest orgasm orgasms orgies erotica nudes nudity urinate arse arses bugger buggers bollock sodomy semen sperm sperms scrotum anuses rectums enemas douches condom condoms'.split(' '));
const odd3=new Set('bah duh hes ifs ins mas mes mys ohs pas pis dos deb eta chi ken lam meg mil mod sis sol tam tom tor ups wen wot sic pus dis lib hep hos pol sim tho ell ems ism yuk brr gyp pee yep aha gad haw fie fob fop fey sot ump yon lei poi orc dun oft tat'.split(' '));
const add=new Set('oat emu baa tic mid pug sty yaw lea cud maw yip oats emus baas tics pugs yaws'.split(' '));
const ok=x=>/^[a-z]{3,8}$/.test(x)&&!/[jqxz]/.test(x)&&(!bad.has(x)||keep.has(x))&&!extraBad.has(x)&&!odd3.has(x);
const src=new Set();
for(const n of [10,20,35])for(const p of ['english/','english/american/','english/british/'])(w[p+n]||[]).forEach(x=>{if(ok(x))src.add(x);});
for(const n of [40,50])for(const p of ['english/','english/american/','english/british/'])(w[p+n]||[]).forEach(x=>{if(ok(x)&&(m.get(x)||0)>=(x.length===3?100:10))src.add(x);});
add.forEach(x=>src.add(x));
const out=[...src].sort();
const by={};out.forEach(x=>by[x.length]=(by[x.length]||0)+1);console.log(out.length,by,'bytes',out.join(' ').length,'bad list size',bad.size);
fs.writeFileSync('wf_new.txt',out.join(' '));
console.log(out.filter(x=>x.length===3).join(' '));
