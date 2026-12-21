import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { ...corsHeaders, "Content-Type": "application/json", "Cache-Control": "no-store" },
});

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405);

  try {
    const payload = await request.json();
    const sessionKey = String(payload.sessionKey ?? "");
    const eventType = String(payload.eventType ?? "");
    const allowedTypes = new Set(["page_view", "click", "heartbeat", "session_end"]);
    if (!/^[0-9a-f-]{36}$/i.test(sessionKey) || !allowedTypes.has(eventType)) {
      return json({ error: "invalid_event" }, 400);
    }

    const seconds = Math.min(86400, Math.max(0, Number(payload.durationSeconds) || 0));
    const path = String(payload.pagePath ?? "/").slice(0, 180);
    const target = eventType === "click" ? String(payload.targetLabel ?? "link").slice(0, 100) : null;
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { persistSession: false } },
    );

    const { data: existing } = await supabase.from("portfolio_sessions")
      .select("country,region,city,report_sent")
      .eq("session_key", sessionKey).maybeSingle();
    const ip = request.headers.get("cf-connecting-ip")
      ?? request.headers.get("x-real-ip")
      ?? request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
    let geo: { country?: string; region?: string; city?: string } = {};
    if (!existing && ip && ip !== "127.0.0.1" && ip !== "::1") {
      try {
        const response = await fetch(`https://ipwho.is/${encodeURIComponent(ip)}?fields=success,country,region,city`, {
          signal: AbortSignal.timeout(1800),
        });
        if (response.ok) {
          const result = await response.json();
          if (result.success) geo = { country: result.country, region: result.region, city: result.city };
        }
      } catch { /* analytics continue if geo lookup is unavailable */ }
    }

    const { error: sessionError } = await supabase.from("portfolio_sessions").upsert({
      session_key: sessionKey,
      last_seen_at: new Date().toISOString(),
      duration_seconds: seconds,
      click_count: eventType === "click" ? Number(payload.clickCount) || 0 : Number(payload.clickCount) || 0,
      country: geo.country ?? existing?.country ?? null,
      region: geo.region ?? existing?.region ?? null,
      city: geo.city ?? existing?.city ?? null,
      page_path: path,
    }, { onConflict: "session_key" });
    if (sessionError) throw sessionError;

    const { error: eventError } = await supabase.from("portfolio_events").insert({
      session_key: sessionKey,
      event_type: eventType,
      target_label: target,
      page_path: path,
    });
    if (eventError) throw eventError;

    if (eventType === "session_end" && !existing?.report_sent && Deno.env.get("RESEND_API_KEY")) {
      const { data: claimed } = await supabase.from("portfolio_sessions")
        .update({ report_sent: true }).eq("session_key", sessionKey).eq("report_sent", false)
        .select("session_key").maybeSingle();
      if (!claimed) return json({ ok: true });
      const { data: session } = await supabase.from("portfolio_sessions")
        .select("started_at,duration_seconds,click_count,country,region,city")
        .eq("session_key", sessionKey).single();
      if (session) {
        const location = [session.city, session.region, session.country].filter(Boolean).join(", ") || "Indisponível";
        const reportResponse = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: { Authorization: `Bearer ${Deno.env.get("RESEND_API_KEY")}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            from: Deno.env.get("REPORT_FROM") ?? "Portfolio <onboarding@resend.dev>",
            to: ["jof_frota@hotmail.com"],
            subject: "Nova visita ao seu portfólio",
            text: `Nova visita ao portfólio\n\nData: ${new Date(session.started_at).toLocaleString("pt-BR", { timeZone: "America/Fortaleza" })}\nLocal aproximado: ${location}\nTempo na página: ${session.duration_seconds}s\nCliques: ${session.click_count}`,
          }),
        });
        if (!reportResponse.ok) console.error("Email report failed", await reportResponse.text());
      }
    }
    return json({ ok: true });
  } catch (error) {
    console.error("track-visit failed", error);
    return json({ error: "tracking_failed" }, 500);
  }
});
