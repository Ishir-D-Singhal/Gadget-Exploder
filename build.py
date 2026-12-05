"""Assemble src/ into a single self-contained index.html.  Usage: python build.py"""
from pathlib import Path
src = Path(__file__).parent / "src"
r = lambda n: (src / n).read_text(encoding="utf8")
out = (r("head.html") + "<script>\n" + r("data-a.js") + "\n" + r("data-b.js") + "\n" + r("data-c.js")
       + "\n</script>\n<script type=\"module\">\n" + r("app.js") + "\n</script>\n</body>\n</html>\n")
(Path(__file__).parent / "index.html").write_text(out, encoding="utf8")
print(f"index.html written ({len(out):,} chars)")
