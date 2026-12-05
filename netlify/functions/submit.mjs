import { getStore } from "@netlify/blobs";
const API = "https://api.copyleaks.com/v3", ID = "https://id.copyleaks.com/v3";
const json = (o, s = 200) => Response.json(o, { status: s });

// Sample report used until Copyleaks keys are added.
function demoReport(b64) {
  const w = Math.max(50, Math.round(b64.length * 0.75 / 6));
  const h = [...b64.slice(0, 200)].reduce((a, c) => a + c.charCodeAt(0), 0);
  const p = 8 + (h % 30), m = Math.round(w * p / 100);
  const src = [["https://en.wikipedia.org/wiki/Plagiarism", "Plagiarism (sample source)", .5],
    ["https://example.edu/writing-guide", "Academic writing guide (sample)", .3],
    ["https://example.com/blog/study-tips", "Study tips blog (sample)", .2]];
  return { status: "done", report: { totalWords: w,
    score: { identical: Math.round(m * .5), minor: Math.round(m * .3), related: Math.round(m * .2), total: p },
    sources: src.map(([url, title, f]) => ({ url, title, matchedWords: Math.round(m * f) })) } };
}

export default async (req) => {
  if (req.method !== "POST") return json({ error: "POST only" }, 405);
  const { base64, filename } = await req.json().catch(() => ({}));
  if (!base64 || !filename) return json({ error: "Add some text or a file first." }, 400);
  const store = getStore("scans");
  const { COPYLEAKS_EMAIL: email, COPYLEAKS_API_KEY: key, WEBHOOK_SECRET: secret, COPYLEAKS_SANDBOX } = process.env;

  if (!email || !key) {
    const id = "demo-" + crypto.randomUUID();
    await store.setJSON(id, demoReport(base64));
    return json({ id, demo: true });
  }
  if (!secret) return json({ error: "Server is missing WEBHOOK_SECRET." }, 500);

  const login = await fetch(`${ID}/account/login/api`, { method: "POST",
    headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, key }) });
  if (!login.ok) return json({ error: "Copyleaks login failed. Check the API credentials." }, 502);
  const { access_token } = await login.json();

  const id = crypto.randomUUID();
  const hook = `${new URL(req.url).origin}/api/webhook/{STATUS}/${id}?k=${encodeURIComponent(secret)}`;
  const res = await fetch(`${API}/scans/submit/file/${id}`, { method: "PUT",
    headers: { Authorization: `Bearer ${access_token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ base64, filename, properties: { sandbox: COPYLEAKS_SANDBOX === "true", webhooks: { status: hook } } }) });
  if (!res.ok) return json({ error: `Copyleaks rejected the file (code ${res.status}).` }, 502);
  await store.setJSON(id, { status: "pending" });
  return json({ id });
};
export const config = { path: "/api/submit" };
