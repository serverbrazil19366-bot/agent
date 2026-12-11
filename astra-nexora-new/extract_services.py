import re, json, html
s = open("source/Solutions/solutions.html", encoding="utf-8").read()
rows = re.findall(r'<article class="service-row.*?</article>', s, re.S)
out = []
for r in rows:
    g = lambda p, f=0: (re.search(p, r, re.S) or [None, ""])[1]
    clean = lambda t: html.unescape(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", t))).strip()
    groups, cur = [], None
    for m in re.finditer(r"<h4>(.*?)</h4>|<li>(.*?)</li>", r, re.S):
        if m.group(1) is not None: cur = {"title": clean(m.group(1)), "items": []}; groups.append(cur)
        else:
            if cur is None: cur = {"title": "", "items": []}; groups.append(cur)
            cur["items"].append(clean(m.group(2)))
    out.append({"title": clean(g(r"<h3>(.*?)</h3>")), "label": clean(g(r'class="service-label">(.*?)</span>')),
                "intro": clean(g(r"<h3>.*?</h3>\s*<p>(.*?)</p>")), "image": g(r'<img\s+src="([^"]+)"'), "alt": g(r'alt="([^"]+)"'),
                "groups": groups})
json.dump(out, open("services.json", "w"), indent=1, ensure_ascii=False)
for i, x in enumerate(out, 1): print(i, x["title"], "|", x["label"], "|", sum(len(g["items"]) for g in x["groups"]), "items,", len(x["groups"]), "groups")
