#!/usr/bin/env python3
"""Tạo trang link đẹp cho từng mô phỏng: /<slug>/index.html (từ khung.html).
Chạy lại mỗi khi thêm mô phỏng: python3 tools/build_pages.py"""
import json, os, re, shutil, unicodedata, html
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = "https://3dkhampha.pages.dev"
RESERVED = {"mo-phong", "thumbs", "tools", "khung"}

def slugify(t):
    t = t.replace("đ", "d").replace("Đ", "D")
    t = unicodedata.normalize("NFKD", t).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", t.lower()).strip("-")

data_p = os.path.join(ROOT, "data.json")
raw = open(data_p, encoding="utf-8").read()
data = json.loads(raw)
used = set()
for it in data["items"]:
    s = it.get("slug") or slugify(it["title"])
    assert s not in RESERVED and s not in used, s
    it["slug"] = s; used.add(s)
open(data_p, "w", encoding="utf-8").write(json.dumps(data, ensure_ascii=False, indent=2) + "\n")

tpl = open(os.path.join(ROOT, "khung.html"), encoding="utf-8").read()
groups = {g["id"]: g for g in data["groups"]}
# xoá thư mục slug cũ không còn dùng
for d in os.listdir(ROOT):
    p = os.path.join(ROOT, d, ".sim-page")
    if os.path.exists(p) and d not in used: shutil.rmtree(os.path.join(ROOT, d))
urls = [SITE + "/"]
for it in data["items"]:
    s, f = it["slug"], it["file"]
    title = f'{it["title"]} – Mô phỏng 3D | 3D Khám phá'
    desc = it.get("desc", "")
    gname = groups.get(it["group"], {}).get("name", "")
    img = f'{SITE}/thumbs/{f[:-5]}.jpg'
    url = f'{SITE}/{s}/'
    e = html.escape
    head = (f'<title>{e(title)}</title>\n'
            f'<meta name="description" content="{e(desc)}">\n'
            f'<link rel="canonical" href="{url}">\n'
            f'<meta property="og:type" content="website">\n'
            f'<meta property="og:site_name" content="3D Khám phá">\n'
            f'<meta property="og:title" content="{e(title)}">\n'
            f'<meta property="og:description" content="{e(desc)}">\n'
            f'<meta property="og:image" content="{img}">\n'
            f'<meta property="og:url" content="{url}">\n'
            f'<meta name="twitter:card" content="summary_large_image">\n'
            f'<script>window.SIM_FILE = {json.dumps(f)};</script>')
    page = tpl.replace('<title>3D Khám phá</title>', head, 1)
    assert page != tpl
    page = page.replace('<iframe id="v" title="Mô phỏng 3D"', f'<iframe id="v" title="{e(it["title"])} – mô phỏng 3D"', 1)
    page = page.replace('<!--SEO-->', f'<h1 class="sr">{e(it["title"])} – mô phỏng 3D tương tác</h1><p class="sr">{e(desc)} Nhóm: {e(gname)}.</p>', 1)
    os.makedirs(os.path.join(ROOT, s), exist_ok=True)
    open(os.path.join(ROOT, s, "index.html"), "w", encoding="utf-8").write(page)
    open(os.path.join(ROOT, s, ".sim-page"), "w").write(f)
    urls.append(url)
sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + \
     "".join(f"  <url><loc>{u}</loc></url>\n" for u in urls) + "</urlset>\n"
open(os.path.join(ROOT, "sitemap.xml"), "w").write(sm)
open(os.path.join(ROOT, "robots.txt"), "w").write(f"User-agent: *\nAllow: /\nSitemap: {SITE}/sitemap.xml\n")
print(len(urls) - 1, "trang")
