# Inskick – Procentkassan

| Fält | Värde |
|---|---|
| Titel | Procentkassan – rabatt, höjning och förändringsfaktor |
| Kort beskrivning | Välj förändringsfaktorn och räkna ut priset i kassan. Procent åk 7–9. |
| URL | https://procentkassan.shipholm.dev (branded: https://procentkassan.skolappar.com efter godkännande) |
| Ämne | Matte |
| Årskurs | 7–9 |
| Typ | Öva |
| Enhet | Alla enheter |
| Lgr22 | MA.7-9.5.3 |
| Kortbild | `public/kort.png` (1200×900, spelmoment: Cykel 2 400 kr, −10 %, faktor 0,9 vald, prisbrickorna synliga) |
| Källa | Skolverket, Lgr22 – centralt innehåll Matematik åk 7–9 |

## long_description

Procentkassan tränar procent och förändringsfaktor i matematik åk 7–9. Varje vara i kassan visar
ett pris och en ändring – rea eller höjning – och eleven gör två val: först förändringsfaktorn
(0,75 när priset sänks 25 procent, 1,25 när det höjs), sedan priset som stämmer.

Nivå 1 tar jämna procenttal, nivå 2 udda rabatter och höjningar, och nivå 3 vänder på uppgiften:
priset efter ändringen är känt och eleven räknar baklänges till priset före genom att dela med
faktorn.

Fel svar kostar ingen stjärna. Appen visar var felet sitter – att 0,25 bara är rabatten medan 0,75
är det du betalar, eller att en höjning ger en faktor större än 1 – och efter två försök lyser rätt
bricka. Stjärnan får eleven när både faktor och pris blir rätt på första försöket. Varje uppgift
avslutas med hela räkningen utskriven, till exempel 2 400 kr × 0,9 = 2 160 kr.

Allt ryms på en skärm utan scroll, alla tryckytor är minst 44 px, och varje mening som sägs finns
också som färdig röstfil. Ingen inloggning, ingen reklam, inga länkar ut och inga uppgifter om barn
sparas.

## Testbevis

- `node verify.cjs`: 18 uppgifter, 448 kontroller – faktor = 1 ± p/100, pris, hela kronor,
  baklängesdivision, exakt en rätt faktor och ett rätt pris bland brickorna, att varje felbricka
  ger ett annat svar, förklaringens faktor och pris, samt 51 röstfiler. **0 fel.**
- Hela spelet spelat nivå 1 → 2 → 3 till ”Alla tre nivåerna är klara – 18 stjärnor” (18/18).
  En uppgift klickad med koordinattryck på driftsatt URL (touch-dispatch i den här miljön
  time:ar ut, se nedan): faktor → prisbrickor → stjärna och räkningen utskriven.
- Felvägen prövad: fel faktor gav förklaring, ingen stjärna, brickorna öppnades för nytt försök;
  rätt svar efter ett fel gav 0 nya stjärnor (stjärnan kräver första försöket).
- 0 px scroll i 1024×768, 768×1024, 390×844 och 1440×900 efter att startskärmen stängts.
  Tryckytor: slots 52–66 px, faktor-/prisbrickor 61–82 px, ljudknapp 44 px.
- 3 faktiska mp3-uppspelningar på driftsatt URL (`performance.getEntriesByType('resource')`).
- `check_app`: 15/15, 0 varningar.

## Kvar / noterat

- `Input.dispatchTouchEvent` svarar inte i den här körningens webbläsardaemon (timeout även vid
  omförsök). Spelet är därför verifierat med koordinattryck (pointer-händelser) och med
  tillståndshakarna `__pkStarta/__pkFaktor/__pkPris`; touchytorna är rena `click`-lyssnare på
  knappar, vilket iOS/Android skickar som pointer/click.
- Katalograden ligger som `pending`; godkännande och den brandade adressen görs av
  granskningsjobbet.