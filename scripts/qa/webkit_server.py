import sys,os,urllib.parse,http.server,socketserver
sys.path.insert(0,'/tmp/sv');from lib import R,anchor,HOOK,CT
ERR="<script>window.__errs=[];addEventListener('error',function(e){__errs.push(String(e.message||e.error||'error')+' @'+(e.filename||'').split('/').slice(-2).join('/')+':'+e.lineno)});addEventListener('unhandledrejection',function(e){var r=e.reason;var m=String(r&&r.message||r);if(!/fetch|network|Load failed|NetworkError|access control/i.test(m))__errs.push('promise: '+m)});window.__shared=[];try{Object.defineProperty(navigator,'share',{configurable:true,value:function(d){__shared.push((d&&d.text||'')+' '+(d&&d.url||''));return Promise.resolve()}})}catch(e){}</script>"
class H(http.server.BaseHTTPRequestHandler):
    def log_message(self,*a): pass
    def do_GET(self):
        pth=urllib.parse.unquote(urllib.parse.urlparse(self.path).path).lstrip('/');fp=os.path.join(R,pth)
        if os.path.isdir(fp): fp=os.path.join(fp,'index.html')
        if not os.path.isfile(fp): self.send_response(404);self.end_headers();return
        ext=fp.rsplit('.',1)[-1];b=open(fp,'rb').read()
        if ext=='html':
            s=b.decode('utf-8');g=pth.strip('/').split('/')[0]
            k=s.find(anchor(g))
            if k>0 and pth.strip('/')==g: s=s[:k]+HOOK+s[k:]
            s=s.replace('<head>','<head>'+ERR,1) if '<head>' in s else ERR+s
            b=s.encode('utf-8')
        self.send_response(200);self.send_header('Content-Type',CT.get(ext,'application/octet-stream'));self.send_header('Content-Length',str(len(b)));self.send_header('Cache-Control','no-store');self.end_headers();self.wfile.write(b)
class T(socketserver.ThreadingMixIn,http.server.HTTPServer): daemon_threads=True;allow_reuse_address=True
T(('127.0.0.1',8799),H).serve_forever()
