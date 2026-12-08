"""Smaller copies of blog and case-study images, plus srcset on the <img> tags that use them.
Safe to run again after adding posts or rebuilding pages.   usage: python tools/images/optimize.py   (needs Pillow)"""
import os, pathlib, re, subprocess
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parents[2]
WIDTHS = (800, 1280)
os.chdir(ROOT)


def srcset_for(path, url):
    """Create the smaller copies of one image and return its srcset, or None if it is already small."""
    with Image.open(path) as im:
        full_w, full_h = im.size
        sizes = []
        for w in (w for w in WIDTHS if w < full_w * 0.95):
            out = path.with_name(f"{path.stem}-{w}.webp")
            if not out.exists() or out.stat().st_mtime < path.stat().st_mtime:
                im.resize((w, round(full_h * w / full_w)), Image.LANCZOS).save(out, "WEBP", quality=92, method=6)
            # Flat diagrams can grow when resized; a copy has to earn its place.
            if out.stat().st_size < path.stat().st_size * 0.9:
                sizes.append(w)
            else:
                out.unlink()
    if not sizes:
        return None
    stem = url[: -len(".webp")]
    return ", ".join([f"{stem}-{w}.webp {w}w" for w in sizes] + [f"{url} {full_w}w"])


def rewrite(match, page, seen):
    tag = match.group(0)
    src = re.search(r'\ssrc="([^"]+\.webp)"', tag)
    if not src or not re.search(r"images/(blog|case-study)/", src.group(1)):
        return tag
    # On a post or case study the first such image is the full-width one at the top.
    hero = page.parent.name in ("blog", "case-studies") and not seen
    seen.append(tag)
    if "srcset=" in tag:
        return tag
    url = src.group(1)
    path = (ROOT / url.lstrip("/")) if url.startswith("/") else (page.parent / url)
    srcset = srcset_for(path.resolve(), url) if path.is_file() else None
    if not srcset:
        return tag
    # Deliberately generous, so a browser never picks a copy smaller than the box.
    # (sizes="auto" collapsed these boxes to 300px, so it is not used.)
    sizes = ("(max-width: 991px) 100vw, 50vw" if 'loading="lazy"' in tag and not hero
             else "(max-width: 1100px) 100vw, 1040px")
    return tag.replace(src.group(0), f'{src.group(0)} srcset="{srcset}" sizes="{sizes}"')


pages = subprocess.check_output(["git", "ls-files", "*.html"], text=True).split("\n")
changed = 0
for name in filter(None, pages):
    page = ROOT / name
    old = page.read_bytes().decode("utf-8")
    seen = []
    new = re.sub(r"<img\b[^>]*>", lambda m: rewrite(m, page, seen), old)
    if new != old:
        page.write_bytes(new.encode("utf-8"))
        changed += 1
print(f"updated {changed} pages")
