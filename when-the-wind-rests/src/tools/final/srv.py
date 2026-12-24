"""常驻浏览器：python3 srv.py & ；用 run.py 把一段 python 送进来执行（能用 pg / T / helpers）。"""
import socket, os, io, traceback, contextlib, sys, time, json
from playwright.sync_api import sync_playwright
SOCK='/tmp/final/s.sock'; HERE=os.path.dirname(os.path.abspath(__file__))
if os.path.exists(SOCK): os.remove(SOCK)
G={'os':os,'time':time,'json':json,'LOGS':[]}
with sync_playwright() as p:
    G['p']=p; G['HERE']=HERE
    exec(compile(open(HERE+'/lib.py').read(),'lib.py','exec'),G)
    s=socket.socket(socket.AF_UNIX); s.bind(SOCK); s.listen(1); print('up',flush=True)
    while True:
        c,_=s.accept(); buf=b''
        while True:
            d=c.recv(65536)
            if not d: break
            buf+=d
        class W(io.TextIOBase):
            def write(self,t):
                try: c.sendall((t[:420]+('…' if len(t)>420 else '')).encode())
                except Exception: pass
                return len(t)
        code=buf.decode()
        if code.strip()=='QUIT': c.close(); break
        with contextlib.redirect_stdout(W()):
            try: exec(compile(code,'<cmd>','exec'),G)
            except BaseException: print('XX '+traceback.format_exc().strip().split('\n')[-1][:400]); print('  at',[ (f.name,f.lineno) for f in traceback.extract_tb(sys.exc_info()[2])][1:])
        c.close()
