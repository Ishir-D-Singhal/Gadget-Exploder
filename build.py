"""Assemble src/ into a single self-contained index.html.  Usage: python build.py"""
from pathlib import Path
from urllib.parse import quote
here = Path(__file__).parent
src = here / "src"
r = lambda n: (src / n).read_text(encoding="utf8")
svg = " ".join((here / "favicon.svg").read_text(encoding="utf8").split()).replace('"', "'")
fav = '<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,' + quote(svg, safe=" /:=',.-") + '">'
out = (r("head.html").replace("<!--FAVICON-->", fav) + "<script>\n" + r("data-a.js") + "\n" + r("data-b.js") + "\n" + r("data-c.js")
       + "\n</script>\n<script type=\"module\">\n" + r("app.js") + "\n</script>\n</body>\n</html>\n")
(here / "index.html").write_text(out, encoding="utf8")
print(f"index.html written ({len(out):,} chars)")
