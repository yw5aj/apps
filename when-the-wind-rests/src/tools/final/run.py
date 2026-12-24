import socket,sys
sys.stdout.reconfigure(line_buffering=True)
s=socket.socket(socket.AF_UNIX); s.connect('/tmp/final/s.sock'); s.sendall((open(sys.argv[1]).read() if len(sys.argv)>1 else sys.stdin.read()).encode()); s.shutdown(socket.SHUT_WR)
while True:
    d=s.recv(65536)
    if not d: break
    sys.stdout.write(d.decode(errors='replace')); sys.stdout.flush()
