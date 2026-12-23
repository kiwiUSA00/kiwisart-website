const w=require('wordlist-english'),fs=require('fs');
let bad=new Set();try{require('badwords-list').array.forEach(x=>bad.add(x.toLowerCase()));}catch(e){}try{require('naughty-words').en.forEach(x=>bad.add(x.toLowerCase()));}catch(e){}
['damn','damned','hell','bloody','dick','cock','sex','sexy','gay','queer','butt','crap','piss','ass','tit','boob','knob','prick','slag','wang','willy','nazi','pedo','pimp','porn','porno','rape','raped','rapist','raping','slut','whore','hooker','dildo','fart','poop','penis','vagina','anal','anus','nude','naked','orgy','erotic','erotica','pubic','pube','turd','wank','bimbo','bollock','coon','dyke','fag','faggot','gook','homo','honky','jap','kike','negro','nigga','paki','spic','tranny','wop','retard','retarded','cripple','midget','lynch','lynched','lynching','molest','incest','hentai','kinky','horny','boner','hooter','hooters','titty','nipple','groin','genital','genitalia','rectum','enema','douche','urine','urinate','feces','fecal','vomit','puke','snot','booger','hymen','libido','coitus','fellatio','orgasm','climax'].forEach(x=>bad.add(x));
const KEEP=new Set(['damn','damned','hell','bloody','butt','climax','gay','nude','naked','vomit','groin','cripple','midget','urine','nipple','queer','willy','knob','prick','dick','cock','tit','ass']);   // ordinary words: accepted if typed, but see CORE filter below
const ok=x=>/^[a-z]{4,}$/.test(x)&&!x.includes('s')&&new Set(x).size<=7;
const get=ks=>{const o=new Set();ks.forEach(k=>(w[k]||[]).forEach(x=>{if(ok(x))o.add(x);}));return o;};
const core0=get(['english/10','english/20','english/american/10','english/american/20']);
const mid0=get(['english/35','english/american/35']);
const also0=get(['english/40','english/50','english/american/40','english/american/50','english/british/10','english/british/20','english/british/35','english/british/40','english/british/50']);
const core=[...core0].filter(x=>!bad.has(x)),cut=[...core0].filter(x=>bad.has(x));
const mid=[...mid0].filter(x=>!core0.has(x)&&!bad.has(x));
const also=[...also0].filter(x=>!core0.has(x)&&!mid0.has(x)&&(!bad.has(x)));
console.log('core',core.length,'cut from core',cut.length,cut.join(' ').slice(0,900));
console.log('mid(35)',mid.length,'also(40-50+brit)',also.length,'bytes',core.join(' ').length,mid.join(' ').length,also.join(' ').length);
console.log('mid sample',mid.filter((x,i)=>i%400===0).join(' '));console.log('also sample',also.filter((x,i)=>i%300===0).join(' '));
fs.writeFileSync('lists.json',JSON.stringify({core,mid,also}));
