# skill-travanalys

En plugin-marketplace för Claude Code med pluginet `trav`, som innehåller skillen `travanalys`. Du ger Expressens rank, och skillen väger ihop den med färska odds, spelprocent och trender från ATG.

## Installera i Claude Code

```bash
claude plugin marketplace add fleeri91/skill-travanalys
claude plugin install trav@skill-travanalys
```

## Använda

Klistra in ranken och skriv till exempel: "Analysera V75 på Solvalla 26 december."

Skillen loggar aldrig in på ATG och lägger aldrig spel. ATG:s API är inofficiellt och kan ändras. Vinstchansen utgår från oddsen. Övriga vikter är startvärden, inte backtestade.
