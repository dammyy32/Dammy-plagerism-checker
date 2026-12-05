import { getStore } from "@netlify/blobs";
export default async (req) => {
  const id = new URL(req.url).searchParams.get("id") || "";
  if (!/^[\w-]{10,60}$/.test(id)) return Response.json({ status: "missing" }, { status: 400 });
  const rec = await getStore("scans").get(id, { type: "json" });
  return Response.json(rec || { status: "pending" });
};
export const config = { path: "/api/status" };
