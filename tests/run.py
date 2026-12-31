#!/usr/bin/env python3
"""Run the browser tests in headless Chrome. Needs only Python 3 and Chrome.

    python3 tests/run.py            run every test and exit with 1 if any fail
    python3 tests/run.py --serve    serve the tests, to open in your own browser
"""
import functools
import json
import os
import shutil
import subprocess
import sys
import tempfile
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TIMEOUT_SECONDS = 60
CHROME = [
    os.environ.get('CHROME', ''),
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    'google-chrome', 'chromium', 'chromium-browser',
]


class Server(ThreadingHTTPServer):
    daemon_threads = True
    request_queue_size = 64  # the default of 5 can drop connections when a page loads many files
    results = None

    def __init__(self, *args):
        super().__init__(*args)
        self.finished = threading.Event()

    def handle_error(self, request, client_address):
        # Chrome closing while a file is still being sent is normal. Report anything else.
        if not isinstance(sys.exc_info()[1], ConnectionError):
            super().handle_error(request, client_address)


class Handler(SimpleHTTPRequestHandler):
    def do_POST(self):
        body = self.rfile.read(int(self.headers['Content-Length']))
        self.server.results = json.loads(body)
        self.send_response(204)
        self.end_headers()
        self.server.finished.set()

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def log_message(self, *args):
        pass


def find_chrome():
    for candidate in CHROME:
        path = candidate and shutil.which(candidate)
        if path:
            return path
    sys.exit('Chrome was not found. Set CHROME to its path.')


def start_server(root):
    server = Server(('127.0.0.1', 0), functools.partial(Handler, directory=root))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server, 'http://127.0.0.1:%d/tests/index.html' % server.server_port


def run(root=ROOT):
    """Run every test against the site in root. Returns None if they don't finish."""
    server, url = start_server(root)
    # A temporary profile keeps this separate from any Chrome that is already open.
    profile = tempfile.mkdtemp(prefix='boxcars-tests-')
    chrome = subprocess.Popen(
        [find_chrome(), '--headless=new', '--no-first-run', '--no-default-browser-check',
         '--disable-extensions', '--user-data-dir=' + profile, url + '?report'],
        stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        server.finished.wait(TIMEOUT_SECONDS)
    finally:
        chrome.terminate()
        chrome.wait()
        server.shutdown()
        server.server_close()
        # Chrome's helper processes can still be writing here for a moment.
        shutil.rmtree(profile, ignore_errors=True)
    return server.results


def main():
    if '--serve' in sys.argv:
        print('Open %s (Ctrl+C to stop)' % start_server(ROOT)[1])
        try:
            threading.Event().wait()
        except KeyboardInterrupt:
            return 0

    results = run()
    if not results:
        print('The tests did not finish within %d seconds.' % TIMEOUT_SECONDS)
        return 1
    failed = [r for r in results if r['error']]
    for r in results:
        print('%s  %s%s' % ('FAIL' if r['error'] else 'pass', r['name'],
                            '\n        ' + r['error'] if r['error'] else ''))
    print('\n%d passed, %d failed' % (len(results) - len(failed), len(failed)))
    return 1 if failed else 0


if __name__ == '__main__':
    sys.exit(main())
