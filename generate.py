#!/usr/bin/env python3
"""Bygger uppgifterna till Procentkassan och skriver public/data.js + stemmer.json.

Varje uppgift räknas fram här, en gång, så att appen och röstfilerna alltid
bygger på samma siffror. verify.cjs räknar om allt oberoende av den här filen.
"""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(HERE, "public")

# (vara, pris före, procent, typ)  typ: rabatt | hojning | baklanges
NIVA_1 = [
    ("Tröja", 480, 25, "rabatt"),
    ("Bok", 240, 50, "rabatt"),
    ("Hörlurar", 800, 20, "rabatt"),
    ("Biobiljett", 150, 20, "hojning"),
    ("Cykel", 2400, 10, "rabatt"),
    ("Mössa", 200, 50, "hojning"),
]
NIVA_2 = [
    ("Skor", 600, 15, "rabatt"),
    ("Datormus", 250, 12, "hojning"),
    ("Jacka", 900, 30, "rabatt"),
    ("Skateboard", 1200, 8, "hojning"),
    ("Mobil", 4000, 35, "rabatt"),
    ("Chokladkaka", 40, 25, "hojning"),
]
NIVA_3 = [
    ("Ryggsäck", 400, 20, "baklanges"),
    ("Skridskor", 600, 25, "baklanges"),
    ("Lampa", 300, 10, "baklanges"),
    ("Kudde", 180, 50, "baklanges"),
    ("Bord", 400, 25, "baklanges_hojning"),
    ("Hatt", 400, 15, "baklanges_hojning"),
]


def tal(x):
    """4000 -> '4 000', 0.8 -> '0,8'"""
    if isinstance(x, float):
        if abs(x - round(x)) < 1e-9:
            x = int(round(x))
            return f"{x:,}".replace(",", " ")
        s = ("%.2f" % x).rstrip("0").rstrip(".")
        return s.replace(".", ",")
    return f"{x:,}".replace(",", " ")


def pengar(x):
    return tal(round(x, 2)) + " kr"


def faktor_str(f):
    return ("%.4f" % f).rstrip("0").rstrip(".").replace(".", ",")


def bygg(vara, pris, procent, typ, niva, nr):
    p = procent / 100.0
    if typ == "rabatt":
        f = 1 - p
        slut = pris * f
        innan, efter = pris, slut
        fraga = "Vad blir priset?"
        sager = f"{vara}, {tal(pris)} kronor. Rea med {procent} procents rabatt."
    elif typ == "hojning":
        f = 1 + p
        slut = pris * f
        innan, efter = pris, slut
        fraga = "Vad blir priset?"
        sager = f"{vara}, {tal(pris)} kronor. Priset höjs med {procent} procent."
    elif typ == "baklanges":
        f = 1 - p
        slut = pris * f
        innan, efter = pris, slut
        fraga = "Vad kostade den innan?"
        sager = (f"Efter {procent} procents rabatt kostar den {tal(slut)} kronor. "
                 "Vad kostade den innan?")
    else:  # baklanges_hojning
        f = 1 + p
        slut = pris * f
        innan, efter = pris, slut
        fraga = "Vad kostade den innan?"
        sager = (f"Efter en höjning med {procent} procent kostar den {tal(slut)} kronor. "
                 "Vad kostade den innan?")

    assert abs(slut - round(slut)) < 1e-9, (vara, slut)
    slut = int(round(slut))
    innan = int(round(innan))

    # --- faktor-brickor: rätt plus två trovärdiga fel
    kandidater = [1 - p, 1 + p, p, 1 - p / 10, 1 + p / 10, 1 + 10 * p]
    fel = []
    for k in kandidater:
        if abs(k - f) > 1e-9 and k > 0 and all(abs(k - x) > 1e-9 for x in fel):
            fel.append(k)
        if len(fel) == 2:
            break
    faktorer = [faktor_str(f)] + [faktor_str(x) for x in fel]

    # --- pris-brickor
    belopp = abs(innan - efter)
    pris_kand = [innan, efter]
    for k in (innan + belopp, innan - belopp, efter + belopp, efter - belopp,
              innan * (1 + p), innan / (1 + p) if p < 1 else innan):
        v = int(round(k))
        if v > 0 and all(abs(v - x) > 0.5 for x in pris_kand):
            pris_kand.append(v)
    # första är alltid det rätta svaret; två fel efter
    ratt_pris = innan if typ.startswith("baklanges") else efter
    priser = [ratt_pris] + [x for x in pris_kand if x != ratt_pris][:2]
    assert len(priser) == 3

    pdec = faktor_str(p)
    if typ == "rabatt":
        forklaring = (f"{procent} procents rabatt: 1 − {pdec} = {faktor_str(f)}. "
                      f"Du betalar {faktor_str(f)} av priset: {pengar(innan)} × {faktor_str(f)} = {pengar(efter)}.")
    elif typ == "hojning":
        forklaring = (f"{procent} procents höjning: 1 + {pdec} = {faktor_str(f)}. "
                      f"{pengar(innan)} × {faktor_str(f)} = {pengar(efter)}.")
    elif typ == "baklanges":
        forklaring = (f"Efter {procent} procents rabatt är {faktor_str(f)} av priset kvar. "
                      f"Dela {pengar(efter)} med {faktor_str(f)}: priset innan var {pengar(innan)}.")
    else:
        forklaring = (f"Efter {procent} procents höjning är priset {faktor_str(f)} gånger det gamla. "
                      f"Dela {pengar(efter)} med {faktor_str(f)}: priset innan var {pengar(innan)}.")

    return {
        "niva": niva, "nr": nr, "vara": vara, "procent": procent, "typ": typ,
        "innan": innan, "efter": int(round(efter)), "svar": int(round(ratt_pris)),
        "faktor": faktor_str(f),
        "faktorer": faktorer,
        "priser": [pengar(x) for x in priser],
        "svarPengar": pengar(ratt_pris),
        "fraga": fraga,
        "forklaring": forklaring,
        "sager": sager,
        "visa": (f"{pengar(innan)} × {faktor_str(f)} = {pengar(efter)}"
                 if not typ.startswith("baklanges")
                 else f"{pengar(innan)} × {faktor_str(f)} = {pengar(efter)}"),
    }


bank = {"niva1": [], "niva2": [], "niva3": []}
for i, t in enumerate(NIVA_1, 1):
    bank["niva1"].append(bygg(*t, 1, i))
for i, t in enumerate(NIVA_2, 1):
    bank["niva2"].append(bygg(*t, 2, i))
for i, t in enumerate(NIVA_3, 1):
    bank["niva3"].append(bygg(*t, 3, i))

with open(os.path.join(PUB, "data.js"), "w", encoding="utf-8") as f:
    f.write("/* Procentkassan – uppgifterna. Genererad av generate.py, räknas om av verify.cjs. */\n")
    f.write("window.__BANK = " + json.dumps(bank, ensure_ascii=False, indent=1) + ";\n")

# ---------- röstrader ----------
INTRO = {
    1: "Nivå 1. Välj förändringsfaktorn och sedan priset.",
    2: ("Nivå 2. Nu är procenten udda. Rabatt ger en faktor mindre än ett, "
        "höjning ger en faktor större än ett."),
    3: ("Nivå 3. Nu vet du priset efter ändringen. Räkna baklänges till priset innan."),
}
rader = [INTRO[1], INTRO[2], INTRO[3],
         "Vad blir priset?", "Vad kostade den innan?",
         "Rätt!", "Titta på den bricka som lyser.",
         "Nästan. Faktorn ska visa hur stor del av priset som är kvar.",
         "Nästan. Faktorn ska vara större än ett när priset höjs.",
         "Rätt faktor! Räkna om priset en gång till.",
         "Nästan. Vid en höjning blir faktorn större än 1.",
         "Alla tre nivåerna är klara!"]
for niv, lista in bank.items():
    for t in lista:
        rader.append(t["sager"] + " " + t["fraga"])
for n in (1, 2, 3):
    for k in range(0, 7):
        rader.append(f"Nivå {n} klar. Du fick 1 stjärna." if k == 1
                     else f"Nivå {n} klar. Du fick {k} stjärnor.")

uniq = list(dict.fromkeys(rader))
with open(os.path.join(HERE, "stemmer.json"), "w", encoding="utf-8") as f:
    json.dump(uniq, f, ensure_ascii=False, indent=1)
print("uppgifter:", sum(len(v) for v in bank.values()), " röst-rader:", len(uniq))