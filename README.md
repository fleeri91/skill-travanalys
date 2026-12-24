# skill-travanalys

En skill för Claude som analyserar en travomgång. Du ger Expressens rank, och skillen väger ihop den med färska odds, spelprocent och trender från ATG.

## Installera i Claude Code

```bash
git clone https://github.com/fleeri91/skill-travanalys ~/.claude/skills/travanalys
```

## Använda

Klistra in ranken och skriv till exempel: "Analysera V75 på Solvalla 26 december."

Skillen loggar aldrig in på ATG och lägger aldrig spel. ATG:s API är inofficiellt och kan ändras. Vinstchansen utgår från oddsen. Övriga vikter är startvärden, inte backtestade.
