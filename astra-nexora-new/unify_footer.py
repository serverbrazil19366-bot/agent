"""Make every static page use the same footer as the app (src/partials/footer.html + /css/nx-footer.css)."""
import re
from pathlib import Path

def unify(platform: Path) -> int:
    part = (platform / "src" / "partials" / "footer.html").read_text(encoding="utf-8")
    part = part[: part.index("</footer>") + len("</footer>")]
    link = '<link rel="stylesheet" href="/css/nx-footer.css">'
    n = 0
    for f in (platform / "public" / "site").rglob("*.html"):
        t = f.read_text(encoding="utf-8", errors="ignore")
        m = re.search(r"<footer\b.*?</footer>", t, re.S)
        if not m or 'class="nx-footer"' in m.group(0): continue
        t = t[: m.start()] + part + t[m.end():]
        if "nx-footer.css" not in t: t = t.replace("</head>", link + "\n</head>", 1)
        f.write_text(t, encoding="utf-8"); n += 1
    return n

if __name__ == "__main__":
    print("footers unified:", unify(Path(__file__).resolve().parent.parent / "astra-nexora-platform"))
