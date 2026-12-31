# Serves the sculptures and saves the rendered pictures into src/statues.
import http.server, os, re
HERE=os.path.dirname(os.path.abspath(__file__)); os.chdir(HERE)
class H(http.server.SimpleHTTPRequestHandler):
    def do_POST(self):
        name=self.path.strip('/')
        if not re.fullmatch(r'(white|blue)-[12]\.webp',name): return self.send_error(400)
        data=self.rfile.read(int(self.headers['Content-Length'])); open(os.path.join('..','src','statues',name),'wb').write(data)
        self.send_response(204); self.end_headers()
    def end_headers(self):
        self.send_header('Cache-Control','no-store'); super().end_headers()
http.server.ThreadingHTTPServer(('127.0.0.1',8002),H).serve_forever()
