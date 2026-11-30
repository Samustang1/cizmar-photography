# -*- coding: utf-8 -*-
"""
Spracuje fotky z priečinka fotky/ a pripraví ich pre web.

  fotky/exterier/   fotky/interier/   fotky/motorsport/   fotky/detaily/
  fotky/uvod.jpg    (voliteľné, veľká fotka na úvodnej stránke)

Názov súboru = popis pod fotkou. Časť za " - " je miesto:
  "BMW M3 E46 - Štrbské Pleso.jpg"  ->  BMW M3 E46, Štrbské Pleso

Skript:
  - zmenší fotky (veľká 2200 px, náhľad 1000 px), uloží JPG do docs/assets/img/fotky/
  - odstráni EXIF (aj GPS polohu)
  - zapíše zoznam do docs/assets/js/photos.js (najnovšie fotky sú prvé)
Spúšťa ho GitHub Actions automaticky po nahraní fotky. Netreba nič robiť ručne.
"""
import json, os, re, subprocess, unicodedata
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "fotky"
OUT_IMG = ROOT / "docs" / "assets" / "img" / "fotky"
OUT_JS = ROOT / "docs" / "assets" / "js" / "photos.js"
CATS = {"exterier": "exterier", "interier": "interier", "motorsport": "motorsport", "detaily": "detail"}
EXT = {".jpg", ".jpeg", ".png", ".webp", ".heic", ".tif", ".tiff"}
BIG, THUMB = 2200, 1000

try:
    from pillow_heif import register_heif_opener  # fotky z iPhonu
    register_heif_opener()
except Exception:
    pass


def slug(s):
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-") or "fotka"


def added_time(path):
    """Kedy bola fotka pridaná do gitu (najnovšie prvé). Bez gitu čas súboru."""
    try:
        out = subprocess.run(["git", "log", "--diff-filter=A", "--format=%ct", "-1", "--", str(path)],
                             cwd=ROOT, capture_output=True, text=True).stdout.strip()
        if out:
            return int(out)
    except Exception:
        pass
    return int(path.stat().st_mtime)


def save(img, dest, size):
    im = img.copy()
    im.thumbnail((size, size), Image.LANCZOS)
    dest.parent.mkdir(parents=True, exist_ok=True)
    im.save(dest, "JPEG", quality=82, optimize=True, progressive=True)  # bez EXIF


def process(src, rel_dir, name):
    img = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
    w, h = img.size
    big = OUT_IMG / rel_dir / f"{name}.jpg"
    th = OUT_IMG / rel_dir / f"{name}-nahlad.jpg"
    if not big.exists() or big.stat().st_mtime < src.stat().st_mtime:
        save(img, big, BIG)
        save(img, th, THUMB)
    return w, h, big, th


def web(p):
    return p.relative_to(ROOT / "docs").as_posix()


def main():
    photos, used = [], set()
    for folder, typ in CATS.items():
        d = SRC / folder
        if not d.is_dir():
            continue
        for f in sorted(d.iterdir()):
            if f.suffix.lower() not in EXT or f.name.startswith("."):
                continue
            stem = f.stem.strip()
            title, _, place = stem.partition(" - ")
            title, place = title.strip(), place.strip()
            name = slug(stem)
            while (folder, name) in used:
                name += "-2"
            used.add((folder, name))
            w, h, big, th = process(f, folder, name)
            label = {"exterier": "Exteriér", "interier": "Interiér", "motorsport": "Motorsport", "detail": "Detail"}[typ]
            photos.append({
                "src": web(big), "thumb": web(th),
                "alt": f"{title}{', ' + place if place else ''} ({label.lower()})",
                "title": title, "place": place, "type": typ,
                "portrait": h > w, "added": added_time(f),
            })

    hero = None
    for ext in EXT:
        u = SRC / f"uvod{ext}"
        if u.exists():
            _, _, big, _ = process(u, "", "uvod")
            hero = web(big)
            break

    photos.sort(key=lambda p: -p["added"])
    # rozloženie mriežky: na šírku striedame široké a úzke, na výšku vždy úzke
    pattern = ["wide", "third", "third", "third", "wide", "third"]
    i = 0
    for n, p in enumerate(photos):
        if p.pop("portrait"):
            p["shape"] = "tall"
        else:
            p["shape"] = pattern[i % len(pattern)]
            i += 1
        p["featured"] = n < 5  # 5 najnovších aj na úvode
        p.pop("added")

    if not photos:
        print("V priečinku fotky/ nie sú žiadne fotky, photos.js nemením.")
        return

    keep = OUT_JS.read_text(encoding="utf-8")
    ig = re.search(r'window\.INSTAGRAM\s*=\s*"([^"]*)"', keep)
    ig = ig.group(1) if ig else ""
    js = f'''/*
  TENTO SÚBOR SA VYTVÁRA AUTOMATICKY z priečinka fotky/ (tools/spracuj_fotky.py).
  Fotky nepridávaj sem, ale nahraj ich do fotky/exterier, fotky/interier,
  fotky/motorsport alebo fotky/detaily. Instagram môžeš meniť tu, zachová sa.
*/
window.INSTAGRAM = "{ig}";
window.HERO = {json.dumps(hero)};
window.PHOTOS = {json.dumps(photos, ensure_ascii=False, indent=1)};
'''
    OUT_JS.write_text(js, encoding="utf-8")
    print(f"Hotovo: {len(photos)} fotiek" + (", úvodná fotka nastavená" if hero else ""))


if __name__ == "__main__":
    main()
