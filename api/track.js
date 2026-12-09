// First-party inquiry counters (free, no third-party tracking).
// POST /api/track {ev} increments an in-memory aggregate and emits a
// structured log line (Vercel logs are the durable record; export them
// for weekly reporting). GET /api/track returns the current aggregate.
// Events: cta_click, copy_id, card_click (+ per-SKU variants cta:<SKU>).
const counts = globalThis.__ptCounts || (globalThis.__ptCounts = {});
const ALLOW = /^(cta_click|copy_id|card_click|template_copy|pageview)(:[A-Za-z0-9-]+)?$/;

module.exports = (req, res) => {
  res.setHeader("cache-control", "no-store");
  if (req.method === "GET") {
    const cta = counts.cta_click || 0;
    const copy = counts.copy_id || 0;
    return res.status(200).json({
      ok: true,
      counts,
      copy_rate: cta > 0 ? Math.round((copy / cta) * 1000) / 10 : null,
      note: "In-memory aggregate per warm instance; durable record = structured pt_track log lines."
    });
  }
  if (req.method !== "POST") return res.status(405).json({ ok: false, error: "method" });
  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const ev = String((body && body.ev) || "");
  if (!ALLOW.test(ev)) return res.status(400).json({ ok: false, error: "bad ev" });
  counts[ev] = (counts[ev] || 0) + 1;
  console.log(JSON.stringify({ pt_track: ev, ts: new Date().toISOString(), total: counts[ev] }));
  return res.status(200).json({ ok: true, ev, total: counts[ev] });
};
