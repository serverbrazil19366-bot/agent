"""Picks local stock photos by topic so a page never repeats an image and each image matches its content."""
import json, re
from pathlib import Path
HERE = Path(__file__).parent
META = {k: " ".join(v).lower() for k, v in json.loads((HERE / "images_meta.json").read_text()).items()}
POOL = sorted(p.stem for p in (HERE / "images").glob("*.jpg"))
WORDS = lambda s: {w for w in re.findall(r"[a-z]{4,}", s.lower())} - {"with", "that", "and", "the", "business", "professionals", "working", "together"}

class Alloc:
    def __init__(self): self.count = {}
    def use(self, pid): self.count[pid] = self.count.get(pid, 0) + 1
    def pick(self, kw, page_used=(), strict_unique=True):
        kws = WORDS(kw); best, bs = None, -1e9
        for pid in POOL:
            if pid in page_used: continue
            n = self.count.get(pid, 0)
            if strict_unique and n and any(self.count.get(q, 0) == 0 for q in POOL if q not in page_used) and False: pass
            score = sum(w in META.get(pid, "") for w in kws) * 10 - n * 7
            if score > bs: best, bs = pid, score
        self.use(best); return best

GLOBAL = Alloc(); _MEMO = {}
def assign(key, kw, used=()):
    """Stable photo for a key (item, tool, article...). Same key always gets the same photo."""
    if key not in _MEMO: _MEMO[key] = GLOBAL.pick(kw, used)
    return _MEMO[key]

def local(pid, w=None): return f"/site/img/{pid}.jpg"

IMG_TAG = re.compile(r"<img\b[^>]*>")
def dedupe_page(html: str, alloc: Alloc) -> str:
    """Within one page, replace a repeated <img> with a different, topic-matched photo."""
    seen = set(re.findall(r"url\(['\"]?/site/img/(photo-[\w-]+)\.jpg", html))
    def fix(m):
        tag = m.group(0); mm = re.search(r"/site/img/(photo-[\w-]+)\.jpg", tag)
        if not mm: return tag
        pid = mm.group(1)
        if pid not in seen: seen.add(pid); alloc.use(pid); return tag
        alt = re.search(r'alt="([^"]*)"', tag); new = alloc.pick(alt.group(1) if alt else "", seen)
        seen.add(new)
        return tag.replace(mm.group(0), local(new))
    return IMG_TAG.sub(fix, html)

SERVICE_WHY = {  # keywords for the second photo on each service page
 "digital-marketing":"marketing growth strategy planning team", "social-media-marketing":"social media planning instagram", "content-marketing":"content creative writing workspace",
 "graphic-design-branding":"design identity creative", "video-production":"video production editing creative", "website-development":"developer workspace responsive website code",
 "e-commerce-solutions":"online shopping commerce store marketplace", "ai-automation":"automation technology components", "crm-lead-management":"lead management crm data interface",
 "software-technology":"software development code developers", "digital-products":"digital products resources creators", "seo-analytics":"search analytics dashboard reporting",
 "customer-engagement":"customer support engagement meeting", "digital-transformation":"business systems cloud transformation", "industry-solutions":"industry team discussing digital project",
 "emerging-technology":"robotics emerging future technology"}
ARTICLE_KW = {"how-ai-is-changing-the-way-businesses-work":"artificial intelligence business automation","how-small-businesses-can-start-using-ai":"small business laptop planning ai",
 "building-a-digital-marketing-strategy-that-works":"digital marketing analytics strategy","what-makes-a-modern-business-website-effective":"website development responsive design",
 "why-workflow-automation-matters-for-growing-teams":"automation technology components","understanding-digital-transformation-for-businesses":"business collaboration team digital product",
 "technology-trends-shaping-the-digital-landscape":"technology innovation developers","seo-fundamentals-every-business-should-understand":"seo search engine optimisation",
 "planning-a-software-product-from-idea-to-launch":"software development code","connecting-business-tools-through-integrations":"connected business systems productivity"}
INDUSTRY_KW = {"healthcare":"healthcare technology","dental-clinics":"healthcare digital software interface","manufacturing":"robotics technology hardware","education":"students learning classroom",
 "professional-services":"professionals meeting partnership","retail-ecommerce":"shopping store commerce"}
ACADEMY_KW = {"digital-marketing":"digital marketing analytics learning","seo-search":"search engine optimisation","web-development":"web developer code","ai-automation":"artificial intelligence technology",
 "creative-skills":"creative design workspace","business-growth":"business planning strategy beginner"}
