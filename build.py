#!/usr/bin/env python3
"""Builds index.html (the app, one file) from the parts in src/.
Run:  python3 build.py
src/shell.html  the page itself (the HTML)
src/gliss.css   the looks
src/js/*.js     the code, joined in the order of their numbers"""
import glob,os
here=os.path.dirname(os.path.abspath(__file__));src=os.path.join(here,'src')
rd=lambda p:open(p,encoding='utf-8').read()
js=''.join(rd(f) for f in sorted(glob.glob(os.path.join(src,'js','*.js'))))
html=rd(os.path.join(src,'shell.html')).replace('/*CSS*/\n',rd(os.path.join(src,'gliss.css')),1).replace('/*JS*/\n',js,1)
open(os.path.join(here,'index.html'),'w',encoding='utf-8').write(html)
print('index.html built:',len(html.split('\n')),'lines')
