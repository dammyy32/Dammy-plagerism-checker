import { getStore } from "@netlify/blobs";
// Copyleaks calls this when a scan finishes or fails.
export default async (req, ctx) => {
  const { status, id } = ctx.params;
  if (new URL(req.url).searchParams.get("k") !== process.env.WEBHOOK_SECRET) return new Response("Forbidden", { status: 403 });
  const store = getStore("scans");
  const body = await req.json().catch(() => ({}));
  if (status === "completed") {
    const r = body.results || {}, s = r.score || {};
    const sources = [...(r.internet || []), ...(r.database || []), ...(r.batch || [])]
      .map(x => ({ url: x.url || "", title: x.title || x.url || "Untitled source", matchedWords: x.matchedWords ?? x.identicalWords ?? 0 }))
      .sort((a, b) => b.matchedWords - a.matchedWords).slice(0, 15);
    await store.setJSON(id, { status: "done", report: { totalWords: body.scannedDocument?.totalWords || 0,
      score: { identical: s.identicalWords || 0, minor: s.minorChangedWords || 0, related: s.relatedMeaningWords || 0, total: s.aggregatedScore || 0 }, sources } });
  } else if (status === "error") {
    await store.setJSON(id, { status: "error", message: body.error?.message || "The scan failed. Try a different file." });
  }
  return new Response("ok");
};
export const config = { path: "/api/webhook/:status/:id" };
