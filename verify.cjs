#!/usr/bin/env node
/* verify.cjs — räknar om varje uppgift i Procentkassan oberoende av generate.py.
   Kontrollerar: faktor = 1 ± p/100, priset, att rätt svar ligger i brickorna,
   att felbrickorna aldrig råkar vara rätt, rösttäckning och entydighet. */
'use strict';
const fs = require('fs');
const path = require('path');

const rot = __dirname;
const kod = fs.readFileSync(path.join(rot, 'public/data.js'), 'utf8');
const sandl = {};
new Function('window', kod)(sandl);
const BANK = sandl.__BANK;

let fel = 0, uppgifter = 0, kontroller = 0;
const meningar = new Set();
function kolla(villkor, text) { kontroller++; if (!villkor) { fel++; console.log('FEL:', text); } }

function num(s) { return Number(String(s).replace(/\s/g, '').replace('kr', '').replace(',', '.')); }
function pct(s) { return Number(String(s).replace(',', '.')); }

const FORVANTADE_ANTAL = { niva1: 6, niva2: 6, niva3: 6 };

Object.keys(FORVANTADE_ANTAL).forEach((niva) => {
  const lista = BANK[niva] || [];
  kolla(lista.length === FORVANTADE_ANTAL[niva], `${niva}: ${lista.length} uppgifter, ville ${FORVANTADE_ANTAL[niva]}`);
  lista.forEach((t, i) => {
    uppgifter++;
    const p = t.procent / 100;
    const bak = t.typ.indexOf('baklanges') === 0;
    const hoj = t.typ === 'hojning' || t.typ === 'baklanges_hojning';
    const f = hoj ? 1 + p : 1 - p;
    kolla(Math.abs(pct(t.faktor) - f) < 1e-9, `${niva}#${i} faktor ${t.faktor} ≠ ${f}`);

    if (bak) {
      kolla(Math.abs(t.efter * (1 / f) - t.innan) < 1e-6, `${niva}#${i} efter/faktor ≠ innan`);
      kolla(Math.round(t.efter / f) === t.svar, `${niva}#${i} svar ${t.svar} ≠ ${Math.round(t.efter / f)}`);
      kolla(num(t.svarPengar) === t.svar, `${niva}#${i} svarPengar`);
      kolla(t.priser.includes(t.svarPengar), `${niva}#${i} rätt pris saknas bland brickorna`);
    } else {
      kolla(Math.round(t.innan * f) === t.efter, `${niva}#${i} innan×faktor ≠ efter`);
      kolla(t.efter === t.svar, `${niva}#${i} svar ≠ efter`);
      kolla(num(t.svarPengar) === t.svar, `${niva}#${i} svarPengar`);
      kolla(t.priser.includes(t.svarPengar), `${niva}#${i} rätt pris saknas bland brickorna`);
    }

    // hela kronor, rimliga priser
    kolla(Number.isInteger(t.innan) && t.innan > 0, `${niva}#${i} innan inte heltal`);
    kolla(Number.isInteger(t.efter) && t.efter > 0, `${niva}#${i} efter inte heltal`);
    kolla(t.innan !== t.efter, `${niva}#${i} priset ändras inte`);

    // brickor: tre unika, exakt en rätt faktor
    kolla(new Set(t.faktorer).size === 3, `${niva}#${i} faktorer inte unika`);
    kolla(t.faktorer.filter((x) => Math.abs(pct(x) - f) < 1e-9).length === 1,
      `${niva}#${i} antal rätta faktorer ≠ 1`);
    t.faktorer.forEach((x) => kolla(pct(x) > 0, `${niva}#${i} faktor ≤ 0`));
    // fel-faktorerna får inte ge samma pris som rätt faktor
    t.faktorer.forEach((x) => {
      if (Math.abs(pct(x) - f) < 1e-9) return;
      const bas = bak ? t.efter : t.innan;
      const ut = bak ? t.efter / pct(x) : bas * pct(x);
      kolla(Math.abs(ut - t.svar) > 0.5, `${niva}#${i} fel-faktor ${x} ger samma svar`);
    });

    kolla(new Set(t.priser).size === 3, `${niva}#${i} priser inte unika`);
    kolla(t.priser.filter((x) => x === t.svarPengar).length === 1,
      `${niva}#${i} antal rätta priser ≠ 1`);
    t.priser.forEach((x) => kolla(num(x) > 0 && Number.isInteger(num(x)), `${niva}#${i} pris ${x}`));

    // förklaringen ska nämna rätt faktor och rätt pris
    kolla(t.forklaring.includes(t.faktor), `${niva}#${i} förklaring saknar faktorn`);
    kolla(t.forklaring.includes(t.svarPengar), `${niva}#${i} förklaring saknar priset`);
    kolla(t.visa.includes(t.svarPengar) || bak, `${niva}#${i} visa saknar priset`);

    kolla(t.sager.length > 20, `${niva}#${i} mening för kort`);
    meningar.add(t.sager + ' ' + t.fraga);
  });
});

// nivåerna ska vara olika svåra: nivå 1 jämna tiotal, nivå 2 udda procent
BANK.niva1.forEach((t, i) => kolla(t.procent % 10 === 0 || t.procent === 25, `niva1#${i} inte jämn procent`));
kolla(BANK.niva2.some((t) => t.procent % 10 !== 0), 'niva2 saknar udda procenttal');
BANK.niva3.forEach((t, i) => kolla(t.typ.indexOf('baklanges') === 0, `niva3#${i} inte baklänges`));

// rösttäckning: varje mening appen säger ska ha en mp3-fil
const linesSrc = fs.readFileSync(path.join(rot, 'public/ljud/lines.js'), 'utf8');
const ROST = JSON.parse(linesSrc.replace(/^window\.__ROST\s*=\s*/, '').replace(/;\s*$/, ''));
const ALLTID = [
  'Nivå 1. Välj förändringsfaktorn och sedan priset.',
  'Nivå 2. Nu är procenten udda. Rabatt ger en faktor mindre än ett, höjning ger en faktor större än ett.',
  'Nivå 3. Nu vet du priset efter ändringen. Räkna baklänges till priset innan.',
  'Vad blir priset?', 'Vad kostade den innan?', 'Rätt!', 'Titta på den bricka som lyser.',
  'Rätt faktor! Räkna om priset en gång till.',
  'Nästan. Faktorn ska visa hur stor del av priset som är kvar.',
  'Nästan. Vid en höjning blir faktorn större än 1.',
  'Alla tre nivåerna är klara!',
];
let rostSaknas = 0;
function rostKolla(text) {
  if (!ROST[text]) { rostSaknas++; console.log('RÖST SAKNAS:', text.slice(0, 70)); }
  const fil = ROST[text] && path.join(rot, 'public/ljud', ROST[text] + '.mp3');
  if (!fil || !fs.existsSync(fil) || fs.statSync(fil).size < 400) {
    rostSaknas++; console.log('MP3 SAKNAS:', text.slice(0, 70));
  }
}
ALLTID.forEach(rostKolla);
meningar.forEach(rostKolla);
for (let n = 1; n <= 3; n++) {
  for (let k = 0; k <= 6; k++) {
    rostKolla(`Nivå ${n} klar. Du fick ${k === 1 ? '1 stjärna.' : k + ' stjärnor.'}`);
  }
}

console.log(`uppgifter: ${uppgifter}  kontroller: ${kontroller}  röst-rader: ${Object.keys(ROST).length}  röstfel: ${rostSaknas}`);
console.log(fel === 0 && rostSaknas === 0 ? 'OK — 0 fel' : `FEL: ${fel + rostSaknas}`);
process.exit(fel === 0 && rostSaknas === 0 ? 0 : 1);