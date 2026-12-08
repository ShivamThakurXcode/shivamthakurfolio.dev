// Two agent features: Markdown on `Accept: text/markdown`, and a read-only MCP server at /mcp.
import { NodeHtmlMarkdown } from "https://esm.sh/node-html-markdown@1.3.0";

export const config = { path: "/*", excludedPath: ["/assets/*", "/.well-known/*"] };

export function toMarkdown(html, url) {
  const title = html.match(/<title>([\s\S]*?)<\/title>/i)?.[1].trim() ?? "";
  const at = html.indexOf('id="main-content"');
  const start = at < 0 ? 0 : html.lastIndexOf("<", at);
  const end = html.indexOf('<footer id="footer"', start);
  const body = html
    .slice(start, end < 0 ? undefined : end)
    .replace(/<(script|style|svg|noscript)\b[\s\S]*?<\/\1>/gi, "")
    .replace(/\b(href|src)="([^"]*)"/g, (m, attr, value) => {
      try { return `${attr}="${new URL(value, url).href}"`; } catch { return m; }
    });
  return `---\ntitle: ${JSON.stringify(title)}\nurl: ${url}\n---\n\n${NodeHtmlMarkdown.translate(body)}\n`;
}

const TOOLS = [
  ["search_site", "Search shivamthakur.me articles, courses, case studies, services and contact pages.", "query", "Words to search for"],
  ["get_page", "Read a page of shivamthakur.me as Markdown.", "path", "Site path, for example /services"],
].map(([name, description, param, hint]) => ({
  name,
  description,
  inputSchema: { type: "object", properties: { [param]: { type: "string", description: hint } }, required: [param] },
  annotations: { readOnlyHint: true },
}));

async function callTool(name, args, origin) {
  if (name === "search_site") {
    const words = String(args.query ?? "").toLowerCase().split(/\s+/).filter(Boolean);
    const index = await (await fetch(`${origin}/llms.txt`)).text();
    const hits = index.split("\n")
      .filter((line) => line.startsWith("- ["))
      .map((line) => [words.filter((w) => line.toLowerCase().includes(w)).length, line])
      .filter(([score]) => score)
      .sort((a, b) => b[0] - a[0])
      .slice(0, 10);
    return hits.map(([, line]) => line).join("\n") || "No matching pages.";
  }
  const url = new URL(String(args.path ?? "/"), origin);
  if (url.origin !== origin) throw new Error("Only pages of this site can be read.");
  const res = await fetch(url, { redirect: "manual" });
  if (!res.ok) throw new Error(`Page not available (HTTP ${res.status}).`);
  const type = res.headers.get("content-type") ?? "";
  if (type.includes("text/html")) return toMarkdown(await res.text(), url.href);
  if (type.startsWith("text/")) return res.text();
  throw new Error("Not a text page.");
}

const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "POST, OPTIONS",
  "access-control-allow-headers": "content-type, accept, mcp-protocol-version, mcp-session-id",
};
const VERSIONS = ["2025-03-26", "2025-06-18", "2025-11-25"];

// Stateless Streamable HTTP: one JSON-RPC message per POST, no sessions, no SSE.
async function mcp(request, origin) {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
  if (request.method !== "POST") return new Response("MCP endpoint: send POST.", { status: 405, headers: { ...CORS, allow: "POST" } });

  const reply = (body) => Response.json({ jsonrpc: "2.0", ...body }, { headers: CORS });
  let msg;
  try { msg = await request.json(); } catch { return reply({ id: null, error: { code: -32700, message: "Parse error" } }); }
  if (typeof msg?.method !== "string") return reply({ id: null, error: { code: -32600, message: "Invalid request" } });
  const { id, method, params = {} } = msg;
  if (id === undefined) return new Response(null, { status: 202, headers: CORS });

  if (method === "initialize") {
    return reply({ id, result: {
      protocolVersion: VERSIONS.includes(params?.protocolVersion) ? params.protocolVersion : VERSIONS.at(-1),
      capabilities: { tools: {} },
      serverInfo: { name: "me.shivamthakur/site", version: "1.0.0" },
    } });
  }
  if (method === "ping") return reply({ id, result: {} });
  if (method === "tools/list") return reply({ id, result: { tools: TOOLS } });
  if (method === "tools/call") {
    if (!TOOLS.some((t) => t.name === params?.name)) return reply({ id, error: { code: -32602, message: "Unknown tool" } });
    try {
      return reply({ id, result: { content: [{ type: "text", text: await callTool(params.name, params.arguments ?? {}, origin) }] } });
    } catch (e) {
      return reply({ id, result: { content: [{ type: "text", text: e.message }], isError: true } });
    }
  }
  return reply({ id, error: { code: -32601, message: "Method not found" } });
}

export default async (request, context) => {
  const url = new URL(request.url);
  if (url.pathname === "/mcp") return mcp(request, url.origin);

  if (!["GET", "HEAD"].includes(request.method) || !request.headers.get("accept")?.includes("text/markdown")) return;
  const res = await context.next();
  if (!res.ok || !res.headers.get("content-type")?.includes("text/html")) return res;

  const headers = new Headers(res.headers);
  for (const h of ["content-length", "content-encoding", "etag"]) headers.delete(h);
  headers.set("content-type", "text/markdown; charset=utf-8");
  headers.set("vary", "Accept");
  return new Response(toMarkdown(await res.text(), url.href), { headers });
};
