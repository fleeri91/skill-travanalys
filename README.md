# skill-travanalys

En skill för Claude som rankar hästarna i en travomgång hos ATG. Den räknar vinstchans med en modell skattad på 15 069 svenska lopp och visar Expressens rank och en bedömning av ledningschansen bredvid.

## Innehåll

| Fil | Innehåll |
|---|---|
| `SKILL.md` | Instruktionerna till Claude |
| `scripts/travmodell.js` | Modellen. Körs i en flik på www.atg.se eller med Node. |

## Installera i Claude Code

```bash
git clone https://github.com/fleeri91/skill-travanalys ~/.claude/skills/travanalys
```

## Använda

Skriv till exempel: "Analysera V75 på Solvalla 26 december", och klistra gärna in Expressens rank.

## Träffsäkerhet

På lopp som modellen inte tränats på vann dess etta 37,6 % av STL-loppen, mot 35,4 % för favoriten. I vanliga lopp var det lika, 40,7 %.

Skillen loggar aldrig in på ATG och lägger aldrig spel. ATG:s API är inofficiellt och kan ändras.
