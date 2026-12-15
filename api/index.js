import app from "../server/app.js";

export default function apiHandler(req, res) {
  const requestUrl = new URL(req.url || "/", "http://localhost");
  const apiPath = requestUrl.searchParams.get("__vercel_route");
  if (!apiPath || apiPath.startsWith("/") || apiPath.split("/").includes("..")) {
    return res.status(404).json({ error: "API route not found." });
  }

  requestUrl.searchParams.delete("__vercel_route");
  req.url = `/api/${apiPath}${requestUrl.search}`;
  return app(req, res);
}
