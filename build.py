"""Assemble src/ into one self-contained page.  Usage: python build.py
   index.html – the museum (GitHub Pages opens this first). Home gallery at /, exhibits at /#<id>."""
from pathlib import Path
from urllib.parse import quote
here = Path(__file__).parent
src = here / "src"
r = lambda n: (src / n).read_text(encoding="utf8")
svg = " ".join((here / "favicon.svg").read_text(encoding="utf8").split()).replace('"', "'")
fav = '<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,' + quote(svg, safe=" /:=',.-") + '">'
data = "\n".join(r(n) for n in ("data-a.js", "data-b.js", "data-c.js", "data-d.js", "data-e.js", "data-f.js", "data-g.js", "data-x.js"))
app = r("app.js")

out = (r("head.html").replace("<!--FAVICON-->", fav) + "<script>\n" + data
       + "\n</script>\n<script type=\"module\">\n" + app + "\n</script>\n</body>\n</html>\n")
(here / "index.html").write_text(out, encoding="utf8")
print(f"index.html written ({len(out):,} chars)")
