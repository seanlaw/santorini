"""Web server for Santorini. Uses only the Python standard library.

Run `/usr/bin/python3 app.py`, then open http://localhost:8000
Add `--host 0.0.0.0` to let other devices on the network play.
"""

import argparse
import json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Lock

from game import Game, IllegalMove

ACTIONS = ("/api/place", "/api/move", "/api/build", "/api/undo", "/api/reset")
MAX_BODY = 1000  # bytes; real requests are far smaller
STATIC = Path(__file__).resolve().parent / "static"
FILES = {
    "/": ("index.html", "text/html; charset=utf-8"),
    "/style.css": ("style.css", "text/css; charset=utf-8"),
    "/game.js": ("game.js", "text/javascript; charset=utf-8"),
}


def act(game, path, data):
    """Apply one POST request to the game."""
    if path == "/api/reset":
        game.reset()
        return
    if path == "/api/undo":
        game.undo()
        return
    row, col = data["row"], data["col"]
    if type(row) is not int or type(col) is not int:
        raise TypeError("row and col must be whole numbers")
    if path == "/api/place":
        game.place(row, col)
    elif path == "/api/move":
        game.move(data["worker"], row, col)
    else:
        game.build(row, col)


class Handler(BaseHTTPRequestHandler):
    timeout = 10  # seconds before dropping a connection that went quiet

    def do_GET(self):
        if self.path == "/api/state":
            with self.server.lock:
                state = self.server.game.to_dict()
            self.send_json(200, state)
        elif self.path in FILES:
            name, content_type = FILES[self.path]
            self.send_body(200, content_type, (STATIC / name).read_bytes())
        else:
            self.send_json(404, {"error": "Not found."})

    def do_POST(self):
        if self.path not in ACTIONS:
            self.send_json(404, {"error": "Not found."})
            return
        # Browsers can't send JSON cross-site without permission, so this
        # stops other websites from playing moves on a local game.
        if self.headers.get_content_type() != "application/json":
            self.send_json(415, {"error": "Send JSON."})
            return
        try:
            length = int(self.headers.get("Content-Length", 0))
            if not 0 <= length <= MAX_BODY:
                raise ValueError("bad body size")
            data = json.loads(self.rfile.read(length))
            with self.server.lock:
                act(self.server.game, self.path, data)
                state = self.server.game.to_dict()
        except IllegalMove as error:
            self.send_json(409, {"error": str(error)})
        except (ValueError, KeyError, TypeError):
            self.send_json(400, {"error": "Bad request."})
        else:
            self.send_json(200, state)

    def send_json(self, status, data):
        self.send_body(status, "application/json", json.dumps(data).encode())

    def send_body(self, status, content_type, body):
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)


def make_server(port, host="127.0.0.1"):
    server = ThreadingHTTPServer((host, port), Handler)
    server.game = Game()
    server.lock = Lock()
    return server


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Run Santorini.")
    parser.add_argument("--port", type=int, default=8000)
    parser.add_argument(
        "--host",
        default="127.0.0.1",
        help="address to listen on; 0.0.0.0 lets other devices on the network play",
    )
    args = parser.parse_args()
    server = make_server(args.port, args.host)
    print(f"Listening on {args.host}, port {server.server_port} (Ctrl+C to stop)", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
