export async function postOpenRouter(
  endpoint: "chat/completions" | "responses",
  body: Record<string, unknown>,
  signal: AbortSignal,
): Promise<Response> {
  const apiKey = process.env.OPENROUTER_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("OPENROUTER_API_KEY saknas. Ange API-nyckeln i terminalen innan du startar agenten.");
  }

  const response = await fetch(`https://openrouter.ai/api/v1/${endpoint}`, {
    method: "POST",
    signal,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  const wrongContentType = body.stream === true && !response.headers.get("content-type")?.includes("text/event-stream");
  if (!response.ok || wrongContentType) {
    const data = await response.json().catch(() => undefined);
    const fallback = response.ok ? "Förväntade ett strömmande svar." : "Förfrågan misslyckades.";
    const message = data?.error?.message || (response.ok ? fallback : response.statusText || fallback);
    throw new Error(`OpenRouter (${response.status}): ${message}`);
  }
  return response;
}
