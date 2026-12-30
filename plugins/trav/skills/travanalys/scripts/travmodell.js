// Travmodellen: villkorlig logit skattad på 15 069 svenska lopp (nov 2024 - nov 2026).
// Ändra inte vikterna för hand. De ska skattas om på nya lopp.
//
// Två sätt att köra:
//   1. I en webbläsarflik på www.atg.se: kör hela filen, sedan
//        await travmodell.hamta('2026-12-26_5_5', 'V75_2026-12-26_5_5')
//   2. I Node med avskrivna data:
//        node travmodell.js lopp.json
(() => {
const W = {
  form: {
    vanlig: {postEff:1.2,hcp:-0.198,lEps:0.515,lWinPct:1.3,l5w:-0.019,l5t3:0.155,lastWin:0.41,lastOplac:-0.328,lastGalDq:-0.0595,l5gal:0.0631,dWin:3.25,tWin:3.9,recGap:-0.327,age:-0.067,age3_4:0.146,stallion:0.221,mare:-0.273,barfota:0.381,barfotaNy:0.196,shoeChg:-0.0819,sulkyChg:0.102,layoff60:-0.124,fresh8:0.209,classDown:0.318,classUp:-0.254,drvChange:-0.0733,nPrevLog:-0.256},
    stl:    {postEff:1.28,hcp:-0.208,lEps:0.518,lWinPct:1.32,l5w:-0.0121,l5t3:0.13,lastWin:0.433,lastOplac:-0.329,lastGalDq:-0.063,l5gal:0.0658,dWin:3.1,tWin:3.49,recGap:-0.311,age:-0.0668,age3_4:0.105,stallion:0.16,mare:-0.279,barfota:0.288,barfotaNy:0.14,shoeChg:-0.0674,sulkyChg:0.0426,layoff60:-0.0582,fresh8:0.199,classDown:0.325,classUp:-0.291,drvChange:-0.078,nPrevLog:-0.252}
  },
  odds: {
    vanlig: {mkt:1.039,postEff:0.47,hcp:-0.0588,lEps:0.069,lWinPct:0.174,l5w:-0.0491,l5t3:-0.0165,lastWin:0.0307,lastOplac:0.0033,lastGalDq:0.017,l5gal:0.0404,dWin:-0.586,tWin:1.1,recGap:-0.0533,age:-0.016,age3_4:0.032,stallion:0.0377,mare:-0.0923,barfota:0.162,barfotaNy:0.118,shoeChg:-0.0397,sulkyChg:0.0198,layoff60:0.0164,fresh8:0.179,classDown:0.0805,classUp:-0.0307,drvChange:-0.0181,nPrevLog:-0.0193},
    stl:    {mkt:1.028,postEff:0.488,hcp:-0.0734,lEps:0.0689,lWinPct:0.129,l5w:-0.0419,l5t3:-0.0207,lastWin:0.0457,lastOplac:-0.0145,lastGalDq:-0.011,l5gal:0.0345,dWin:-0.419,tWin:1.14,recGap:-0.0449,age:-0.0162,age3_4:0.021,stallion:-0.0322,mare:-0.0972,barfota:0.105,barfotaNy:0.0716,shoeChg:-0.0156,sulkyChg:-0.0109,layoff60:0.0542,fresh8:0.183,classDown:0.0868,classUp:-0.0404,drvChange:-0.00741,nPrevLog:-0.0277}
  }
};
// Spåreffekt: log(faktisk/förväntad vinstfrekvens), S=STL, O=övriga; h = voltstart med tillägg
const POST = {"O|auto|1":-0.2,"O|auto|2":-0.01,"O|auto|3":0.05,"O|auto|4":0.26,"O|auto|5":0.31,"O|auto|6":0.11,"O|auto|7":0.05,"O|auto|8":-0.02,"O|auto|9":-0.33,"O|auto|10":-0.31,"O|auto|11":-0.17,"O|auto|12":-0.33,"O|auto|13":-0.03,
  "O|volte|1":0.39,"O|volte|2":0.08,"O|volte|3":0.15,"O|volte|4":-0.02,"O|volte|5":-0.16,"O|volte|6":0.37,"O|volte|7":0.23,"O|volte|8":-0.32,"O|volte|9":-0.33,"O|volte|10":-0.41,"O|volte|11":-0.28,"O|volte|12":-0.52,
  "O|volte|h1":-0.07,"O|volte|h2":-0.02,"O|volte|h3":-0.1,"O|volte|h4":-0.3,"O|volte|h5":-0.28,"O|volte|h6":-0.1,"O|volte|h7":-0.26,"O|volte|h8":-0.66,"O|volte|h9":-0.37,"O|volte|h10":-0.2,"O|volte|h11":-0.27,
  "S|auto|1":0.16,"S|auto|2":0.05,"S|auto|3":0.13,"S|auto|4":0.28,"S|auto|5":0.31,"S|auto|6":0.03,"S|auto|7":-0.09,"S|auto|8":-0.35,"S|auto|9":-0.29,"S|auto|10":-0.27,"S|auto|11":-0.25,"S|auto|12":-0.39,
  "S|volte|1":0.55,"S|volte|2":-0.01,"S|volte|3":-0.05,"S|volte|4":-0.16,"S|volte|5":-0.15,"S|volte|6":0.64,"S|volte|7":0.12,"S|volte|8":0,"S|volte|9":0.01,
  "S|volte|h1":-0.21,"S|volte|h2":-0.18,"S|volte|h3":-0.08,"S|volte|h4":-0.31,"S|volte|h5":-0.19,"S|volte|h6":-0.03,"S|volte|h7":0};
// Autostart i sprint: segerprocent per spår 1-12 i sprint (6 610 lopp) och på medeldistans (16 415 lopp),
// hela landet sedan 2018, utan spårtrappor, monté och kallblod. Källa: ATG/Travfakta 2025-08-21.
// Används bara i formchans. Oddsen fångar redan effekten, så vinstchans lämnas orörd.
const SPRINT_MAX = 1800;
const SPAR_SPRINT = [9.8, 10.6, 10.1, 13.5, 14.0, 8.9, 7.0, 5.7, 5.8, 5.7, 5.5, 3.4];
const SPAR_MEDEL = [8.5, 9.7, 9.9, 11.9, 12.6, 9.2, 8.2, 6.7, 5.7, 6.5, 6.5, 4.6];
// Spårtabellen ovan gäller alla distanser ihop. Därför jämförs sprint med snittet av båda, viktat på antal lopp.
const sprintJust = spar => { const i = Math.min(spar, 12) - 1, s = SPAR_SPRINT[i]; return s ? Math.log(s / ((6610 * s + 16415 * SPAR_MEDEL[i]) / 23025)) : 0; };

// Banfacit: hur ofta hästen är topp tre på banan jämfört med totalt, krympt mot noll vid få starter.
// Skattat på 88 110 starter (4 445 hästar) 2018 - dec 2026: tydligt men litet utan odds (0,42 för seger,
// z 2,3 och 0,57 för topp tre, z 4,6), inget mätbart när oddsen är med. Används därför bara i formchans.
const BAN_VIKT = 0.42;
const banAvvikelse = b => {
  if (!b || !(b.totStarter >= 8)) return null;
  const snitt = (b.totTopp3 + 1.5) / (b.totStarter + 5);
  return (b.topp3 + 5 * snitt) / (b.starter + 5) - snitt;
};

// [etikett när faktorn drar upp, etikett när den drar ned]
const LABEL = {postEff:['bra spår','dåligt spår'],hcp:['grunddistans','tillägg'],lEps:['högt intjänat/start','lågt intjänat/start'],lWinPct:['hög segerprocent','låg segerprocent'],l5w:['segrar senaste 5','få segrar senaste 5'],l5t3:['ofta topp-3 senaste 5','sällan topp-3 senaste 5'],lastWin:'vann senast',lastOplac:'oplacerad senast',lastGalDq:'galopp/dq senast',l5gal:['galopper senaste 5 (dold form)','felfri senaste 5'],dWin:['kusk i form','kusk ur form'],tWin:['tränare i form','tränare ur form'],recGap:['bra rekord mot fältet','sämre rekord än fältet'],age:['ung','äldre'],nPrevLog:['få starter','många starter'],banfacit:['trivs på banan','sämre på banan'],age3_4:'unghäst 3–4 år',stallion:'hingst',mare:'sto',barfota:'barfota runt om',barfotaNy:'ny barfota',shoeChg:'skobyte',sulkyChg:'sulkybyte',layoff60:'vila >60 dgr',fresh8:'tät start <8 dgr',classDown:'ner i klass',classUp:'upp i klass',drvChange:'kuskbyte'};

const lbl = (f, up) => Array.isArray(LABEL[f]) ? LABEL[f][up ? 0 : 1] : LABEL[f];
// Ja/nej-faktorer förklaras bara när hästen har egenskapen
const BIN = new Set(['lastWin','lastOplac','lastGalDq','age3_4','stallion','mare','barfota','barfotaNy','shoeChg','sulkyChg','layoff60','fresh8','classDown','classUp','drvChange']);
const KON = new Set(['hingst', 'valack', 'sto']);
const avr = (v, n = 1) => v == null ? null : +v.toFixed(n);
const softmax = z => { const m = Math.max(...z), e = z.map(v => Math.exp(v - m)), s = e.reduce((a, b) => a + b, 0); return e.map(v => v / s); };

/** Räknar ut chanserna. Fälten i lopp och hastar beskrivs i SKILL.md. */
function berakna(lopp, hastar) {
  if (!['auto', 'volte'].includes(lopp.startmetod)) throw new Error('startmetod måste vara auto eller volte');
  if (!/^\d{4}-\d\d-\d\d$/.test(lopp.datum || '')) throw new Error('datum måste vara ÅÅÅÅ-MM-DD');
  const H = hastar.filter(h => !h.struken);
  if (H.length < 2) throw new Error('minst två startande hästar behövs');
  const varningar = [];
  const namn = lopp.namn || '';
  const stl = /\bSTL\b|Travliga/i.test(namn), sparTrappa = /spårtrappa/i.test(namn), monte = !!lopp.monte || /mont[ée]/i.test(namn);
  const barfotaForbud = ['12', '01', '02'].includes(lopp.datum.slice(5, 7));
  const alltSkor = barfotaForbud && !lopp.utomlands;

  const sprint = lopp.startmetod === 'auto' && lopp.distans <= SPRINT_MAX && !sparTrappa && !monte;
  const just = H.map(h => sprint ? sprintJust(h.spar) : 0), justMedel = just.reduce((a, b) => a + b, 0) / just.length;
  const ban = H.map(h => BAN_VIKT * (banAvvikelse(h.banfacit) ?? 0)), banMedel = ban.reduce((a, b) => a + b, 0) / ban.length;

  const X = H.map(h => {
    const l5 = (h.senaste || []).filter(r => r.datum < lopp.datum).sort((a, b) => b.datum.localeCompare(a.datum)).slice(0, 5);
    const last = l5[0], fel = r => r.galopp || r.disk;
    const n = f => l5.length ? l5.filter(f).length : null, ja = v => v ? 1 : 0;
    const dagar = last ? (new Date(lopp.datum) - new Date(last.datum)) / 864e5 : null;
    const till = h.tillagg || 0;
    const key = g => `${g}|${lopp.startmetod}|${till > 0 ? 'h' : ''}${Math.min(h.spar || 0, 13)}`;
    const barfota = alltSkor ? 0 : ja(h.barfota), sko = alltSkor ? 0 : ja(h.skobyte);
    h._dagar = dagar; h._form = l5.map(r => fel(r) ? 'g' : (r.plac ?? '-')).join(' ');
    return {
      postEff: (stl ? POST[key('S')] : undefined) ?? POST[key('O')] ?? 0,
      hcp: lopp.startmetod === 'volte' ? till / 20 : 0,
      lEps: h.intjanatPerStart != null ? Math.log1p(h.intjanatPerStart) : null,
      lWinPct: h.starter >= 3 ? (h.segrar || 0) / h.starter : null,
      l5w: n(r => r.plac === 1), l5t3: n(r => r.plac >= 1 && r.plac <= 3), l5gal: n(fel),
      lastWin: last ? ja(last.plac === 1) : null,
      lastOplac: last ? ja(last.plac === 0 && !fel(last)) : null,
      lastGalDq: last ? ja(fel(last)) : null,
      dWin: h.kuskVinst ?? null, tWin: h.tranareVinst ?? null,
      rek: h.rekordSek || null, recGap: null,
      age: h.alder ?? null, age3_4: ja(h.alder <= 4), stallion: KON.has(h.kon) ? ja(h.kon === 'hingst') : null, mare: KON.has(h.kon) ? ja(h.kon === 'sto') : null,
      barfota, barfotaNy: ja(barfota && sko), shoeChg: sko, sulkyChg: ja(h.sulkybyte),
      layoff60: ja(dagar != null && dagar > 60), fresh8: ja(dagar != null && dagar < 8),
      classDown: ja(last?.forstapris && lopp.forstapris && lopp.forstapris < last.forstapris / 1.3),
      classUp: ja(last?.forstapris && lopp.forstapris && lopp.forstapris > last.forstapris * 1.3),
      drvChange: ja(h.kuskbyte), nPrevLog: Math.log1p(h.starter || 0)
    };
  });
  const tider = X.map(x => x.rek).filter(Boolean), bast = Math.min(...tider);
  X.forEach(x => { x.recGap = x.rek ? Math.min(x.rek - bast, 3) : null; });

  // Saknade värden ersätts med loppets medel
  const feats = Object.keys(W.form.vanlig), mean = {};
  feats.forEach(f => { const v = X.map(x => x[f]).filter(v => v != null && !isNaN(v)); mean[f] = v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0; });
  const saknas = X.map(x => ['lEps', 'dWin', 'tWin', 'recGap', 'l5t3', 'mare'].filter(f => x[f] == null || isNaN(x[f])).map(f => ({ lEps: 'intjänat', dWin: 'kuskstatistik', tWin: 'tränarstatistik', recGap: 'rekord', l5t3: 'tidigare starter', mare: 'kön' })[f]));
  X.forEach(x => feats.forEach(f => { if (x[f] == null || isNaN(x[f])) x[f] = mean[f]; }));

  const g = stl ? 'stl' : 'vanlig';
  const pForm = softmax(X.map((x, i) => just[i] + ban[i] + feats.reduce((a, f) => a + W.form[g][f] * x[f], 0)));
  const totSpel = H.every(h => h.spelprocent != null) ? H.reduce((a, h) => a + h.spelprocent, 0) : null;
  const spelad = totSpel > 0 ? H.map(h => 100 * h.spelprocent / totSpel) : null;
  let pOdds = null, pMkt = null, marknad = null;
  if (H.every(h => h.odds > 1)) {
    const inv = H.map(h => 1 / h.odds), tot = inv.reduce((a, b) => a + b, 0);
    pMkt = inv.map(v => v / tot); marknad = 'vinnarodds';
  }
  const tunt = pMkt && spelad && H.some((h, i) => Math.abs(100 * pMkt[i] - spelad[i]) >= 15);
  if (spelad && (tunt || !pMkt)) {
    // Golv på 0,3 % så att en ospelad häst inte får chansen noll
    const golv = spelad.map(v => Math.max(v, 0.3)), tot = golv.reduce((a, b) => a + b, 0);
    pMkt = golv.map(v => v / tot); marknad = 'spelprocent';
    varningar.push((tunt ? 'Vinnarodds och spelprocent skiljer sig minst 15 procentenheter för någon häst, troligen för att vinnarspelet är tunt.' : 'Vinnarodds saknas för minst en häst.') + ' Spelprocenten används som marknad. Kör om nära start.');
  }
  if (pMkt) pOdds = softmax(X.map((x, i) => W.odds[g].mkt * Math.log(pMkt[i]) + feats.reduce((a, f) => a + W.odds[g][f] * x[f], 0)));
  else varningar.push('Varken vinnarodds eller spelprocent finns för alla hästar. Rankingen bygger på formchans.');
  if (alltSkor) varningar.push('Barfotaförbud: skor och skobyten räknas inte.');
  if (!H.some(h => h.banfacit)) varningar.push('Banfacit saknas och räknas inte.');
  const utanKon = H.filter(h => !KON.has(h.kon)).map(h => h.nr);
  if (utanKon.length) varningar.push(`Kön saknas för nummer ${utanKon.join(', ')}. Loppets medel används.`);
  const bakspar = sprint ? H.filter(h => h.spar >= 9).map(h => h.nr) : [];
  if (bakspar.length) varningar.push(`Bakspår i sprint: nummer ${bakspar.join(', ')}. Svårare än på längre distans, särskilt spår 10-12.`);
  if (sparTrappa) varningar.push('Spårtrappa: spåren följer intjänade pengar. Spårtabellen gäller sämre här.');
  if (monte) varningar.push('Monté: modellen är skattad på sulkylopp och är mindre säker här.');

  const ranking = H.map((h, i) => {
    const c = feats.filter(f => !BIN.has(f) || X[i][f] === 1).map(f => [f, W.form[g][f] * (X[i][f] - mean[f]) + (f === 'postEff' ? just[i] - justMedel : 0)]).concat(banAvvikelse(h.banfacit) != null ? [['banfacit', ban[i] - banMedel]] : []).sort((a, b) => b[1] - a[1]);
    return {
      nr: h.nr, hast: h.hast, kusk: h.kusk, spar: h.spar, tillagg: h.tillagg || 0, odds: h.odds ?? null,
      vinstchans: pOdds && avr(100 * pOdds[i]), formchans: avr(100 * pForm[i]), marknadsChans: pMkt && avr(100 * pMkt[i]),
      spelprocent: spelad && avr(spelad[i]), trend: h.trend ?? null,
      spelvarde: pOdds && spelad ? avr(100 * pOdds[i] - spelad[i]) : null,
      oddsvarde: marknad === 'vinnarodds' ? avr(pOdds[i] * h.odds, 2) : null,
      expressen: h.expressen ?? null, ledningschans: h.ledningschans ?? null,
      banfacit: h.banfacit ? `${h.banfacit.starter} starter, ${h.banfacit.segrar} segrar, ${h.banfacit.topp3} topp 3` : null,
      senaste5: h._form, dagarSedan: h._dagar,
      plus: c.filter(v => v[1] > 0.05).slice(0, 3).map(v => lbl(v[0], true)),
      minus: c.filter(v => v[1] < -0.05).slice(-3).reverse().map(v => lbl(v[0], false)),
      saknas: saknas[i], placering: h.placering ?? null
    };
  }).sort((a, b) => (b.vinstchans ?? b.formchans) - (a.vinstchans ?? a.formchans));
  ranking.forEach((r, i) => { r.rank = i + 1; });
  return { lopp: lopp.id, namn, bana: lopp.bana ?? null, datum: lopp.datum, distans: lopp.distans, startmetod: lopp.startmetod, typ: stl ? 'STL' : 'Vanligt lopp', marknad, varningar, ranking };
}

/** Hämtar ett lopp från ATG. Fungerar bara i en flik på www.atg.se. */
async function hamta(loppId, spelId, extra = {}) {
  const get = async p => { const r = await fetch('/services/racinginfo/v1/api/' + p); if (!r.ok) throw new Error(p + ' ' + r.status); return r.json(); };
  const race = await get('races/' + loppId), ar = race.date.slice(0, 4), forra = String(+ar - 1);
  const starts = race.starts.filter(s => !s.scratched);
  const det = await Promise.all(starts.map(s => get(`races/${loppId}/start/${s.number}`).catch(() => null)));
  const odds = {}, spel = {};
  try { for (const s of (await get('games/vinnare_' + loppId)).races?.[0]?.starts || []) if (s.pools?.vinnare?.odds > 0) odds[s.number] = s.pools.vinnare.odds / 100; } catch (e) {}
  if (spelId) {
    const typ = spelId.split('_')[0], game = await get('games/' + spelId);
    for (const s of game.races.find(r => r.id === loppId)?.starts || []) spel[s.number] = s.pools?.[typ];
  }
  const sek = t => t && t.minutes != null ? t.minutes * 60 + t.seconds + t.tenths / 10 : null;
  const vinst = (o, min) => { for (const y of [ar, forra]) { const v = o.statistics?.years?.[y]; if (v?.starts >= min) return (v.placement?.['1'] || 0) / v.starts; } return null; };
  const pris = (race.prize || '').match(/Pris:\s*([\d.]+)/);
  const terms = (race.terms || []).join(' ');
  const hastar = starts.map((s, i) => {
    const h = s.horse || {}, life = h.statistics?.life || {}, dr = s.driver || {}, tr = h.trainer || {}, sp = spel[s.number];
    const recs = (det[i]?.horse?.results?.records || []).filter(r => !r.scratched && r.race?.type !== 'qualifier' && r.date < race.date).sort((a, b) => b.date.localeCompare(a.date));
    const plac = r => +r.place || 0, har = recs.filter(r => r.track?.id === race.track?.id);
    const rek = (life.records || []).filter(r => r.startMethod === race.startMethod).map(r => sek(r.time)).filter(Boolean);
    return {
      nr: s.number, spar: s.postPosition, tillagg: (s.distance || race.distance) - race.distance, hast: h.name,
      kusk: `${dr.firstName || ''} ${dr.lastName || ''}`.trim(), tranare: `${tr.firstName || ''} ${tr.lastName || ''}`.trim(),
      odds: odds[s.number] ?? (s.pools?.vinnare?.odds > 0 ? s.pools.vinnare.odds / 100 : null),
      spelprocent: sp?.betDistribution != null ? sp.betDistribution / 100 : null, trend: sp?.trend != null ? avr(sp.trend * 100, 2) : null,
      alder: h.age, kon: { stallion: 'hingst', mare: 'sto', gelding: 'valack' }[h.sex], starter: life.starts, segrar: life.placement?.['1'],
      intjanatPerStart: life.earningsPerStart != null ? life.earningsPerStart / 100 : null, rekordSek: rek.length ? Math.min(...rek) : null,
      kuskVinst: vinst(dr, 30), tranareVinst: vinst(tr, 20),
      barfota: h.shoes?.front?.hasShoe === false && h.shoes?.back?.hasShoe === false, skobyte: !!(h.shoes?.front?.changed || h.shoes?.back?.changed), sulkybyte: !!h.sulky?.type?.changed,
      kuskbyte: recs[0]?.start?.driver?.id != null && recs[0].start.driver.id !== dr.id,
      senaste: recs.slice(0, 5).map(r => ({ datum: r.date, plac: r.place != null && r.place !== '' ? +r.place : null, galopp: !!r.galloped, disk: !!r.disqualified, forstapris: r.race?.firstPrize ? r.race.firstPrize / 100 : null })),
      banfacit: det[i] ? { starter: har.length, segrar: har.filter(r => plac(r) === 1).length, topp3: har.filter(r => plac(r) >= 1 && plac(r) <= 3).length, totStarter: recs.length, totTopp3: recs.filter(r => plac(r) >= 1 && plac(r) <= 3).length } : null,
      placering: s.result?.place, ...(extra[s.number] || {})
    };
  });
  return berakna({ id: loppId, namn: race.name, bana: race.track?.name, datum: race.date, distans: race.distance, startmetod: race.startMethod, forstapris: pris ? +pris[1].replace(/\./g, '') : null, monte: /mont[ée]/i.test(terms), utomlands: race.track?.countryCode ? race.track.countryCode !== 'SE' : false }, hastar);
}

globalThis.travmodell = { berakna, hamta };
if (typeof process !== 'undefined' && process.versions?.node && process.argv[2]) {
  const fs = process.getBuiltinModule('fs'), d = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  console.log(JSON.stringify((d.lopp_lista || [d]).map(v => berakna(v.lopp, v.hastar)), null, 1));
}
})();
