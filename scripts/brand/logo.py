# Kiwi's Art Games logo (Jan 1 2027): "Kiwi on the board". Four rounded squares: the kiwi face, then dice showing one, two and three in the level colors.
# Run with an argument to re-render the icon and promo images (needs Playwright + Chrome):  python3 scripts/brand/logo.py render
import sys,os,re,glob,asyncio
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def face(cx,cy,k):
    return ('<circle cx="%g" cy="%g" r="%g" fill="#141414"/><circle cx="%g" cy="%g" r="%g" fill="#141414"/><circle cx="%g" cy="%g" r="%g" fill="#fffdf6"/><circle cx="%g" cy="%g" r="%g" fill="#fffdf6"/>'
            '<circle cx="%g" cy="%g" r="%g" fill="#f5a04c"/><circle cx="%g" cy="%g" r="%g" fill="#f5a04c"/><path d="M%g %g Q%g %g %g %g" fill="none" stroke="#141414" stroke-width="%g" stroke-linecap="round"/>')%(
        cx-13*k,cy-6*k,7*k, cx+13*k,cy-6*k,7*k, cx-10.5*k,cy-8.5*k,2.4*k, cx+15.5*k,cy-8.5*k,2.4*k, cx-23*k,cy+8*k,6*k, cx+23*k,cy+8*k,6*k, cx-11*k,cy+10*k, cx,cy+22*k, cx+11*k,cy+10*k, 6*k)
MARK=('<rect x="8" y="8" width="88" height="88" rx="22" fill="#8a6a43" stroke="#141414" stroke-width="7"/><rect x="19" y="19" width="66" height="66" rx="15" fill="#b6dc74"/>'
      '<circle cx="52" cy="52" r="27" fill="#fffdf6" stroke="#141414" stroke-width="5"/>'+face(52,53,0.62)+
      '<rect x="104" y="8" width="88" height="88" rx="22" fill="#f5c242" stroke="#141414" stroke-width="7"/><rect x="8" y="104" width="88" height="88" rx="22" fill="#ef6b6b" stroke="#141414" stroke-width="7"/>'
      '<rect x="104" y="104" width="88" height="88" rx="22" fill="#b57bee" stroke="#141414" stroke-width="7"/>'
      '<g fill="#141414"><circle cx="148" cy="52" r="9"/><circle cx="38" cy="134" r="8"/><circle cx="66" cy="162" r="8"/><circle cx="130" cy="130" r="7.5"/><circle cx="148" cy="148" r="7.5"/><circle cx="166" cy="166" r="7.5"/></g>')
NAVY='#0f1b2d'
def mark_svg(extra=''):      # the mark alone, transparent ground
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"%s>%s</svg>'%(extra,MARK)
def icon_svg(scale=0.72):    # square app icon: navy ground edge to edge, the mark centered. scale .72 for ordinary icons, .6 for maskable (safe zone)
    s=512*scale/200;o=(512-200*s)/2
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="%s"/><g transform="translate(%.2f %.2f) scale(%.4f)">%s</g></svg>'%(NAVY,o,o,s,MARK)
HLOGO='<div class="hlogo" role="img" aria-label="Kiwi&#39;s Art Games" style="aspect-ratio:1/1;max-width:140px">\n    '+mark_svg(' aria-hidden="true"')+'\n  </div>'
def promo_html(w,h,cx,cy,size):
    dots=''.join('<i style="left:%d%%;top:%d%%;width:%dpx;height:%dpx;background:%s;border-radius:%s"></i>'%d for d in [(59,13,w//95,w//95,'#ff7eb6','50%'),(46,20,w//80,w//80,'#3cc7a6','50%'),(76,16,w//95,w//95,'#f5a04c','50%'),(45,48,w//70,w//70,'#f5c242','3px'),(75,50,w//80,w//80,'#b57bee','3px')])
    return ('<!doctype html><meta charset="utf-8"><style>html,body{margin:0}body{width:%dpx;height:%dpx;overflow:hidden;position:relative;background:radial-gradient(circle at %d%% %d%%,#2b7bd0 0%%,#1b5aa6 38%%,#0f2f63 100%%)}'
            '.c{position:absolute;border-radius:50%%}i{position:absolute;display:block}svg{position:absolute;filter:drop-shadow(0 %dpx %dpx rgba(8,20,45,.45))}</style>'
            '<div class="c" style="left:-8%%;top:-22%%;width:%dpx;height:%dpx;background:rgba(40,160,120,.32)"></div><div class="c" style="left:50%%;top:-14%%;width:%dpx;height:%dpx;background:rgba(120,120,220,.30)"></div>'
            '<div class="c" style="left:82%%;top:34%%;width:%dpx;height:%dpx;background:rgba(150,140,150,.38)"></div>%s%s')%(
            w,h,int(cx/w*100),int(cy/h*100),size//28,size//14,int(w*.33),int(w*.33),int(w*.17),int(w*.17),int(w*.2),int(w*.2),dots,
            mark_svg(' style="left:%dpx;top:%dpx;width:%dpx;height:%dpx"'%(cx-size//2,cy-size//2,size,size)))
async def render():
    from playwright.async_api import async_playwright
    async with async_playwright() as pw:
        br=await pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        async def shot(html,w,h,path,jpg=False):
            p=await br.new_page(viewport={'width':w,'height':h});await p.set_content(html);await p.wait_for_timeout(150)
            await p.screenshot(path=path,type='jpeg' if jpg else 'png',**({'quality':88} if jpg else {}));await p.close()
        wrap=lambda svg,n:'<!doctype html><style>html,body{margin:0}svg{display:block;width:%dpx;height:%dpx}</style>%s'%(n,n,svg)
        I=ROOT+'/games/icons/'
        for n,f,sc in [(192,'icon-192.png',.72),(512,'icon-512.png',.72),(180,'apple-touch-icon.png',.72),(192,'icon-maskable-192.png',.6),(512,'icon-maskable-512.png',.6)]:
            await shot(wrap(icon_svg(sc),n),n,n,I+f)
            await shot(wrap(icon_svg(sc),n),n,n,I+f.replace('.png','-v2.png'))   # the names pages and the manifest point at; a new name is what makes an installed app notice
        await shot(promo_html(2400,1200,1740,410,430),2400,1200,ROOT+'/images/hero-promo-games.jpg',True)
        await shot(promo_html(900,1500,450,440,400),900,1500,ROOT+'/images/hero-promo-games-mobile.jpg',True)
        await br.close()
def apply():
    open(ROOT+'/games/icons/icon.svg','w',encoding='utf-8').write(icon_svg())
    open(ROOT+'/games/icons/icon-v2.svg','w',encoding='utf-8').write(icon_svg())
    n=0
    for f in glob.glob(ROOT+'/**/*.html',recursive=True)+glob.glob(ROOT+'/scripts/**/*.py',recursive=True):
        if 'node_modules' in f or f.endswith('brand/logo.py'): continue
        try:s=open(f,encoding='utf-8').read()
        except Exception: continue
        i=s.find('<div class="hlogo"')
        if i<0: continue
        j=s.find('</div>',i)
        if '<svg' not in s[i:j]: print('skipped (template?)',f);continue
        s=s[:i]+HLOGO+s[j+6:];open(f,'w',encoding='utf-8').write(s);n+=1
    print('header logos replaced in',n,'files')
if __name__=='__main__':
    apply()
    if len(sys.argv)>1 and sys.argv[1]=='render': asyncio.run(render())
