#!/usr/bin/env python3
"""Ikoner och manifest för Procentkassan – ritade i kod, inga tredjepartsbilder."""
from PIL import Image, ImageDraw
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(HERE, "public")


def tagg(size, bakgrund="#FBF7EF"):
    im = Image.new("RGBA", (size, size), bakgrund)
    d = ImageDraw.Draw(im)
    s = size
    p = [(0.14 * s, 0.22 * s), (0.52 * s, 0.22 * s), (0.86 * s, 0.5 * s),
         (0.5 * s, 0.86 * s), (0.14 * s, 0.5 * s)]
    d.polygon(p, fill="#DDEDEF", outline="#0F5F6B")
    d.line(p + [p[0]], fill="#0F5F6B", width=max(2, int(s * 0.055)), joint="curve")
    r = s * 0.06
    d.ellipse([0.28 * s - r, 0.34 * s - r, 0.28 * s + r, 0.34 * s + r],
              fill="#FBF7EF", outline="#0F5F6B", width=max(2, int(s * 0.045)))
    d.line([(0.44 * s, 0.62 * s), (0.62 * s, 0.44 * s)], fill="#0F5F6B",
           width=max(3, int(s * 0.075)))
    rr = s * 0.045
    d.ellipse([0.41 * s - rr, 0.65 * s - rr, 0.41 * s + rr, 0.65 * s + rr], fill="#0F5F6B")
    d.ellipse([0.65 * s - rr, 0.41 * s - rr, 0.65 * s + rr, 0.41 * s + rr], fill="#0F5F6B")
    return im


for namn, storlek in [("favicon-48.png", 48), ("icon-192.png", 192),
                      ("icon-512.png", 512), ("apple-touch-icon.png", 180)]:
    tagg(storlek).save(os.path.join(PUB, namn))

for storlek in (192, 512):
    im = tagg(storlek)
    kant = Image.new("RGBA", (int(storlek * 1.25), int(storlek * 1.25)), "#FBF7EF")
    kant.paste(im, (int(storlek * 0.125), int(storlek * 0.125)))
    kant.save(os.path.join(PUB, "icon-maskable-%d.png" % storlek))

open(os.path.join(PUB, "favicon.svg"), "w", encoding="utf-8").write(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">\n'
    '<rect width="100" height="100" rx="18" fill="#FBF7EF"/>\n'
    '<path d="M14 22 H52 L86 50 L50 86 L14 50 Z" fill="#DDEDEF" stroke="#0F5F6B" stroke-width="6" stroke-linejoin="round"/>\n'
    '<circle cx="28" cy="34" r="6" fill="#FBF7EF" stroke="#0F5F6B" stroke-width="5"/>\n'
    '<path d="M44 62 L62 44" stroke="#0F5F6B" stroke-width="8" stroke-linecap="round"/>\n'
    '<circle cx="41" cy="65" r="4.5" fill="#0F5F6B"/><circle cx="65" cy="41" r="4.5" fill="#0F5F6B"/>\n'
    '</svg>')

manifest = {
    "name": "Procentkassan – procent och förändringsfaktor",
    "short_name": "Procentkassan",
    "start_url": "./",
    "display": "standalone",
    "background_color": "#FBF7EF",
    "theme_color": "#FBF7EF",
    "lang": "sv",
    "icons": [
        {"src": "icon-192.png", "sizes": "192x192", "type": "image/png"},
        {"src": "icon-512.png", "sizes": "512x512", "type": "image/png"},
        {"src": "icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"},
    ],
}
open(os.path.join(PUB, "site.webmanifest"), "w", encoding="utf-8").write(
    json.dumps(manifest, ensure_ascii=False, indent=1))
open(os.path.join(PUB, "robots.txt"), "w", encoding="utf-8").write("User-agent: *\nAllow: /\n")
print("ikoner klara")