"""Assemble src/ into self-contained pages.  Usage: python build.py
   museum.html – the museum app
   index.html  – the landing page (GitHub Pages opens this first; reuses the device data and the 3D model builder)"""
from pathlib import Path
from urllib.parse import quote
here = Path(__file__).parent
src = here / "src"
r = lambda n: (src / n).read_text(encoding="utf8")
svg = " ".join((here / "favicon.svg").read_text(encoding="utf8").split()).replace('"', "'")
fav = '<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,' + quote(svg, safe=" /:=',.-") + '">'
data = "\n".join(r(n) for n in ("data-a.js", "data-b.js", "data-c.js", "data-d.js"))
app = r("app.js")

out = (r("head.html").replace("<!--FAVICON-->", fav) + "<script>\n" + data
       + "\n</script>\n<script type=\"module\">\n" + app + "\n</script>\n</body>\n</html>\n")
(here / "museum.html").write_text(out, encoding="utf8")
print(f"museum.html written ({len(out):,} chars)")

a, b = "/* ---------- materials & geometry ---------- */", "/* ---------- renderer / scene ---------- */"
engine = app[app.index(a):app.index(b)]
land = r("landing.html").replace("<!--FAVICON-->", fav).replace("/*DATA*/", data).replace("/*ENGINE*/", engine)
(here / "index.html").write_text(land, encoding="utf8")
print(f"index.html written ({len(land):,} chars)")
