interface SearchResult {
  url: string;
  title?: string;
  content?: string;
}

interface WebOutput {
  type: string;
  status?: string;
  error?: string;
  url?: string;
  title?: string;
  action?: { sources?: SearchResult[] };
  content?: string | Array<{ annotations?: Array<SearchResult & { type: string }> }>;
}

const searchTool = "openrouter:web_search";
const fetchTool = "openrouter:web_fetch";
const pageTextLimit = 8000;

async function runWebTool(
  type: typeof searchTool | typeof fetchTool,
  parameters: Record<string, string | number>,
  input: string,
  model: string,
  signal: AbortSignal,
) {
  const response = await fetch("https://openrouter.ai/api/v1/responses", {
    method: "POST",
    signal: AbortSignal.any([signal, AbortSignal.timeout(30_000)]),
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      input,
      tools: [{ type, parameters }],
      tool_choice: "required",
      max_tool_calls: 1,
      max_output_tokens: 1800,
      ...(type === searchTool ? { include: ["web_search_call.action.sources"] } : {}),
    }),
  });
  const data = await response.json().catch(() => undefined);
  if (!response.ok || data?.error) {
    throw new Error(`OpenRouter (${response.status}): ${data?.error?.message || response.statusText || "webbförfrågan misslyckades."}`);
  }

  const output: WebOutput[] = data?.output ?? [];
  const call = output.find(item => item.type === type && item.status === "completed");
  if (!call) {
    const failure = output.find(item => item.type === type)?.error;
    throw new Error(failure ?? "OpenRouter slutförde inget webbanrop.");
  }
  return { call, output };
}

export async function searchWeb(query: unknown, model: string, signal: AbortSignal): Promise<string> {
  if (typeof query !== "string" || !query.trim()) {
    throw new Error("Ange en sökfråga i query.");
  }
  const { call, output } = await runWebTool(searchTool,
    { engine: "exa", max_results: 5, max_characters: 600, max_uses: 1 },
    `Search the web once for this query: ${JSON.stringify(query.trim())}. Cite the search results.`,
    model, signal);

  const results = new Map<string, SearchResult>();
  for (const item of output) {
    if (item.type !== "message" || !Array.isArray(item.content)) continue;
    for (const part of item.content) {
      for (const citation of part.annotations ?? []) {
        if (citation.type === "url_citation" && citation.url) results.set(citation.url, citation);
      }
    }
  }
  for (const source of call.action?.sources ?? []) {
    if (!results.has(source.url)) results.set(source.url, source);
  }
  return JSON.stringify([...results.values()].slice(0, 5).map(({ url, title, content }) => ({
    title: title || url,
    url,
    snippet: content?.slice(0, 600) ?? "",
  })));
}

export async function fetchContent(url: unknown, model: string, signal: AbortSignal): Promise<string> {
  const address = typeof url === "string" ? URL.parse(url) : null;
  if (!address || !["http:", "https:"].includes(address.protocol) || address.username || address.password) {
    throw new Error("Ange en http- eller https-adress utan användaruppgifter.");
  }
  const { call } = await runWebTool(fetchTool,
    { engine: "openrouter", max_uses: 1, max_content_tokens: 3500 },
    `Fetch this exact URL once: ${JSON.stringify(address.href)}.`, model, signal);
  if (!call.url || typeof call.content !== "string" || !call.content.trim()) {
    throw new Error("Webbsidan gav ingen läsbar text.");
  }
  const content = call.content.trim();
  return [`Källa: ${call.url}`, call.title, content.slice(0, pageTextLimit),
    content.length > pageTextLimit ? "[Texten har förkortats.]" : "",
  ].filter(Boolean).join("\n");
}
