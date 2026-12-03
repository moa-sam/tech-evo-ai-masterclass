# Kör och testa kodagenten

Agenten skickar frågor till OpenRouter och visar svaret bit för bit i terminalen. När modellen ber om ett verktyg väntar agenten tills hela anropet är mottaget, kör verktyget och skickar tillbaka resultatet. När ett verktyg ger fel får modellen felmeddelandet på samma sätt. Agenten läser också projektinstruktioner från `AGENTS.md` i arbetsmappen.

## Starta agenten

Använd Node.js 22.19 eller senare. Kör kommandona från repots rot.

**macOS och Linux**

```sh
export OPENROUTER_API_KEY='<din nyckel>'
node coding-harness/src/loop.ts
```

**Windows PowerShell**

```powershell
$env:OPENROUTER_API_KEY = '<din nyckel>'
node .\coding-harness\src\loop.ts
```

Skriv dina frågor vid agentens `>`. På macOS och Linux avslutar du med `Ctrl+D` vid en tom prompt. I Windows PowerShell kan du avbryta processen med `Ctrl+C`.

### Kör med simulerade svar

Kör `node coding-harness/offline-demo.mjs` från repots rot. För de två första testerna nedan använder övningsläget förbestämda svar och behöver ingen API-nyckel. Du kan också skriva `Testa okänt verktyg` eller `Testa ogiltig JSON` och se hur de felen loggas.

## Öppna sessionsloggen

Vid start skriver agenten ut `Sessionslogg:` följt av sökvägen till den aktuella `.jsonl`-filen i `coding-harness/sessions/`. Öppna filen i en andra terminalflik medan agenten kör. Byt ut platshållaren mot sökvägen som agenten skrev ut.

**macOS och Linux**

```sh
cat '<sökvägen till sessionsloggen>'
```

**Windows PowerShell**

```powershell
Get-Content -LiteralPath '<sökvägen till sessionsloggen>'
```

Varje rad innehåller ett meddelande. Ett strömmat modellsvar sparas som ett helt meddelande när svaret är klart.

## Testa labbfunktionerna

1. **Följ ett varv.** Skriv `Read coding-harness/README.md and tell me how to exit the agent.` Läs loggen när `>` visas igen. Där ska finnas systemprompten, frågan, verktygsanropet, filinnehållet och svaret.
2. **Återhämta dig från ett verktygsfel.** Skriv `Use the read tool to open docs/does-not-exist.md.` Kontrollera att `ENOENT` finns i loggen som ett verktygsresultat, att agenten förklarar att filen saknas och att `>` visas igen.
3. **Prova projektinstruktioner och strömning med OpenRouter.** Skriv `Explain what a coding agent does in five short paragraphs.` Kontrollera att texten börjar visas innan hela svaret är klart och att svaret är på svenska. I loggen kan du hitta `Svara på svenska.` i systemprompten och hela svaret på en egen rad.

För bakgrunden till testerna, se [labbuppgiften](../docs/lab-assignments.md) och [redovisningen](../docs/redovisning-labb-1.md).
