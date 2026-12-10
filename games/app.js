/* Kiwi's Art Games app helper: offline support, art links open in the browser, install counting. */
(function(){
  if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));
  const app=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;if(!app)return;
  const ART=/^\/(?:$|index\.html$|about|commission|contact|events|gallery|colouring|404)/;
  document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a)return;const u=new URL(a.href,location.href);
    if(u.origin===location.origin&&ART.test(u.pathname)){e.preventDefault();open(u.href,'_blank','noopener');}});
  const ua=navigator.userAgent,pf=/iphone|ipad|ipod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)?'ios':/android/i.test(ua)?'android':/mac/i.test(ua)?'mac':/win/i.test(ua)?'windows':'other';
  // GA loads a moment after the page, so wait for it (up to 10 s) instead of dropping events
  let gaSet=false;const ev=(n,p)=>{let t=0;(function go(){try{if(window.gtag){if(!gaSet){gtag('set','user_properties',{app_installed:'yes'});gaSet=true;}gtag('event',n,Object.assign({platform:pf,app_display:'installed'},p||{}));return;}}catch(e){return;}if(t++<40)setTimeout(go,250);})();};
  addEventListener('load',()=>{
    try{if(!sessionStorage.getItem('kg-open')){sessionStorage.setItem('kg-open','1');ev('app_open');}}catch(e){}
    let done=false;try{done=!!localStorage.getItem('kg-installed');}catch(e){return;}if(done)return;
    const send=()=>{const T=window.TALLY_CONFIG;if(!T||!T.url||!T.key)return;
      const id=Array.from(crypto.getRandomValues(new Uint8Array(12))).map(b=>b.toString(16).padStart(2,'0')).join('');
      fetch(T.url.replace(/\/+$/,'')+'/rest/v1/app_installs',{method:'POST',headers:{apikey:T.key,Authorization:'Bearer '+T.key,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({device:id,platform:pf})})
        .then(r=>{if(r.ok||r.status===409){try{localStorage.setItem('kg-installed','1');}catch(e){}ev('app_first_open');}}).catch(()=>{});};
    if(window.TALLY_CONFIG)send();else{const s=document.createElement('script');s.src='/tally/config.js';s.onload=send;document.head.appendChild(s);}
  });
})();
