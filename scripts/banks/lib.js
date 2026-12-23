/* Shared helpers for the bank tools. A bank lives in a game's page as `window.<NAME>_BANK = {...};` on one line. */
const fs=require('fs');
function find(file,name){const s=fs.readFileSync(file,'utf8'),k=s.indexOf('window.'+name+'_BANK');if(k<0)throw new Error('bank not found in '+file);const a=s.indexOf('{',k);let d=0,i=a,str=false;for(;i<s.length;i++){const c=s[i];if(str){if(c==='\\')i++;else if(c==='"')str=false;}else if(c==='"')str=true;else if(c==='{')d++;else if(c==='}'){d--;if(!d)break;}}return {s,a,b:i+1};}
exports.read=(file,name)=>{const f=find(file,name);return JSON.parse(f.s.slice(f.a,f.b));};
exports.write=(file,name,bank)=>{const f=find(file,name);fs.writeFileSync(file,f.s.slice(0,f.a)+JSON.stringify(bank)+f.s.slice(f.b));};
exports.rng=s=>{s=(s>>>0)||7;return ()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};
exports.LV=['easy','medium','hard','insane'];exports.NEED=406;
