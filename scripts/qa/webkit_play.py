import sys,os,json,time,subprocess,importlib.util
sys.path.insert(0,'/tmp/sv');import drivers
from selenium import webdriver
from selenium.webdriver.webkitgtk.options import Options
from selenium.webdriver.webkitgtk.service import Service
sys.argv_keep=sys.argv;av=sys.argv;sys.argv=['x','0','1','393','852','t']
src=open('/tmp/au/au.py').read();ns={};exec(src[:src.index('ARGS=')],ns);OLD=ns['D']
e2=open('/tmp/e2e/e2e.py').read();i=e2.index('D.update({');j=e2.index('\n})',i)+3;exec(e2[i:j],{'D':OLD});sys.argv=av
T=json.load(open('/tmp/sv/tables.json'))
def drv(g):
    if g in drivers.D: return drivers.D[g]
    d=OLD.get(g);return "(()=>{const g=window.__g;%s})()"%d if d and d!='0' else None
SLOW={'biathlon':900,'brick':900,'pinball':1200,'puck':1500,'stones':340,'bowls':340,'slide':340,'drift':450,'sticky':500,'crossing':500}
OPEN="(()=>{const b=[...document.querySelectorAll('[data-wlv], #levels .wl:not(#bDuelHome):not(#bPrac), #levels button:not(#bDuelHome)')];const e=b[0];if(e)e.click();return b.length})()"
DIS="(()=>{for(let k=0;k<4;k++){const b=[...document.querySelectorAll('button')].find(b=>/^(Got it|Play|Start|Let.s go|OK)$/i.test(b.innerText.trim())&&b.getClientRects().length&&b.closest('.modal.on,[role=dialog],.howOverlay,.how'));if(b)b.click();}document.querySelectorAll('.modal.on:not(#mWin)').forEach(m=>m.classList.remove('on'));const sk=[...document.querySelectorAll('button')].find(b=>/^Skip$/.test(b.innerText.trim())&&b.getClientRects().length);if(sk)sk.click();})()"
CARD="#mWin.on .sheet,.doneOverlay:not([hidden]) .doneCard"
def new():
    o=Options();o.binary_location='/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser';o.add_argument('--automation')
    d=webdriver.WebKitGTK(options=o,service=Service('/usr/bin/WebKitWebDriver'));d.set_window_size(393,852);d.set_script_timeout(30);d.set_page_load_timeout(60);return d
def one(d,g):
    out={'g':g};t0=time.time()
    d.get('http://127.0.0.1:8799/%s/'%g);time.sleep(1.5)
    out['gl']=d.execute_script("try{const c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'))}catch(e){return false}")
    out['nlv']=d.execute_script("return "+OPEN);time.sleep(1.2)
    if g in drivers.O: d.execute_script(drivers.O[g]);time.sleep(.9)
    d.execute_script(DIS);time.sleep(.4)
    dr=drv(g);f=drivers.FIN.get(g);fin=False
    for i in range(SLOW.get(g,300)):
        try: d.execute_script("try{__ev(arguments[0])}catch(e){window.__de=String(e&&e.stack||e)}","try{"+dr+"}catch(e){window.__de=String(e&&e.stack||e)}")
        except Exception as e: out['ev']=str(e)[:120]
        time.sleep(.28)
        try: d.execute_script("const b=[...document.querySelectorAll('button')].find(b=>/^Play today/.test(b.innerText.trim())&&b.getClientRects().length);if(b)b.click();")
        except Exception: pass
        try:
            if d.execute_script("return !!document.querySelector(arguments[0])",CARD): fin=True;break
            if f and d.execute_script("try{return !!__ev(arguments[0])}catch(e){return false}",f): fin=True;break
        except Exception as e: out['ev2']=str(e)[:120]
        if time.time()-t0>float(os.environ.get('GCAP','300')): break
    out['finished']=fin;time.sleep(1.2)
    try:
        out['errs']=d.execute_script("return window.__errs||[]")[:4];out['de']=(d.execute_script("return window.__de||''") or '')[:160]
        out['card']=d.execute_script("const h=document.querySelector(arguments[0]);if(!h)return null;const r=h.getBoundingClientRect();return {fit:r.top>=-1&&r.bottom<=innerHeight+1&&r.left>=-1&&r.right<=innerWidth+1,x:!!h.querySelector('.kaX'),hs:document.documentElement.scrollWidth-innerWidth,title:((h.querySelector('h2')||{}).innerText||'').slice(0,40)}",CARD)
        d.save_screenshot('/tmp/wk/shots/%s.png'%g)
    except Exception as e: out['fail']=str(e)[:150]
    out['secs']=round(time.time()-t0);return out
def main():
    os.makedirs('/tmp/wk/shots',exist_ok=True);fn='/tmp/wk/res.json';done=json.load(open(fn)) if os.path.exists(fn) else {}
    gs=sys.argv[1:] or sorted(T);T0=time.time();d=new()
    for g in gs:
        if g in done and not sys.argv[1:]: continue
        if time.time()-T0>float(os.environ.get('BUDGET','470')): break
        try: o=one(d,g)
        except Exception as e:
            o={'g':g,'fail':str(e)[:200]}
            try: d.quit()
            except Exception: pass
            d=new()
        done[g]=o;json.dump(done,open(fn,'w'));print(g,o.get('finished'),o.get('secs'),'gl',o.get('gl'),o.get('errs'),o.get('card'),o.get('fail','') or o.get('de',''),flush=True)
    d.quit();print('left',len([g for g in sorted(T) if g not in done]))
main()
