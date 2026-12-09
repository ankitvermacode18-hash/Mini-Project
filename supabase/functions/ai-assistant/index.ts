const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers":
    "authorization, apikey, content-type, x-client-info",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

const toNum = (v: unknown) => {
  const n = Number(v);
  return v !== null && v !== "" && Number.isFinite(n) ? n : null;
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const groqApiKey = Deno.env.get("GROQ_API_KEY");
    const groqModel = Deno.env.get("GROQ_MODEL");
    if (!groqApiKey || !groqModel) {
      return json({ error: "AI is not configured" }, 500);
    }

    const body = await req.json();
    const message = body?.message;
    const categories: string[] = Array.isArray(body?.categories)
      ? body.categories.filter((c: unknown) => typeof c === "string")
      : [];

    if (typeof message !== "string" || !message.trim() || message.length > 200) {
      return json({ error: "Invalid message" }, 400);
    }

    const system = `Extract shopping search filters from the user's message. Reply with a JSON object only, with these keys: category (exactly one of: ${categories.join(", ")}, or null), minPrice (number in US dollars, or null), maxPrice (number in US dollars, or null), keyword (string, or null). Use null for anything not mentioned.`;

    const groqRes = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${groqApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: groqModel,
          temperature: 0,
          response_format: { type: "json_object" },
          messages: [
            { role: "system", content: system },
            { role: "user", content: message },
          ],
        }),
      },
    );

    if (!groqRes.ok) {
      console.error("Groq error:", groqRes.status, await groqRes.text());
      return json({ error: "AI processing failed" }, 502);
    }

    const data = await groqRes.json();
    const content = data?.choices?.[0]?.message?.content ?? "{}";

    let parsed: any = {};
    try {
      parsed = JSON.parse(content);
    } catch {
      const match = content.match(/\{[\s\S]*\}/);
      try {
        parsed = match ? JSON.parse(match[0]) : {};
      } catch {
        parsed = {};
      }
    }

    return json({
      category: categories.includes(parsed.category) ? parsed.category : null,
      minPrice: toNum(parsed.minPrice),
      maxPrice: toNum(parsed.maxPrice),
      keyword:
        typeof parsed.keyword === "string" && parsed.keyword.trim()
          ? parsed.keyword.trim()
          : null,
    });
  } catch (err) {
    console.error("ai-assistant error:", err);
    return json({ error: "AI processing failed" }, 500);
  }
});