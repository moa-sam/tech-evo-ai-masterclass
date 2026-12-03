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

Skriv dina frågor vid `Du >`. Tryck `Ctrl+C` medan agenten svarar för att avbryta svaret och få tillbaka prompten. Vid en tom prompt avslutar `Ctrl+C` agenten. På macOS och Linux kan du också avsluta med `Ctrl+D`.

### Kör med simulerade svar

Kör `node coding-harness/offline-demo.mjs` från repots rot. För de två första testerna nedan använder övningsläget förbestämda svar och behöver ingen API-nyckel. Du kan också skriva `Testa okänt verktyg` eller `Testa ogiltig JSON` och se hur de felen loggas.

## Exempel på den kompakta terminalvyn

Här läser agenten den här README-filen i övningsläget. Etiketterna har olika färger i terminalen. Långa verktygsresultat visas med upp till två förhandsrader, och hela resultatet finns i sessionsloggen.

```text
Du > Read coding-harness/README.md and tell me how to exit the agent.
Verktyg > read({"path":"coding-harness/README.md"})
Resultat > (hela resultatet i sessionsloggen)
  # Kör och testa kodagenten
  Agenten skickar frågor till OpenRouter och visar svaret bit för bit i terminalen. När modellen be…
Agent > [Simulerat svar] Du avslutar agenten genom att trycka Ctrl+D vid >-prompten.
Du >
```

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

1. **Följ ett varv.** Skriv `Read coding-harness/README.md and tell me how to exit the agent.` Läs loggen när `Du >` visas igen. Där ska finnas systemprompten, frågan, verktygsanropet, filinnehållet och svaret.
2. **Återhämta dig från ett verktygsfel.** Skriv `Use the read tool to open docs/does-not-exist.md.` Kontrollera att `ENOENT` finns i loggen som ett verktygsresultat, att agenten förklarar att filen saknas och att `Du >` visas igen.
3. **Prova projektinstruktioner och strömning med OpenRouter.** Skriv `Explain what a coding agent does in five short paragraphs.` Kontrollera att texten börjar visas innan hela svaret är klart och att svaret är på svenska. I loggen kan du hitta `Svara på svenska.` i systemprompten och hela svaret på en egen rad.

### Testa Ctrl+C i samma session

1. Starta `node coding-harness/offline-demo.mjs` från repots rot och skriv `Testa avbrytning` vid `Du >`.
2. Tryck `Ctrl+C` när texten börjar visas under `Agent >`. Texten som redan visats ligger kvar följd av `Svaret avbröts.` och en ny `Du >`-prompt.
3. Skriv README-frågan från exemplet. Agenten ska svara i samma session. Kontrollera att den nya frågan och det färdiga svaret sparas i samma JSONL-fil.

För bakgrunden till testerna, se [labbuppgiften](../docs/lab-assignments.md) och [redovisningen](../docs/redovisning-labb-1.md).
