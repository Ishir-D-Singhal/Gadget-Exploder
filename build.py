"""Assemble src/ into one page.  Usage: python build.py
   index.html – the museum (GitHub Pages opens this first). Home gallery at /, exhibits at /#<id>.
   The pre-rendered images in media/ are made by tools/bake_server.py and must be published alongside it."""
import json
import re
from pathlib import Path
from urllib.parse import quote
here = Path(__file__).parent
src = here / "src"
r = lambda n: (src / n).read_text(encoding="utf8")
svg = " ".join((here / "favicon.svg").read_text(encoding="utf8").split()).replace('"', "'")
head_extra = '<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,' + quote(svg, safe=" /:=',.-") + '">'
data = "\n".join(r(n) for n in ("data-a.js", "data-b.js", "data-c.js", "data-d.js", "data-e.js", "data-f.js", "data-g.js", "data-h.js", "data-x.js"))
baked = r("baked.js") if (src / "baked.js").exists() else "const BAKED=null;\n"
m = re.search(r"const BAKED=(\{.*\});", baked)
if m:
    # fetch the first film frame straight away, at the size this screen will use, so the landing shows a machine immediately
    h = json.loads(m.group(1))["hero"]
    small, big = h["sizes"]
    f0 = lambda w: f'media/hero/{h["id"]}-{w}-00.webp'
    head_extra += (f'\n<link rel="preload" as="image" type="image/webp" href="{f0(small)}" media="(max-width:860px)" fetchpriority="high">'
                   f'\n<link rel="preload" as="image" type="image/webp" href="{f0(big)}" media="(min-width:861px)" fetchpriority="high">')
app = r("app.js")

out = (r("head.html").replace("<!--FAVICON-->", head_extra)
       + "<script>\n" + data + "\n" + baked + "</script>\n"
       + "<script>\n" + r("hero.js") + "\n</script>\n"
       + "<script type=\"module\">\n" + app + "\n</script>\n</body>\n</html>\n")
(here / "index.html").write_text(out, encoding="utf8")
print(f"index.html written ({len(out):,} chars)" + ("" if m else " — no baked images yet, run tools/bake_server.py"))
