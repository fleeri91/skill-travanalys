---
name: travanalys
description: Analysera en travomgång (V75, V85, V86, V64, V65 m.fl.) eller ett enskilt lopp hos ATG när användaren ber om vinnare, spik, ranking eller värde, eller ger Expressens rank. Räknar vinstchans med en testad modell och färska odds, spelprocent och trender.
---

# Travanalys

Ranka hästarna i varje lopp med modellen i `scripts/travmodell.js` och färsk data från ATG. Visa Expressens rank och en bedömning av vem som tar ledningen bredvid modellens siffror. Svara på svenska.

Modellen är skattad på 15 069 svenska lopp. Räkna alltid med skriptet. Uppskatta inte vinstchanser i huvudet och ändra inte vikterna.

## 1. Läs in Expressens rank

- Ta fram spelform, datum, bana och rangordning per avdelning. Behåll grupper (A/B/C) om ranken är uppdelad så.
- Saknas ranken: kör ändå och skriv att den saknas. Den behövs inte för modellen.
- Hitta aldrig på en rank. Är en siffra i en bild oläslig, fråga om just den.
- Matcha på både startnummer och hästnamn. Stämmer de inte med ATG är det troligen fel omgång: stanna och fråga.

## 2. Hämta data

Hämta om odds, spelprocent, trend, strykningar och kuskar vid varje analys, även om de redan finns i chatten.

**Hitta omgången:** `https://www.atg.se/services/racinginfo/v1/api/calendar/day/ÅÅÅÅ-MM-DD`. Under `games` finns spelets id (`V75_2026-12-26_5_5`) och loppens id (`2026-12-26_5_5`, alltså datum_bana_lopp). Avdelning 1 är första loppet i listan, inte lopp 1 på banan.

Logga aldrig in på ATG, lägg aldrig spel och klicka inte på "Spela".

### Väg A: Claude in Chrome (bäst)

Använd den när ett verktyg som kör JavaScript i användarens Chrome finns.

1. Öppna en flik på kalenderadressen ovan. Fliken måste ligga på www.atg.se.
2. Kör hela innehållet i `scripts/travmodell.js` i fliken.
3. Kör ett lopp i taget:
   ```js
   await travmodell.hamta('2026-12-26_5_5', 'V75_2026-12-26_5_5', { 4: { expressen: 1, ledningschans: 'hög' } })
   ```
   Det tredje argumentet är frivilligt och har startnummer som nyckel. Returnera objektet, inte en lång textsträng, eftersom långa strängar kan klippas.
4. Tipskommentarerna finns inte i API:et. Läs dem på spelsidan (väg B, steg 1).

### Väg B: annan webbläsare eller webbhämtning

1. **Spelsidan:** öppna `https://www.atg.se/spel/ÅÅÅÅ-MM-DD/V75/banans-namn/avd/1` och välj "Endast nödvändiga" om cookierutan visas. Ta en skärmbild av hela sidan. Läs av kusk, spelprocent, TREND%, V-ODDS, tipskommentar och strykningar, och klockslaget vid "Omsättning". Upprepa för varje avdelning.
2. **Hästarnas data:** hämta `https://www.atg.se/services/racinginfo/v1/api/races/LOPP-ID/extended` och be om råvärdena till fälten nedan.
3. Skriv en JSON-fil och kör `node scripts/travmodell.js lopp.json`. Flera lopp läggs i `{"lopp_lista": [ ... ]}`.

```json
{"lopp": {"id": "2026-12-26_5_5", "namn": "loppets fullständiga namn", "bana": "Solvalla", "datum": "2026-12-26",
          "distans": 2140, "startmetod": "auto", "forstapris": 300000, "monte": false, "utomlands": false},
 "hastar": [{"nr": 1, "spar": 1, "tillagg": 0, "hast": "Namn", "kusk": "Namn",
   "odds": 16.98, "spelprocent": 1, "trend": -0.32, "alder": 5, "kon": "sto",
   "starter": 54, "segrar": 2, "intjanatPerStart": 6611, "rekordSek": 71.8,
   "kuskVinst": 0.02, "tranareVinst": 0.03,
   "barfota": false, "skobyte": false, "sulkybyte": false, "kuskbyte": false,
   "senaste": [{"datum": "2026-12-08", "plac": 8, "galopp": false, "disk": false, "forstapris": 40000}],
   "banfacit": {"starter": 6, "segrar": 1, "topp3": 3, "totStarter": 40, "totTopp3": 12},
   "expressen": 3, "ledningschans": "medel", "struken": false}]}
```

Så fylls fälten i:

- **Belopp i kronor.** `earningsPerStart` och `firstPrize` i API:et är i ören: dela med 100. Loppets förstapris är första talet i `prize`, redan i kronor.
- `namn` måste vara fullständigt, eftersom "STL", "Spårtrappa" och "Monté" läses ur det.
- `startmetod` är `auto` eller `volte`. `tillagg` är hästens distans minus loppets grunddistans.
- `rekordSek` är bästa rekordet med samma startmetod, i sekunder per kilometer (1.11,8 blir 71.8).
- `kuskVinst` och `tranareVinst` är årets segrar delat med starter, som andel. Har kusken färre än 30 starter i år, eller tränaren färre än 20, används förra året.
- `senaste` är de fem senaste starterna, utan strykningar och kvallopp. `plac` 0 betyder oplacerad, och `null` används vid galopp eller diskning utan placering.
- `banfacit` är hästens starter, segrar och topp tre-placeringar på dagens bana och totalt, före loppet. Räkna i `horse.results.records` från `https://www.atg.se/services/racinginfo/v1/api/races/LOPP-ID/start/STARTNUMMER`, utan strykningar och kvallopp. Adressen gäller en häst i taget, så hämta minst de fem mest spelade i varje lopp. Skriv `null` för övriga.
- `kon` är `hingst`, `valack` eller `sto`. Saknas uppgiften varnar skriptet. `barfota` betyder utan skor både fram och bak.
- Saknas ett värde: skriv `null`. Skriptet ersätter det med loppets medel och listar det under `saknas`. Gissa aldrig.
- Har kusken ändrats sedan datan hämtades, använd den kusk som står på spelsidan och hens statistik.

**Kontrollera färskheten.** Webbhämtning kan ge en sparad kopia. Läs `retrieved_at` och räkna om från UTC till svensk tid. Hästarnas historik får vara några timmar gammal, men odds, spelprocent, strykningar och kuskar ska komma från webbläsaren när den fungerar. Ange annars datans ålder.

## 3. Bedöm ledningschansen

Ungefär 45 procent av autoloppen över kort- och medeldistans vinns från ledningen, mot 15 procent från dödens och 7 procent från rygg ledaren. Bedöm därför varje häst som **hög**, **medel** eller **låg**:

- **Spår:** i autostart är spår 1–5 bra utgångslägen, spår 6–8 svårare, och bakspår (9 och uppåt) nästan alltid låg. I voltstart gynnas innerspår och springspår (6 och 7). Tillägg ger låg.
- **Startsnabbhet:** tipskommentarer som "snabb ut", "kan öppna" och "vunnit från täten".
- **Taktik:** en favorit med innerspår släpper sällan. En häst som "söker rygg" vill inte leda.

Högst två hästar per lopp får hög. Saknas uppgifter, skriv "okänd". Är två eller fler snabba hästar troliga i samma lopp, nämn risken för tempo, som gynnar hästar bakifrån.

Ledningschansen är en bedömning och ingår **inte** i vinstchansen. Spåret räknas redan i modellen, och bra hästar tar ledningen oftare, så effekten skulle annars räknas dubbelt. Använd den för att förklara lopp och välja mellan jämna hästar.

## 4. Tolka resultatet

| Fält | Betydelse |
|---|---|
| `vinstchans` | Marknaden justerad med det som den historiskt har felvärderat. Bästa skattningen, och den som rankar. |
| `formchans` | Samma modell utan marknaden, justerad för spår i sprint och banfacit. En oberoende bedömning av hästen. |
| `marknad` | Om `vinnarodds` eller `spelprocent` användes. Skriptet byter till spelprocent när vinnarspelet är tunt. Vikterna är skattade på slutodds, så siffran är då osäkrare. |
| `spelvarde` | Vinstchans minus spelprocent, i procentenheter |
| `oddsvarde` | Vinstchans gånger odds. Över 1,0 tyder på en underspelad häst. |
| `banfacit` | Hästens facit på dagens bana |
| `plus`, `minus` | Det som drar mest upp och ner jämfört med fältet |
| `varningar` | Ska alltid återges i svaret |

**Etiketter:**
- **Spik:** minst 40 procent vinstchans och minst 15 procentenheter före tvåan. Omgången får sakna spik.
- **Värdehäst:** minst 5 procent vinstchans, och `oddsvarde` minst 1,10 eller `spelvarde` minst 3. Kräver att `marknad` är `vinnarodds`.
- **Bevaka:** `formchans` minst 10 procentenheter över spelprocenten. Modellen gillar hästen, men marknaden håller inte med, och marknaden har oftast rätt.

**Expressens rank** ingår inte i vinstchansen. En tipsterrank kan träffa bra på egen hand men ändå inte tillföra något utöver oddsen. Visa den bredvid och lyft fram lopp där Expressens etta inte är modellens etta. Räkna inte in den i vinstchansen.

**Trenden** ingår inte heller. Nämn den vid tydliga rörelser.

### Vad som väger tyngst

1. Oddsen
2. Klass: intjänat per start och segerprocent
3. Spår, startmetod och tillägg
4. Tränarens och kuskens segerprocent
5. Form i de senaste starterna
6. Klassbyte
7. Rekord, skor, ålder och kön

**STL och vanliga lopp** har egna vikter, och skriptet väljer själv. I STL väger form och klassbyte tyngre, medan rekord säger lite. Seger senast betyder mindre i STL. I voltstart vann hästar med 20 meters tillägg 4,8 procent, mot väntade 7,2.

**Skor:** från 1 december till och med februari måste alla hästar i Sverige gå med skor. Skriptet stänger då av skofaktorerna. Presentera inte ett skobyte som en signal under den tiden. Sätt `utomlands` till true för banor utanför Sverige.

**Bakspår i sprint:** i autostart på högst 1 800 meter vinner spår 9–12 tillsammans 20 procent av loppen, mot 23 procent på medeldistans. Spår 12 är svagast, medan spår 9 knappt påverkas. Skriptet justerar `formchans` för detta och varnar. `vinstchans` justeras inte, eftersom oddsen redan verkar fånga effekten. Spårtrappor, monté, voltstart och lång distans justeras inte. Justeringen bygger på publicerad statistik och är inte testad i modellen.

**Banfacit:** vissa hästar går bättre på vissa banor, men skillnaden är liten. Testat på 88 000 starter går det att mäta utan odds, men inte när oddsen är med: hästar som trivs på banan vinner oftare, och spelarna vet redan om det. Skriptet väger därför in banfacit i `formchans` men inte i `vinstchans`. Nämn det när en häst har minst fem starter på banan och tydligt avviker, och skriv ut siffrorna. Kalla det aldrig ett övertag mot oddsen. Dra inga slutsatser av färre starter. Hemmabana och banans egna spår gav inget mätbart utöver oddsen respektive rikstabellen, så ge dem ingen egen vikt.

**Spårtrappa:** spåren delas ut efter intjänade pengar, så de bästa hästarna står ofta ytterst. Tolka "dåligt spår" försiktigt.

## 5. Svara

Börja med omgång, datans klockslag och en översikt:

| Avd | Troligaste vinnare | Vinstchans | Spelad | Trend | Expressen | Ledning | Banfacit | Största hotet | Värdehäst |
|---|---|---|---|---|---|---|---|---|---|

Skriv sedan två till tre meningar per avdelning: varför hästen vinner, vad som kan fälla den och hur loppet troligen körs. Ange om det är STL eller ett vanligt lopp. Avsluta med bästa spik, bästa värde, strykningar, öppnaste avdelningen, varningar och vad som saknades i datan.

Har omgången analyserats tidigare i chatten, börja med det som har ändrats.

**Var rak med osäkerheten.** På lopp som modellen inte tränats på vann dess etta 37,6 procent i STL, mot 35,4 för favoriten. I vanliga lopp var det lika, 40,7 procent. Övertaget är alltså litet. Lova inte vinst och föreslå inte insatser. Föreslå en ny körning nära start när spelet är tunt.

## 6. Följ upp

Skapa ingen CSV-fil eller annan logg av analysen. Svaret i chatten räcker.

När användaren vill följa upp, hämta resultaten och utgå från siffrorna i analysen före start, som finns i chatten eller som användaren klistrar in. Räkna inte om dem i efterhand. Jämför modellens etta, Expressens etta och spelfavoriten: antal vinnare och vinnarens plats i respektive rank. Skilj fakta från tolkning. Utan loppreferat vet du inte hur loppet kördes.

Dra inga slutsatser om Expressens rank eller ledningschansen från några få omgångar. Det behövs flera hundra lopp, gärna 500–1 000, innan de kan räknas in i modellen.
