#!/usr/bin/env python3
"""Local preview server that never lets the browser cache a page.

python3 -m http.server answers with Last-Modified and no Cache-Control, so
Safari happily serves a stale student.html from its own cache - CSS and JS are
cache-busted with ?v=, but the HTML that carries them is not, and an edit to
the markup silently does not appear. This serves the same tree with caching
turned off.

    python3 tools/serve.py [port]
"""
import functools
import http.server
import os
import socketserver
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8777


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()

    def send_response(self, *args, **kwargs):
        """Never answer 304: a conditional request would defeat the point."""
        super().send_response(*args, **kwargs)

    def log_message(self, format, *args):
        pass


class ReusableServer(socketserver.TCPServer):
    allow_reuse_address = True


if __name__ == "__main__":
    handler = functools.partial(NoCacheHandler, directory=ROOT)
    with ReusableServer(("", PORT), handler) as httpd:
        print("serving %s at http://localhost:%d (no-cache)" % (ROOT, PORT))
        httpd.serve_forever()
