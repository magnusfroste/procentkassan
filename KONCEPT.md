# Procentkassan — koncept och testplan

**Mål (en sak):** eleven ska kunna uttrycka en prisförändring som förändringsfaktor och räkna ut
priset före eller efter ändringen.

**Målgrupp:** matematik åk 7–9 (13–15 år). Spelas på iPad i landskap, fungerar på telefon och dator.

**Kärnmekanik (touch först, två tryck per uppgift):**
1. Varan ligger i kassan: namn, pris och en ändring (`−25 %`, `+12 %`).
2. Eleven trycker på förändringsfaktorn bland tre brickor (0,75 / 1,25 / 0,25).
3. Prisbrickorna dyker upp och eleven trycker på priset som stämmer. När båda är valda rättas
   svaret automatiskt – ingen tredje knapp, ingen dragning, ingen tangentbordsinmatning.

**Nivåer (en sak som tillkommer per nivå):**
- Nivå 1: jämna procenttal (10, 20, 25, 50), priset före är känt.
- Nivå 2: udda procenttal (8, 12, 15, 30, 35) – faktorn blir 1,08 eller 0,85 och måste räknas,
  inte gissas.
- Nivå 3: baklänges. Priset efter ändringen är känt (t.ex. 320 kr efter 20 % rabatt) och eleven
  delar med faktorn för att få priset före.

**5-minuterssession:** sex varor per nivå, ca 40 sekunder per vara, en runda på tre nivåer tar
ungefär fem minuter. Ingen klocka, inga liv.

**Belöning barnet kan berätta om:** stjärnor per nivå (max 6) och en slutrad med hela räkningen,
t.ex. ”2 400 kr × 0,9 = 2 160 kr”. Eleven kan visa hemma att 25 procents rabatt betyder
multiplikation med 0,75.

**Vad barnet lär:** förändringsfaktor som metod (1 ± p/100), att rabatt och höjning går åt olika
håll, att baklängesräkning är division med faktorn, samt rimlighetsbedömning – felbrickorna är
priset oförändrat och priset åt fel håll.

**Lgr22 (1 punkt):** MA.7-9.5.3 – ”Procent och förändringsfaktor för att uttrycka förändring samt
beräkningar med procent i vardagliga situationer och inom olika ämnesområden.”

**Varför det funkar på iPad:** allt ryms på en skärm, brickorna är 60–82 px höga, inget måste
skrivas, inget måste läsas för att kunna svara (frågan läses också upp), och fel svar kostar
ingenting.

## Testplan (mätbara krav)

| Krav | Mätning | Gräns |
|---|---|---|
| Spelbart med fingrar | varje uppgift löst med två tryck på brickorna | 18/18 |
| Allt ryms | `scrollHeight-innerHeight` och `scrollWidth-innerWidth` efter Spela | 0 px i 1024×768, 768×1024, 390×844, 1440×900 |
| Tryckytor | `getBoundingClientRect().height` på brickor och slots | ≥ 44 px |
| Rätt fakta | `node verify.cjs` räknar om faktor, pris, felbrickor och baklängesdivision | 0 fel |
| Röst | varje mening appen säger har en mp3-fil, och mp3 faktiskt hämtas | 0 saknade, ≥ 1 request |
| Återkoppling | fel faktor → förklaring, ingen stjärna, ny chans; två fel → rätt bricka pulserar | ja |
| Inloggning/reklam/länkar | `check_app` | 0 fel, 0 varningar |
| Kortbild | 1200×900 spelmoment, ingen pålagd text | ja |

## Validering innan bygge

`delegate_task` finns inte i den här körningens verktygslåda, så granskningen gjordes som en
skriftlig självkritik mot de tre frågorna:

- **Skulle ett barn frivilligt spela fem minuter?** Ja: korta uppgifter, tydligt mål (fylla
  kassan), stjärnor och en räkning att visa upp. Risken är att nivå 1 är för lätt för åk 9 – därför
  ligger udda procent redan i nivå 2 och baklänges i nivå 3.
- **Träffar det ett verkligt kunskapskrav?** Ja, MA.7-9.5.3 är en av de mest förhörda punkterna i
  åk 9 och katalogen hade ingen app för den (Potensverkstaden tog 1.3, Räkneverkstan 2.3, Grafen
  5.4–5.5).
- **Teknisk risk:** låg. Ren DOM, inga bibliotek, ingen dragning; den enda risken är layout på
  korta skärmar, som mäts i fyra storlekar.