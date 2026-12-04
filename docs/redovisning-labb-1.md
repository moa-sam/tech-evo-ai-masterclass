# Redovisning för labb 1 – Bygg en kodagent

1. **Feltestet i del 2.** Jag bad agenten läsa `docs/does-not-exist.md`. Loggen visar `read`-anropet, `ENOENT` som verktygsresultat och agentens svar om att filen saknas. Terminalen visade sedan `>` igen.
2. **Projektinstruktioner i del 3.** Agenten läste `Svara på svenska.` från `AGENTS.md` och lade in instruktionen i systemprompten. Jag frågade på engelska hur man avslutar agenten och fick svaret på svenska.

   **Stream replies i del 3.** Jag startade om agenten och bad den ge ett längre svar via OpenRouter. Svaret började visas i terminalen medan modellen fortfarande skrev och fortsatte att komma bit för bit. Sessionsloggen sparar hela svaret som ett meddelande när strömmen är klar. Båda testerna i del 2 gick också igenom med simulerade modellsvar efter ändringen.

   **Kompakt terminalvy i del 3.** Vid en läsning av `coding-harness/README.md` visades frågan under `Du`, anropet under `Verktyg`, filens första två förhandsrader under `Resultat` och svaret under `Agent`. Etiketterna skiljer sig åt även utan färg. Hela filinnehållet finns i sessionsloggen.

   **Ctrl+C-test i del 3.** I övningsläget kördes `Testa avbrytning`. När svaret började strömma avbröts det med `Ctrl+C`. Texten som redan visats låg kvar och `Du >` kom tillbaka. En ny fråga om README-filen besvarades i samma session och sparades i samma JSONL-fil.

   **Miljöinformation i del 3.** Agenten lägger in dagens datum, operativsystemet och om arbetsmappen ligger i ett Git-repo i systemprompten. Jag frågade efter dagens datum och operativsystemet i terminalen. Agenten svarade med rätt datum och macOS utan att anropa ett verktyg. Sessionsloggens systemprompt innehöll `Date: 2026-12-04`, `Operating system: macOS` och `Inside a Git repository: yes`.

3. **Vad jag lärde mig.** Jag lärde mig att agenten skickar tillbaka verktygets felmeddelande till modellen, så att modellen kan förklara vad som gick fel och jag kan fortsätta i samma session.

## Part 1 – Trace one turn

- **README-filen gick att läsa.** I originalagentens terminal såg jag `read`-anropet och svaret att man avslutar med `Ctrl+D`. Efter `Ctrl+D` såg jag hela konversationen i `conversation.json` med rollerna `system` (systemprompt), `user` (min fråga), `assistant` (verktygsanrop), `user` (README-texten i `tool_result(...)`) och `assistant` (slutsvar). Agenten gjorde två modellanrop. Det andra innehöll även verktygsanropet och filinnehållet.
- **Den saknade filen fick originalagenten att avslutas.** Jag bad uttryckligen agenten att använda `read` på `docs/does-not-exist.md`. Terminalen visade `ENOENT` och processen avslutades före nästa modellanrop. Agentens `>` kom aldrig tillbaka. Konversationen från feltestet låg i minnet och gick förlorad när processen avslutades.

## Utdrag ur sessionsloggen

Feltestets verktygsanrop, återkoppling och svar visas här i förkortat format.

```text
assistant  tool: read({"path": "docs/does-not-exist.md"})
user       tool_result("Error: ENOENT: no such file or directory, open 'docs/does-not-exist.md'")
assistant  Filen `docs/does-not-exist.md` finns inte.
```

I systemprompten för testet av projektinstruktioner stod `Svara på svenska.`. Svaret på README-frågan var `För att avsluta agenten, tryck Ctrl+D vid >-prompten.`
