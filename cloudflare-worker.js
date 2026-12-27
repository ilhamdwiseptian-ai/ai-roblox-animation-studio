// Cloudflare Worker: Gemini 3.8 multi-speaker TTS proxy.
// Add GEMINI_API_KEY as a Worker Secret. Never put the key in the website.
const MODEL = "gemini-3.8-flash-tts";
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Content-Type": "application/json"
};
function json(data, status=200) {
  return new Response(JSON.stringify(data), { status, headers: cors });
}
export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") return new Response(null, { headers: cors });
    if (request.method !== "POST") return json({ error: "Gunakan POST." }, 405);
    if (!env.GEMINI_API_KEY) return json({ error: "Secret GEMINI_API_KEY belum dipasang di Cloudflare Worker." }, 500);
    try {
      const body = await request.json();
      const lines = Array.isArray(body.lines) ? body.lines : [];
      if (!lines.length) return json({ error: "Belum ada dialog/teks untuk dibacakan." }, 400);
      if (lines.length > 40) return json({ error: "Maksimal 40 baris per proses." }, 400);
      const clean = lines.map(x => ({
        speaker: x.speaker === "Narrator" ? "Narrator" : "Actor",
        text: String(x.text || "").trim().slice(0, 900),
        style: String(x.style || "").slice(0, 180)
      })).filter(x => x.text);
      if (!clean.length) return json({ error: "Teks kosong." }, 400);
      const content = clean.map(x => ({
        type: "text",
        text: x.text,
        annotations: [{
          type: "speech_metadata",
          speaker: x.speaker,
          style: x.style || (x.speaker === "Narrator"
            ? "Natural Indonesian cinematic storyteller, warm expressive voice, clear diction, emotionally nuanced, measured pace."
            : "Natural Indonesian young adult character, conversational and expressive, lively but believable, clear diction.")
        }]
      }));
      const payload = {
        model: MODEL,
        input: [{ type: "user_input", content }],
        response_format: { type: "audio" },
        generation_config: {
          speech_config: {
            speakers: [
              { speaker: "Narrator", voice: "Kore" },
              { speaker: "Actor", voice: "Puck" }
            ]
          }
        }
      };
      const api = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
        body: JSON.stringify(payload)
      });
      const result = await api.json();
      if (!api.ok) return json({ error: result.error?.message || "Gemini TTS gagal. Periksa API key, kuota, dan akses model." }, api.status);
      const audio = result.steps?.flatMap(s => s.type === "model_output" ? (s.content || []) : [])
        .find(item => item.type === "audio" && item.data);
      if (!audio?.data) return json({ error: "Gemini tidak mengembalikan audio.", status: result.status || null }, 502);
      return json({ audioBase64: audio.data, mimeType: audio.mime_type || "audio/wav", model: MODEL });
    } catch (e) {
      return json({ error: e?.message || "Kesalahan Worker." }, 500);
    }
  }
};