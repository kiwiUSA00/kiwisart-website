#!/usr/bin/env python3
"""Give Stones, Bowls and Slalom the newer 3D look: the full three.js bundle, filmic tone mapping, sun shadows and
sky or room reflections (S3D.lift in /games/s3d.js). Run after any rebuild of those pages; safe to run twice.
usage: python3 scripts/sports3d/lift-old.py <repo root>"""
import sys,os
root=sys.argv[1]
OPT={'stones':"{indoor:true,box:16,env:.1,fill:.7,key:1.35}",'bowls':"{box:26,ground:0x4f7a3a}",'slalom':"{box:30,ground:0x3d5a3a,ahead:16,env:.08,fill:.7,key:1.35}"}
for g,opt in OPT.items():
    f=os.path.join(root,g,'index.html');s=open(f,encoding='utf-8').read()
    if 'S3D.lift' in s: print(g,'already lifted');continue
    a='<script src="/stones/three-stones.js">';assert s.count(a)==1,g
    s=s.replace(a,'<script src="/games/three-sport.js?v=2"></script><script src="/games/s3d.js?v=12">')
    a='T3.r.render(T3.scene,T3.cam)';assert s.count(a)==1,(g,s.count(a))
    s=s.replace(a,'(window.S3D&&S3D.lift?(T3._ls===T3.scene?T3.fx:(T3._ls=T3.scene,T3.fx=S3D.lift(T3.r,T3.scene,'+opt+'))).render(T3.scene,T3.cam,T3.look||null):T3.r.render(T3.scene,T3.cam))')
    open(f,'w',encoding='utf-8').write(s);print(g,'lifted')
