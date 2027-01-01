"""Build the planner with its sample events, check that the year fits, and take the README's three screenshots.

Usage: python screenshots.py [folder]    (a new temporary folder by default; "docs" replaces the README's)
Needs: pip install playwright && playwright install chromium
"""
import functools
import http.server
import os
import subprocess
import sys
import tempfile
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[4]
# Fixed, so that the outlined "today" doesn't change from one set of screenshots to the next.
TODAY = "2027-01-01T12:00:00"


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def main():
    out = (ROOT / sys.argv[1]) if len(sys.argv) > 1 else Path(tempfile.mkdtemp(prefix="planner-shots-"))
    out.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="planner-build-") as build:
        # Blank settings mean sample events, so no real calendar can appear.
        env = {**os.environ, "VITE_GOOGLE_CLIENT_ID": "", "VITE_GOOGLE_CALENDAR_ID": ""}
        vite = ROOT / "node_modules" / "vite" / "bin" / "vite.js"
        subprocess.run(["node", str(vite), "build", "--outDir", build, "--emptyOutDir", "--logLevel", "warn"], cwd=ROOT, env=env, check=True)
        server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=build))
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            fits = take(f"http://127.0.0.1:{server.server_port}/", out)
        finally:
            server.shutdown()
            server.server_close()
    print(f"Screenshots: {out}")
    if not fits:
        sys.exit("The year no longer fits at 1704x822: check the sum in --row in app.css.")
    print("The year fits at 1704x822.")


def take(url, out):
    with sync_playwright() as p:
        browser = p.chromium.launch()

        def open_page(width, height):
            page = browser.new_page(viewport={"width": width, "height": height}, device_scale_factor=2)
            page.clock.set_fixed_time(TODAY)
            page.goto(url)
            page.get_by_text("Sample events").wait_for()
            page.evaluate("document.fonts.ready.then(() => true)")
            return page

        desktop = open_page(1704, 822)
        fits = desktop.evaluate("document.documentElement.scrollHeight <= innerHeight")
        desktop.screenshot(path=out / "planner.png")
        desktop.screenshot(path=out / "close-up.png", clip={"x": 1271, "y": 36, "width": 425, "height": 782})

        phone = open_page(390, 780)
        phone.evaluate("""() => {
            const july = document.querySelectorAll('.month')[6];
            document.querySelector('.scroller').scrollLeft += july.getBoundingClientRect().left - 10;
        }""")
        phone.screenshot(path=out / "phone.png")
        browser.close()
        return fits


main()
