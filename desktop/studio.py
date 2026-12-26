"""Rolefit local résumé studio. Python 3.11+, no package installation."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import secrets, json, threading, webbrowser, sys, time, os, signal, atexit, socket
from pathlib import Path
from engine import Engine
from documents import extract, docx

ROOT=Path(__file__).resolve().parent
TOKEN=secrets.token_urlsafe(30)
ai=Engine()
MIME={'html':'text/html','js':'text/javascript','css':'text/css','svg':'image/svg+xml'}
ASSETS={'/':'index.html','/ui.css':'ui.css','/app.js':'app.js','/core.js':'core.js','/logo.svg':'logo.svg'}

class Handler(BaseHTTPRequestHandler):
    def log_message(self,*args):pass
    def send(self,body,mime='application/json',code=200):
        if not isinstance(body,bytes):body=json.dumps(body,ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header('Content-Type',mime)
        self.send_header('Content-Length',str(len(body)))
        self.send_header('Cache-Control','no-store')
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('Referrer-Policy','no-referrer')
        self.send_header('Content-Security-Policy',"default-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; connect-src 'self'")
        self.end_headers()
        try:self.wfile.write(body)
        except OSError:pass
    def valid(self):
        return self.headers.get('Host')==self.server.host
    def do_GET(self):
        if not self.valid() or self.path not in ASSETS:return self.send({},code=404)
        folder=ROOT.parent/'docs' if self.path in ('/ui.css','/core.js','/logo.svg') else ROOT
        f=folder/ASSETS[self.path]
        data=f.read_bytes()
        if self.path=='/':data=data.replace(b'__SESSION__',TOKEN.encode())
        self.send(data,MIME[f.suffix[1:]]+'; charset=utf-8')
    def do_POST(self):
        if (not self.valid() or self.headers.get('X-Rolefit')!=TOKEN or
            self.headers.get('Origin','http://'+self.server.host)!='http://'+self.server.host):
            return self.send({'error':'Reopen the studio from the launcher.'},code=403)
        try:
            length=int(self.headers.get('Content-Length',0))
            if length<0 or length>10*1024*1024:raise ValueError('Use a file up to 10 MB.')
            raw=self.rfile.read(length)
            action=self.path
            if action=='/models' or action=='/refresh':
                if action=='/refresh':threading.Thread(target=ai.refresh,daemon=True).start()
                return self.send({'models':ai.models,'status':ai.status,'loading':ai.start_lock.locked() or action=='/refresh'})
            if action.startswith('/read/'):
                try:result=extract(raw,action.split('/')[-1])
                except ValueError as e:
                    if type(e) is ValueError and len(str(e))<175: raise
                    raise ValueError('Could not read the file. Paste the original text instead.')
                except Exception:raise ValueError('The file could not be read. Paste the text or try another format.')
                return self.send(result)
            if action=='/rewrite':return self.send(ai.rewrite(json.loads(raw)))
            if action=='/docx':return self.send(docx(json.loads(raw)),'application/vnd.openxmlformats-officedocument.wordprocessingml.document')
            if action=='/exit':
                self.send({'ok':True})
                threading.Thread(target=self.server.shutdown,daemon=True).start()
                return
            self.send({},code=404)
        except (ValueError,RuntimeError) as e:self.send({'error':str(e)},code=400)
        except Exception:self.send({'error':'Could not process the input. Check the format and try again.'},code=400)

class StudioServer(ThreadingHTTPServer):
    # On Windows, address reuse can bind two studios to the same endpoint.
    # Each instance has its own session and needs a distinct listener.
    allow_reuse_address = os.name != 'nt'
    def server_bind(self):
        if os.name == 'nt':
            self.socket.setsockopt(socket.SOL_SOCKET, socket.SO_EXCLUSIVEADDRUSE, 1)
        super().server_bind()

def create_server(port=18432):
    try:s=StudioServer(('127.0.0.1',port),Handler)
    except OSError:s=StudioServer(('127.0.0.1',0),Handler)
    s.host='127.0.0.1:'+str(s.server_port)
    return s

def load_models():
    ai.refresh()
    if 'qwen3:8b' in ai.models:
        print('   Qwen3 8B detected. Ready for offline use.', flush=True)
    else:
        print('   Qwen3 8B unavailable. Open Local AI to check available models.', flush=True)

def main():
    srv=create_server()
    url='http://'+srv.host+'/'
    if srv.server_port!=18432:
        print('   The usual address is busy. Use this new address and Open JSON for saved drafts.',flush=True)
    print('\n   ROLEFIT 1.2    |    Qwen3 8B Edition\n\n   Open '+url+' in Chrome or Edge.\n   Keep this window open. Use Exit studio or Ctrl+C to quit.\n',flush=True)
    atexit.register(ai.stop)
    threading.Thread(target=load_models,daemon=True).start()
    if '--no-browser' not in sys.argv and os.environ.get('ROLEFIT_NO_BROWSER')!='1':webbrowser.open_new_tab(url)
    try:srv.serve_forever()
    except KeyboardInterrupt:pass
    finally:
        srv.server_close()
        ai.stop()

if __name__=='__main__':main()

