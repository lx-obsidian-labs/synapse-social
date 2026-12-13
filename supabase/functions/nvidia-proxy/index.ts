// Supabase Edge Function: nvidia-proxy
// Authenticated, bounded NVIDIA NIM proxy. Requires a Supabase user access JWT.
// Deploy with JWT verification enabled (the default):
//   supabase functions deploy nvidia-proxy
//   supabase secrets set NVIDIA_API_KEY=nvapi-...
//   supabase secrets set SUPABASE_SERVICE_ROLE_KEY=...
//   supabase secrets set ALLOWED_ORIGINS=https://lxobsidianportal.co.za,https://www.lxobsidianportal.co.za

const NVIDIA_API_URL = "https://integrate.api.nvidia.com/v1/chat/completions";
const MAX_BODY_BYTES = 64 * 1024;
const MAX_MESSAGES = 40;
const MAX_OUTPUT_TOKENS = 4096;
const ALLOWED_MODELS = new Set([
  "nvidia/nemotron-3.5-bolt-e4b",
  "nvidia/nemotron-3.5-lightning-30b-a3b",
  "nvidia/nemotron-3-nano-30b-a3b",
  "nvidia/nemotron-3-ultra-550b-a55b",
  "nvidia/nemotron-3.5-super-vl-120b-a12b",
]);

const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
const anonKey = Deno.env.get("SUPABASE_ANON_KEY") || Deno.env.get("SUPABASE_ANON_PUBLIC_KEY") || "";
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const allowedOrigins = new Set(
  (Deno.env.get("ALLOWED_ORIGINS") || "")
    .split(",").map((value) => value.trim()).filter(Boolean),
);

function corsHeaders(origin: string | null): Headers {
  const headers = new Headers({
    "Vary": "Origin",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
    "Access-Control-Max-Age": "600",
  });
  if (origin && allowedOrigins.has(origin)) headers.set("Access-Control-Allow-Origin", origin);
  return headers;
}

function json(status: number, body: Record<string, unknown>, headers: Headers): Response {
  headers.set("Content-Type", "application/json; charset=utf-8");
  headers.set("Cache-Control", "no-store");
  return new Response(JSON.stringify(body), { status, headers });
}

function boundedNumber(value: unknown, fallback: number, min: number, max: number): number | null {
  if (value === undefined || value === null) return fallback;
  if (typeof value !== "number" || !Number.isFinite(value) || value < min || value > max) return null;
  return value;
}

async function authenticate(token: string): Promise<string | null> {
  if (!supabaseUrl || !anonKey) throw new Error("Supabase auth configuration is missing.");
  const response = await fetch(`${supabaseUrl}/auth/v1/user`, {
    headers: { apikey: anonKey, Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) return null;
  const user = await response.json().catch(() => null);
  return typeof user?.id === "string" ? user.id : null;
}

async function consumeQuota(userId: string): Promise<boolean> {
  if (!supabaseUrl || !serviceRoleKey) throw new Error("Proxy quota service is not configured.");
  const response = await fetch(`${supabaseUrl}/rest/v1/rpc/consume_nvidia_proxy_quota`, {
    method: "POST",
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ p_user_id: userId }),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error("Proxy quota check failed.");
  return response.json() === true;
}

function validatePayload(value: unknown): { ok: true; body: Record<string, unknown> } | { ok: false; error: string } {
  if (!value || typeof value !== "object" || Array.isArray(value)) return { ok: false, error: "Request body must be a JSON object." };
  const input = value as Record<string, unknown>;
  const allowedKeys = new Set(["model", "messages", "max_tokens", "temperature", "top_p", "stream", "chat_template_kwargs", "reasoning_budget"]);
  if (Object.keys(input).some((key) => !allowedKeys.has(key))) return { ok: false, error: "Unsupported request parameter." };
  if (typeof input.model !== "string" || !ALLOWED_MODELS.has(input.model)) return { ok: false, error: "Model is not enabled for this proxy." };
  if (!Array.isArray(input.messages) || input.messages.length < 1 || input.messages.length > MAX_MESSAGES) return { ok: false, error: "Messages must contain between 1 and 40 entries." };
  for (const message of input.messages) {
    if (!message || typeof message !== "object" || Array.isArray(message)) return { ok: false, error: "Invalid message entry." };
    const item = message as Record<string, unknown>;
    if (!["system", "user", "assistant"].includes(String(item.role))) return { ok: false, error: "Unsupported message role." };
    if (typeof item.content !== "string" && !Array.isArray(item.content)) return { ok: false, error: "Invalid message content." };
  }
  const maxTokens = boundedNumber(input.max_tokens, 2048, 1, MAX_OUTPUT_TOKENS);
  const temperature = boundedNumber(input.temperature, 0.2, 0, 2);
  const topP = boundedNumber(input.top_p, 0.9, 0, 1);
  if (maxTokens === null || temperature === null || topP === null) return { ok: false, error: "Generation parameters exceed allowed bounds." };
  if (input.stream !== undefined && typeof input.stream !== "boolean") return { ok: false, error: "stream must be a boolean." };
  const body: Record<string, unknown> = {
    model: input.model,
    messages: input.messages,
    max_tokens: maxTokens,
    temperature,
    top_p: topP,
    stream: input.stream === true,
  };
  if (input.chat_template_kwargs !== undefined) {
    if (input.model !== "nvidia/nemotron-3-ultra-550b-a55b" || !input.chat_template_kwargs || typeof input.chat_template_kwargs !== "object" || Array.isArray(input.chat_template_kwargs)) {
      return { ok: false, error: "Unsupported model-specific parameters." };
    }
    const settings = input.chat_template_kwargs as Record<string, unknown>;
    if (Object.keys(settings).some((key) => key !== "enable_thinking") || settings.enable_thinking !== true) return { ok: false, error: "Unsupported thinking configuration." };
    body.chat_template_kwargs = { enable_thinking: true };
  }
  if (input.reasoning_budget !== undefined) {
    const budget = boundedNumber(input.reasoning_budget, 1024, 1, 2048);
    if (input.model !== "nvidia/nemotron-3-ultra-550b-a55b" || budget === null) return { ok: false, error: "Invalid reasoning budget." };
    body.reasoning_budget = budget;
  }
  return { ok: true, body };
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("Origin");
  const headers = corsHeaders(origin);

  if (req.method === "OPTIONS") {
    if (origin && !allowedOrigins.has(origin)) return json(403, { error: "Origin not allowed." }, headers);
    return new Response(null, { status: 204, headers });
  }
  if (origin && !allowedOrigins.has(origin)) return json(403, { error: "Origin not allowed." }, headers);
  if (req.method !== "POST") {
    headers.set("Allow", "POST, OPTIONS");
    return json(405, { error: "Method not allowed." }, headers);
  }

  const auth = req.headers.get("Authorization") || "";
  const tokenMatch = auth.match(/^Bearer\s+([A-Za-z0-9._~-]+)$/);
  if (!tokenMatch) return json(401, { error: "A valid signed-in Synapse session is required." }, headers);

  let userId: string | null;
  try {
    userId = await authenticate(tokenMatch[1]);
  } catch {
    return json(503, { error: "Authentication service unavailable." }, headers);
  }
  if (!userId) return json(401, { error: "Session is invalid or expired. Sign in again." }, headers);

  const apiKey = Deno.env.get("NVIDIA_API_KEY");
  if (!apiKey) return json(503, { error: "AI provider is not configured." }, headers);

  const declaredLength = Number(req.headers.get("Content-Length") || "0");
  if (declaredLength > MAX_BODY_BYTES) return json(413, { error: "Request exceeds the 64 KB limit." }, headers);
  const raw = await req.text();
  if (new TextEncoder().encode(raw).byteLength > MAX_BODY_BYTES) return json(413, { error: "Request exceeds the 64 KB limit." }, headers);

  let input: unknown;
  try { input = JSON.parse(raw); } catch { return json(400, { error: "Invalid JSON body." }, headers); }
  const validated = validatePayload(input);
  if (!validated.ok) return json(400, { error: validated.error }, headers);

  try {
    if (!await consumeQuota(userId)) {
      headers.set("Retry-After", "60");
      return json(429, { error: "Usage limit reached. Please wait before trying again." }, headers);
    }
  } catch {
    // Fail closed: never spend the shared provider key if quota enforcement is down.
    return json(503, { error: "Usage controls are temporarily unavailable." }, headers);
  }

  let upstream: Response;
  try {
    upstream = await fetch(NVIDIA_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
      body: JSON.stringify(validated.body),
      signal: AbortSignal.timeout(180_000),
    });
  } catch {
    return json(502, { error: "AI provider is temporarily unreachable." }, headers);
  }

  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Referrer-Policy", "no-referrer");
  const contentType = upstream.headers.get("Content-Type");
  if (contentType) headers.set("Content-Type", contentType);
  if (upstream.status === 429) headers.set("Retry-After", upstream.headers.get("Retry-After") || "60");
  return new Response(upstream.body, { status: upstream.status, headers });
});
