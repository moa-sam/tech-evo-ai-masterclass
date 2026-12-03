# Labb 1 – Bygg en kodagent

Min lösning på labbuppgiften i Tech Evolution AI Masterclass. [Labbuppgiften](docs/lab-assignments.md) · [Redovisningen](docs/redovisning-labb-1.md)

## Det jag gjorde

- **Del 1 – Följ ett varv.** Jag följde originalagentens två modellanrop när den läste README-filen och såg hur den avslutades när läsningen gav `ENOENT`.
- **Del 2 – Sessionslogg och felhantering.** Agenten sparar ett meddelande per rad i en JSONL-fil. Verktygsfel skickas tillbaka till modellen, så att den kan förklara felet och låta sessionen fortsätta.
- **Del 3 – Projektinstruktioner och strömmande svar.** Agenten läser `AGENTS.md` vid start och skriver ut modellens svar bit för bit. Sessionsloggen innehåller svaret i sin helhet.

## Kör agenten

Använd Node.js 22.19 eller senare. Sätt din OpenRouter-nyckel som miljövariabel i terminalen och starta agenten från repots rot.

```sh
export OPENROUTER_API_KEY='<din nyckel>'
node coding-harness/src/loop.ts
```

Agenten visar sökvägen till den aktuella loggen under `coding-harness/sessions/`. Avsluta med `Ctrl+D` vid `>`.

För att öva med simulerade modellsvar kan du köra `node coding-harness/offline-demo.mjs`.

## Testa

1. Skriv `Read coding-harness/README.md and tell me how to exit the agent.` Öppna sessionsloggen medan agenten är igång. Kontrollera att den innehåller systemprompten, frågan, verktygsanropet, filinnehållet och svaret.
2. Skriv `Use the read tool to open docs/does-not-exist.md.` Kontrollera att `ENOENT` finns i loggen som verktygsresultat, att agenten förklarar felet och att `>` visas igen.
3. Be om ett längre svar på engelska. Kontrollera att agenten svarar på svenska enligt `AGENTS.md` och att texten börjar visas innan hela svaret är klart.
