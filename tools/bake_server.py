"""Pre-render the gallery thumbnails and the landing-page film into image files.

Usage (from the project folder):
    python build.py
    python tools/bake_server.py          # serves the site on http://localhost:8766
    open http://localhost:8766/?bake      # renders everything; the tab title counts progress, then says "bake: done"
    python build.py                       # picks up the new src/baked.js

Writes media/thumbs/<id>.webp, media/hero/<id>-<width>-<frame>.webp and src/baked.js.
Re-run it whenever a model or the landing film changes. Only listens on localhost.
"""
import re
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SAFE = re.compile(r"^(thumbs|hero)/[a-z0-9-]+\.webp$|^baked\.js$")


class Handler(SimpleHTTPRequestHandler):
    def do_POST(self):
        if not self.path.startswith("/__bake/"):
            return self.send_error(404)
        rel = self.path[len("/__bake/"):]
        if not SAFE.match(rel):
            return self.send_error(400, "unexpected path")
        dest = ROOT / "src" / "baked.js" if rel == "baked.js" else ROOT / "media" / rel
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(self.rfile.read(int(self.headers.get("Content-Length", 0))))
        self.send_response(204)
        self.end_headers()

    def log_message(self, *a):
        pass


if __name__ == "__main__":
    srv = ThreadingHTTPServer(("127.0.0.1", 8766), partial(Handler, directory=str(ROOT)))
    print("bake server on http://localhost:8766/?bake  (Ctrl+C to stop)")
    srv.serve_forever()
