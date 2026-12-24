---
name: travanalys
description: Analysera en travomgång (V75, V85, V86, V64, V65 m.fl.) när användaren ger Expressens rank eller ber om vinnare, spik eller värde. Väger ranken mot färska odds, spelprocent och trender från ATG.
---

# Travanalys

Väg ihop Expressens rank, som användaren klistrar in eller bifogar, med färsk data från ATG. Peka ut den troligaste vinnaren i varje avdelning med marknaden som grund, och visa var ranken och hästens egenskaper talar emot spelarna. Svara på svenska.

## 1. Läs in ranken

- Ta fram spelform, datum, bana och rangordning per avdelning. Behåll grupper (A/B/C) om ranken är uppdelad så.
- Saknas ranken: be om den. Vill användaren köra ändå, gör analysen utan rank och skriv det överst.
- Hitta aldrig på en rank. Är en siffra i en bild oläslig, fråga om just den.
- Matcha på både startnummer och hästnamn. Stämmer de inte överens med ATG är det troligen fel omgång: stanna och fråga.

## 2. Hämta färsk ATG-data

Hämta om allt som rör sig (odds, spelprocent, trend, strykningar) vid varje analys, även om det redan hämtats i samma chatt.

**Hitta omgången:** `https://www.atg.se/services/racinginfo/v1/api/calendar/day/ÅÅÅÅ-MM-DD`. Under `games` finns spelets id och loppens id, till exempel `V75_2026-12-26_5_5` och `2026-12-26_5_5` (datum_bana_lopp). Avdelning 1 är första loppet i listan, inte lopp 1 på banan.

**Odds, spelprocent och trend, i första hand via webbläsare:**
1. Öppna `https://www.atg.se/spel/ÅÅÅÅ-MM-DD/V75/banans-namn/avd/1`, med rätt spelform, bana och avdelning.
2. Välj "Endast nödvändiga" om cookierutan visas.
3. Ta en skärmbild av hela sidan. Den räcker oftast för en hel avdelning och är mycket lättare än textutdraget. Är en siffra otydlig, förstora tabellen eller läs den som text.
4. Läs av V75%, TREND%, V-ODDS, SKOR, VAGN, tipskommentar och strykningar. Notera klockslaget vid "Omsättning" längst ner.
5. Gör samma sak för varje avdelning.

Logga aldrig in, lägg aldrig spel och klicka inte på "Spela".

**Form, rekord och statistik:** `https://www.atg.se/services/racinginfo/v1/api/races/LOPP-ID/extended`. Hämta per häst: de senaste starterna (datum, bana, placering, km-tid, distans, startmetod, odds, galopp), rekord, intjänade pengar, årets starter och segrar, kuskens och tränarens segerprocent, spår och distans inklusive tillägg.

**Reserv utan webbläsare:** `https://www.atg.se/services/racinginfo/v1/api/games/SPEL-ID`. Fälten per start är `pools.V75.betDistribution` (delas med 100 ger procent), `pools.V75.trend` (gånger 100 ger procentenheter), `pools.vinnare.odds` (delas med 100) och `scratched`. Byt V75 mot aktuell spelform. Svaret är långt, så läs vidare med offset tills alla lopp är med.

**Kontrollera färskheten:** webbhämtning kan ge en sparad kopia. Läs `retrieved_at` och räkna om från UTC till svensk tid. Är spelsiffrorna äldre än en timme och webbläsaren fungerar, använd webbläsaren. Annars ange datans ålder tydligt.

Saknas något, skriv det. Fyll aldrig i siffror ur minnet eller genom gissning.

## 3. Räkna fram vinstchans

Ta bort strukna hästar först. Räkna i Python.

Räkna fram två tal per häst och blanda inte ihop dem.

### Vinstchans: vem vinner troligast?

Marknaden är grunden. I backtesten i `fleeri91/trav-ranker` (2 400 lopp) fick marknaden vikten 0,85, och övriga faktorer tillförde inget mätbart utöver den.

1. Räkna 1/vinnarodds för varje häst och normalisera till 100 procent. Saknas odds för någon häst, eller är vinnarspelet tunt (till exempel flera odds på 99,99), använd spelprocenten för hela loppet och skriv det.
2. Multiplicera med rankfaktorn: Expressens etta 1,15, tvåa 1,08, trea 1,03, fyra till sexa 1,00, övriga 0,93. Hästar i samma grupp utan inbördes ordning får gruppens medelvärde.
3. Normalisera igen.

### Egen bedömning: utan marknaden

**Grundvärde från ranken:** 1:a 30, 2:a 20, 3:a 14, 4:a 10, 5:a 8, 6:a 6, 7:a 4, 8:a 3, övriga 2. Hästar i samma grupp utan inbördes ordning får gruppens medelvärde. Flytta upp hästarna när någon stryks.

**Multiplicera med faktorer.** 1,0 är neutralt och används alltid när data saknas:

| Faktor | Intervall | Titta på |
|---|---|---|
| Klass | 0,80-1,25 | Motståndet i de senaste starterna. Höga odds då och låga nu tyder på lättare motstånd. Jämför intjänade pengar och rekord för samma startmetod och distans. |
| Form | 0,80-1,20 | Placeringar och tider ihop med motståndet. Segerprocent ensam räcker inte. Lång frånvaro sänker. |
| Galopprisk | 0,70-1,00 | Galopper och diskningar i de senaste starterna. Väger tyngre i voltstart. |
| Spår och distans | 0,85-1,15 | Spår, startmetod och tillägg ihop. Räkna om läget efter strykningar. Tillägg är inte automatiskt en nackdel, för de hästarna har ofta bäst klass. |
| Kusk och tränare | 0,95-1,08 | Kuskbyte till eller från en toppkusk. |
| Utrustning | 0,95-1,05 | Verkligt byte av skor eller vagn. Går alla med skor på vintern är "ändrat" oftast ingen signal. |

Håll den samlade faktorn mellan 0,5 och 2,0. Normalisera så att loppet summerar till 100 procent.

Odds, spelprocent och trend får inte ingå här. Annars jämförs marknaden med sig själv i nästa steg. Räkna inte samma uppgift två gånger. Expressen har troligen redan vägt in form och spår, så gå bara långt från 1,0 när något är nytt eller sticker ut.

## 4. Jämför med spelarna

- **Värde** = egen bedömning minus spelprocent, i procentenheter. Det är en hypotes att pröva, inte ett bevisat övertag: marknaden har träffat bättre än egna faktorer i backtesten.
- **Trend** visas i procentenheter. En stor ökning från låg nivå är intressantare än samma ökning hos en storfavorit.
- Går spelprocent och vinnarodds åt olika håll, skriv det. Tidigt i spelet är potterna små och siffrorna hoppar, så ge dem låg tilltro. Odds på 99,99 betyder oftast att nästan inget är spelat.
- Jämför med tidigare siffror i chatten om omgången redan analyserats, och börja med det som ändrats.

**Etiketter:**
- Spik: minst 40 procent vinstchans och minst 15 procentenheter före tvåan. Omgången får sakna spik.
- Värdehäst: minst 5 procentenheters värde och minst 8 procent i egen bedömning.
- Överspelad: minst 10 procentenheter fler spelar hästen än den egna bedömningen motiverar.

## 5. Svara

Börja med omgång, datans klockslag och en översikt:

| Avd | Troligaste vinnare | Vinstchans | Spelad | Trend | Expressen | Största hotet | Värdehäst |
|---|---|---|---|---|---|---|---|

Skriv sedan två till tre meningar per avdelning: varför hästen vinner, vad som kan fälla den, och varför förstavalet avviker från Expressens etta om det gör det. Avsluta med bästa spik, bästa värde, strykningar, öppnaste avdelningen och vad som saknades i datan.

Var rak med osäkerheten. Rankfaktorerna och den egna bedömningens vikter är startvärden som inte har testats mot historiska lopp, och ingen modell hittar vinnaren i varje lopp. Lova inte vinst. Föreslå inte insatser. Föreslå en ny körning närmare start när spelet är tunt.

## 6. Efter omgången

När användaren vill följa upp, hämta resultaten från loppadresserna. Jämför analysens förstaval, Expressens etta och spelfavoriten: antal vinnare och vinnarens plats i respektive rank. Förklara varje vinnare med data, och skilj fakta från tolkning. Finns inget loppreferat vet du inte hur loppet kördes. Föreslå ändrade vikter först när flera omgångar pekar åt samma håll, inte efter en enda.

**Logga varje omgång** så att Expressens värde går att mäta. När filer kan sparas, lägg till en rad per häst i `logg/omgangar.csv` före start: `lopp_id, startnummer, expressen_rank, vinnarodds, spelprocent, vinstchans, egen_bedomning, datans_klockslag`. Fyll i `placering` efteråt, och ändra aldrig siffrorna från före start. Mappen `logg/` ska inte publiceras, eftersom ranken är Expressens material.
