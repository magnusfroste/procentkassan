# Procentkassan

Välj förändringsfaktorn och räkna ut priset i kassan. Procent åk 7–9.

![Procentkassan](public/kort.png)

**Spela:** https://procentkassan.skolappar.org · **På Skolappar:** [skolappar.org/app/procentkassan](https://www.skolappar.org/app/procentkassan) · öppen källkod (MIT)

## Om appen

Procentkassan tränar procent och förändringsfaktor i matematik åk 7–9. Varje vara i kassan visar ett pris och en ändring – rea eller höjning – och eleven gör två val: först förändringsfaktorn (0,75 när priset sänks 25 procent, 1,25 när det höjs), sedan priset som stämmer. Nivå 3 vänder på uppgiften: priset efter ändringen är känt och eleven räknar baklänges till priset före genom att dela med faktorn.

Fel svar kostar ingen stjärna. Appen visar var felet sitter – att 0,25 bara är rabatten medan 0,75 är det du betalar, eller att en höjning ger en faktor större än 1 – och efter två försök lyser rätt bricka. Stjärnan får eleven när både faktor och pris blir rätt på första försöket. Varje uppgift avslutas med hela räkningen utskriven, till exempel 2 400 kr × 0,9 = 2 160 kr.

Allt ryms på en skärm utan scroll, alla tryckytor är minst 44 px, och varje mening som sägs finns också som färdig röstfil – appen fungerar med ljudet avstängt. Ingen inloggning, ingen reklam, inga länkar ut och inga uppgifter om barn sparas.

## Läroplanen

Procentkassan följer Lgr22 och tränar det här centrala innehållet:

- **Matematik, åk 7–9 – Samband och förändring:** Procent och förändringsfaktor för att uttrycka förändring samt beräkningar med procent i vardagliga situationer och inom olika ämnesområden. (MA.7-9.5.3)

## Om Skolappar

Procentkassan är en av apparna på [Skolappar](https://www.skolappar.org) – enkla pedagogiska appar som föräldrar bygger för att göra lärande tillgängligt för alla barn. Apparna följer svensk läroplan (Lgr22), är gratis att använda och är öppen källkod. Procentkassan körs på [Shipholm](https://shipholm.com), som driftar appar på servrar i EU.

## Kör lokalt

Vanlig HTML, CSS och JavaScript utan byggsteg. Servera mappen med valfri webbserver:

```bash
cd public && python3 -m http.server 8080
```

Det finns också en `Dockerfile` för att köra appen i en container.

## Bygg en egen app

Koppla din AI-agent (Claude, ChatGPT, Cursor med flera) till `https://www.skolappar.org/mcp`. Agenten får byggguiden, färdiga startmallar, maskoten Kotten och kontrollerna, och den skickar in den färdiga appen för granskning.

Appen kan publiceras var som helst med en publik https-adress. [Shipholm](https://shipholm.com) är gjort för det: agenten publicerar i ett steg, varje push till `main` blir en ny version och appen körs i Europa.

## Licens

Koden är öppen källkod under MIT-licensen – se [LICENSE](LICENSE).
