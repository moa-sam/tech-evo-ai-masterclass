// Övningsläge: förbestämda svar, inga API-anrop och ingen riktig nyckel.
// Startagentens loop och filverktyg körs precis som vanligt.
import { setTimeout as wait } from "node:timers/promises";

process.env.OPENROUTER_API_KEY = "offline-demo-not-a-real-key";

console.log("ÖVNINGSLÄGE: simulerade modellsvar. Inga nätverksanrop görs.");
console.log("Skriv: Läs coding-harness/README.md och berätta hur jag avslutar agenten.");

let requestCount = 0;
globalThis.fetch = async (_url, options) => {
  const { messages } = JSON.parse(options.body);
  const latest = messages.at(-1).content;
  const slowReply = latest.toLowerCase() === "testa avbrytning";
  let content;
  if (slowReply) {
    content = "[Simulerat svar] Det här svaret kommer långsamt, så att du hinner trycka Ctrl+C medan texten fortfarande strömmar.";
  } else if (latest.startsWith("tool_result(")) {
    const result = JSON.parse(latest.slice("tool_result(".length, -1));
    if (result.startsWith("Error:")) {
      content = result.includes("ENOENT")
        ? "[Simulerat svar] Filen finns inte. Felet kom tillbaka som verktygsresultat och agenten kan fortsätta."
        : `[Simulerat svar] Verktygsanropet misslyckades: ${result}`;
    } else {
      content = "[Simulerat svar] Du avslutar agenten genom att trycka Ctrl+D vid >-prompten.";
    }
  } else if (latest.toLowerCase().includes("okänt verktyg")) {
    content = 'tool: missing_tool({})';
  } else if (latest.toLowerCase().includes("ogiltig json")) {
    content = 'tool: read({"path":})';
  } else if (latest.includes("docs/does-not-exist.md")) {
    content = 'tool: read({"path":"docs/does-not-exist.md"})';
  } else if (latest.includes("coding-harness/README.md")) {
    content = 'tool: read({"path":"coding-harness/README.md"})';
  } else {
    content = "[Simulerat svar] Övningen stöder läsning av coding-harness/README.md eller docs/does-not-exist.md, samt Testa okänt verktyg och Testa ogiltig JSON. Ingen riktig modell är ansluten.";
  }
  requestCount += 1;
  console.log(`[Simulerat modellanrop ${requestCount}: ${messages.length} meddelanden skickas]`);
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      if (slowReply) await wait(800, undefined, { signal: options.signal });
      const midpoint = Math.ceil(content.length / 2);
      for (const piece of [content.slice(0, midpoint), content.slice(midpoint)]) {
        const chunk = { choices: [{ delta: { content: piece } }] };
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(chunk)}\n\n`));
        await wait(slowReply ? 3000 : 150, undefined, { signal: options.signal });
      }
      controller.enqueue(encoder.encode("data: [DONE]\n\n"));
      controller.close();
    },
  });
  return new Response(stream, { headers: { "content-type": "text/event-stream" } });
};

await import("./src/loop.ts");
