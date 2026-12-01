"""The bridge between the website and the trading tools.

Start it:   python backend/server.py
It finds the tools in the sibling folder ../indian-day-trader-skill
(set TRADER_ROOT to use another folder). It only listens on this computer
(127.0.0.1), never on the network.

  GET  /api/steps        the buttons
  GET  /api/files        the saved trader/*.json files
  GET  /api/status       is NSE open?
  GET  /api/info         where the tools are, which Python runs them
  POST /api/run/<step>   run one step, return what it printed

After `npm run build` it also serves the finished website (frontend/dist),
so one command runs everything on http://127.0.0.1:8000."""

import json
import mimetypes
import os
import re
import subprocess
import sys
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

from commands import STEP_BY_ID, build_command, public_steps

HERE = Path(__file__).resolve().parent
ROOT = Path(os.environ.get("TRADER_ROOT") or HERE.parent.parent / "indian-day-trader-skill").resolve()
TRADER = ROOT / "trader"
DIST = (HERE.parent / "frontend" / "dist").resolve()
HOST = "127.0.0.1"
PORT = int(os.environ.get("TRADER_PORT") or 8000)
TIMEOUT = 600                                # 10 minutes: the daily scan can be slow
RUN_LOCK = threading.Lock()                  # one tool at a time, so two never write the same file

# The saved files the website can read. Key -> path inside trader/
FILES = {
    "config": "config.json", "universe": "universe.txt", "watchlist": "watchlist.json",
    "entry": "entry.json", "plan": "plan.json", "timemachine": "timemachine.json",
    "orders": "orders.json", "risk": "state/risk.json", "alerts": "alerts.json",
    "alert_state": "state/alerts.json", "prices": "prices.json",
}


def run_tool(command):
    """Run one tool exactly like the terminal would, and capture what it prints."""
    start = time.time()
    proc = subprocess.run(
        [sys.executable] + command, cwd=ROOT, capture_output=True, text=True,
        encoding="utf-8", errors="replace", timeout=TIMEOUT,
        env={**os.environ, "PYTHONIOENCODING": "utf-8"},
    )
    return {"command": "python " + " ".join(command), "exit_code": proc.returncode,
            "stdout": proc.stdout, "stderr": proc.stderr, "seconds": round(time.time() - start, 1)}


def read_files():
    out = {}
    for key, name in FILES.items():
        path = TRADER / name
        info = {"file": "trader/" + name, "exists": path.exists(), "updated": None, "data": None}
        if info["exists"]:
            info["updated"] = time.strftime("%Y-%m-%d %H:%M", time.localtime(path.stat().st_mtime))
            if name.endswith(".json"):
                try:
                    info["data"] = json.loads(path.read_text(encoding="utf-8"))
                except ValueError:
                    info["error"] = "not valid JSON"
            else:
                info["lines"] = sum(1 for line in path.read_text(encoding="utf-8").splitlines() if line.strip())
        out[key] = info
    return out


class Handler(BaseHTTPRequestHandler):
    server_version = "TraderAPI/1.0"

    def log_message(self, fmt, *args):      # one short line per request
        sys.stderr.write("  %s %s\n" % (time.strftime("%H:%M:%S"), fmt % args))

    def send_body(self, code, body, ctype):
        self.send_response(code)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def send_json(self, code, data):
        self.send_body(code, json.dumps(data, ensure_ascii=False).encode("utf-8"), "application/json; charset=utf-8")

    def do_GET(self):
        path = urlparse(self.path).path
        if path == "/api/steps":
            return self.send_json(200, public_steps())
        if path == "/api/files":
            return self.send_json(200, read_files())
        if path == "/api/info":
            return self.send_json(200, {"root": str(ROOT), "python": sys.version.split()[0],
                                        "tools_found": (ROOT / "trader-entry" / "entry.py").exists()})
        if path == "/api/status":
            try:
                result = run_tool(["trader-alerts/alerts.py", "status", "--json"])
                return self.send_json(200, json.loads(result["stdout"]))
            except (ValueError, subprocess.TimeoutExpired):
                return self.send_json(500, {"error": "could not read the market status"})
        if path.startswith("/api/"):
            return self.send_json(404, {"error": "not found"})
        return self.serve_site(path)

    def serve_site(self, path):
        """The built website (npm run build). Unknown paths get index.html (the app picks the screen)."""
        if not DIST.exists():
            return self.send_json(404, {"error": "website not built: run `npm run build` in frontend, "
                                                 "or use `npm run dev` and open http://localhost:5173"})
        target = (DIST / path.lstrip("/")).resolve()
        if DIST not in target.parents or not target.is_file():      # outside dist, or a screen name
            target = DIST / "index.html"
        ctype = mimetypes.guess_type(str(target))[0] or "application/octet-stream"
        self.send_body(200, target.read_bytes(), ctype)

    def do_POST(self):
        match = re.fullmatch(r"/api/run/([a-z_]+)", urlparse(self.path).path)
        if not match or match.group(1) not in STEP_BY_ID:
            return self.send_json(404, {"error": "unknown step"})
        try:
            length = int(self.headers.get("Content-Length") or 0)
            params = json.loads(self.rfile.read(length) or b"{}")
            if not isinstance(params, dict):
                raise ValueError("send the inputs as a JSON object")
            command = build_command(match.group(1), params)
        except ValueError as e:
            return self.send_json(400, {"error": str(e)})
        if not RUN_LOCK.acquire(blocking=False):
            return self.send_json(409, {"error": "Another step is still running. Wait for it to finish."})
        try:
            return self.send_json(200, run_tool(command))
        except subprocess.TimeoutExpired:
            return self.send_json(504, {"error": "The step took longer than %d seconds and was stopped." % TIMEOUT})
        finally:
            RUN_LOCK.release()


def main():
    if not (ROOT / "trader-entry" / "entry.py").exists():
        print("Cannot find the trading tools in %s" % ROOT)
        print("Put trader-web next to the indian-day-trader-skill folder, or set TRADER_ROOT.")
        return 1
    if sys.version_info < (3, 8):
        print("Python %s is too old: the tools need 3.8 or newer." % sys.version.split()[0])
        return 1
    print("Trader API on http://%s:%d" % (HOST, PORT))
    print("  tools:   %s" % ROOT)
    print("  python:  %s" % sys.version.split()[0])
    print("  website: %s" % ("http://%s:%d" % (HOST, PORT) if DIST.exists() else "run `npm run dev` in frontend"))
    print("Press Ctrl+C to stop.")
    try:
        ThreadingHTTPServer((HOST, PORT), Handler).serve_forever()
    except KeyboardInterrupt:
        print("\nStopped.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
