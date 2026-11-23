// Thumbnails for the AI engineering series (blog posts 33-40). build.mjs calls register(ART, POSTS).
import { icon, sparkle, check } from "../service-art/lib.mjs";
import { C, TITLE, MONO, t, box, pill, codeCard, arrow } from "./kit.mjs";

const node = (x, y, w, h, ic, label, { hi = false, sub = "" } = {}) => `${box(x, y, w, h, { r: 20, stroke: hi ? C.g : C.line, sw: hi ? 3 : 2 })}
<circle cx="${x + w / 2}" cy="${y + 40}" r="24" fill="${hi ? C.g : C.gt}"/>${icon(ic, x + w / 2, y + 40, { s: 0.62, col: hi ? C.ink : C.g2 })}
${t(x + w / 2, y + h - 30 - (sub ? 14 : 0), label, { size: 17, weight: 800, anchor: "middle" })}${sub ? t(x + w / 2, y + h - 16, sub, { size: 13, fill: C.sub, anchor: "middle", weight: 600 }) : ""}`;
const row = (y, items, { w = 130, h = 112, gap = 26, x0 = 720, arrows = true } = {}) => items.map(([ic, l, o], i) => node(x0 + i * (w + gap), y, w, h, ic, l, o)).join("") +
  (arrows ? items.slice(1).map((_, i) => arrow(`M${x0 + i * (w + gap) + w + 3} ${y + h / 2} H${x0 + (i + 1) * (w + gap) - 5}`, { w: 3 })).join("") : "");

const ART = {
  "what-is-rag-in-ai-complete-guide-architecture": () => `
${t(720, 108, "INGEST (offline)", { size: 15, fill: C.sub, weight: 800 })}
${row(124, [["doc", "Documents"], ["layers", "Chunks"], ["chart", "Embeddings"], ["db", "Vector DB", { hi: true }]])}
${t(1320, 330, "ANSWER (per question)", { size: 15, fill: C.sub, weight: 800, anchor: "end" })}
${row(346, [["chat", "Question"], ["search", "Retrieve"], ["layers", "Top-k"], ["gear", "LLM", { hi: true }]])}
${arrow("M1285 242 V300 H785 V342", { dash: "8 8", w: 3 })}
${box(720, 500, 600, 190, { r: 24 })}
${sparkle(760, 546, 0.7)}${t(790, 552, "Grounded answer", { size: 22, weight: 800 })}
<rect x="752" y="580" width="480" height="12" rx="6" fill="#E9E9E9"/><rect x="752" y="606" width="400" height="12" rx="6" fill="#E9E9E9"/>
${pill(752, 636, "[refunds]", { size: 16, h: 34, pad: 14, font: MONO }).svg}${pill(872, 636, "[policy]", { size: 16, h: 34, pad: 14, font: MONO }).svg}${t(1000, 660, "cited sources", { size: 15, fill: C.sub, weight: 600 })}`,

  "ai-agents-vs-ai-chatbots-whats-the-difference": () => `
${box(720, 96, 600, 190, { r: 24 })}${t(750, 142, "Chatbot", { size: 26, weight: 800, font: TITLE })}${pill(1170, 118, "1 call", { size: 16, h: 34, pad: 16 }).svg}
${row(160, [["chat", "Message"], ["gear", "LLM"], ["doc", "Reply"]], { w: 140, h: 110, gap: 55, x0: 755 })}
${box(720, 326, 600, 380, { r: 24, stroke: C.g, sw: 3 })}${t(750, 372, "AI agent", { size: 26, weight: 800, font: TITLE })}${pill(1130, 348, "loop + tools", { size: 16, h: 34, pad: 16 }).svg}
<circle cx="1020" cy="545" r="95" fill="none" stroke="${C.g}" stroke-width="3" stroke-dasharray="10 10"/>
${node(945, 388, 150, 112, "gear", "LLM decides", { hi: true })}${node(770, 570, 140, 100, "plug", "Tool call")}${node(1130, 570, 140, 100, "search", "Observe")}
${arrow("M960 500 C900 520 880 540 850 566", { w: 3 })}${arrow("M914 620 H1126", { w: 3 })}${arrow("M1200 566 C1200 520 1160 500 1100 470", { w: 3 })}
${pill(1196, 400, "STOP", { fill: C.ink, color: C.g, size: 16, h: 34, pad: 16 }).svg}`,

  "how-to-build-an-ai-agent-using-nodejs": () => `
${codeCard(720, 96, 600, 270, [
    [["for", "k"], [" (let step = 1; step <= ", "p"], ["MAX", "n"], ["; step++) {", "p"]],
    [["  const ", "p"], ["res", "f"], [" = ", "p"], ["await", "k"], [" openai.responses", "p"]],
    [["    .", "p"], ["create", "f"], ["({ model, input, tools });", "p"]],
    [["  const ", "p"], ["calls", "f"], [" = res.output.filter(...)", "p"]],
    [["  if", "k"], [" (!calls.length) ", "p"], ["return", "k"], [" res.output_text;", "p"]],
    [["  for", "k"], [" (const c of calls) {", "p"]],
    [["    ", "p"], ["await", "k"], [" runTool(c); ", "p"], ["// validate + approve", "c"]],
  ], { file: "agent.mjs", lh: 28, size: 18 })}
${row(410, [["gear", "Model", { hi: true }], ["plug", "Tool"], ["doc", "Result"]], { w: 170, h: 120, gap: 45 })}
${pill(720, 580, "max 8 steps", { size: 17, h: 38, pad: 18 }).svg}${pill(880, 580, "approval gate", { fill: C.ink, color: C.g, size: 17, h: 38, pad: 18 }).svg}${pill(1070, 580, "timeouts", { size: 17, h: 38, pad: 18 }).svg}
${t(720, 660, "The model proposes. Your code validates,", { size: 19, fill: C.sub, weight: 600 })}${t(720, 688, "authorizes and executes.", { size: 19, fill: C.sub, weight: 600 })}`,

  "vector-databases-explained-how-ai-search-works": () => {
    const pts = [[790, 190], [830, 150], [860, 220], [905, 175], [815, 250], [1120, 230], [1170, 190], [1210, 260], [1150, 300], [1250, 200], [900, 420], [950, 470], [1000, 430], [870, 500], [1040, 500], [1180, 440], [1250, 510], [1120, 520]];
    return `${box(720, 96, 600, 470, { r: 24 })}
${pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#C9C9C9"/>`).join("")}
${[[1000, 330], [1050, 375], [980, 385], [1075, 320], [1020, 290]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="${C.g2}"/>`).join("")}
<circle cx="1030" cy="345" r="86" fill="none" stroke="${C.g}" stroke-width="3" stroke-dasharray="9 9"/>
<circle cx="1030" cy="345" r="13" fill="${C.ink}" stroke="#fff" stroke-width="4"/>${t(1030, 462, "query", { size: 16, fill: C.ink, anchor: "middle", weight: 800 })}
${pill(752, 126, "nearest neighbours", { size: 16, h: 34, pad: 14 }).svg}
${["cosine <=>", "HNSW", "pgvector"].map((s, i) => pill(720 + [0, 200, 320][i], 610, s, { size: 18, h: 42, pad: 20, font: MONO, fill: i === 1 ? C.ink : C.gt, color: i === 1 ? C.g : C.g2 }).svg).join("")}`;
  },

  "how-to-build-an-ai-powered-search-system": () => `
${row(110, [["search", "Keyword", { sub: "full-text" }], ["chart", "Vector", { sub: "pgvector" }]], { w: 200, h: 130, gap: 60, arrows: false })}
${arrow("M820 244 V296", { w: 3 })}${arrow("M1080 244 V296", { w: 3 })}
${box(720, 300, 600, 90, { r: 22, stroke: C.g, sw: 3 })}${t(1020, 338, "Rank fusion (RRF)", { size: 24, weight: 800, anchor: "middle", font: TITLE })}${t(1020, 366, "score = sum of 1 / (60 + rank)", { size: 16, fill: C.sub, anchor: "middle", font: MONO, weight: 500 })}
${box(720, 430, 600, 270, { r: 24 })}${t(752, 474, "Results", { size: 22, weight: 800 })}${pill(1180, 450, "reranked", { size: 15, h: 32, pad: 14 }).svg}
${[0, 1, 2].map((i) => `<rect x="752" y="${500 + i * 62}" width="536" height="48" rx="14" fill="#F4F4F4"/><circle cx="780" cy="${524 + i * 62}" r="11" fill="${i === 0 ? C.g : "#D6D6D6"}"/>${t(804, 531 + i * 62, ["Troubleshooting email delivery", "Error E4021: invoice send failed", "Billing and invoices overview"][i], { size: 18, weight: 600 })}`).join("")}`,

  "what-is-mcp-in-ai-model-context-protocol-explained": () => `
${node(720, 270, 150, 140, "chat", "Host app", { hi: true, sub: "LLM + UI" })}
${[0, 1].map((i) => node(920, 190 + i * 190, 130, 110, "plug", `Client ${"AB"[i]}`)).join("")}
${[["doc", "Files"], ["bell", "Issues"], ["db", "Database"]].map(([ic, l], i) => node(1130, 100 + i * 190, 190, 120, ic, `${l} server`, { sub: "tools · resources · prompts" })).join("")}
${arrow("M872 340 L918 270", { w: 3 })}${arrow("M872 340 L918 420", { w: 3 })}
${arrow("M1052 245 L1126 160", { w: 3 })}${arrow("M1052 245 L1126 345", { w: 3 })}${arrow("M1052 435 L1126 535", { w: 3 })}
${t(720, 664, "JSON-RPC 2.0", { size: 18, fill: C.sub, weight: 700 })}
${pill(920, 640, "stdio", { size: 17, h: 38, pad: 20, font: MONO }).svg}${pill(1010, 640, "Streamable HTTP", { size: 17, h: 38, pad: 20, font: MONO, fill: C.ink, color: C.g }).svg}`,

  "how-to-integrate-openai-apis-into-a-saas-application": () => `
${node(720, 130, 130, 120, "phone", "Browser", { sub: "no API key" })}
${box(890, 96, 260, 330, { r: 24, stroke: C.g, sw: 3 })}${t(1020, 138, "Your API", { size: 24, weight: 800, anchor: "middle", font: TITLE })}
${["Auth + tenant", "Quota", "Moderation"].map((s, i) => pill(920, 164 + i * 58, s, { size: 17, h: 42, pad: 20, fill: i === 1 ? C.ink : C.gt, color: i === 1 ? C.g : C.g2 }).svg).join("")}
${pill(920, 350, "AI service layer", { size: 17, h: 42, pad: 20, font: MONO }).svg}
${node(1190, 130, 130, 120, "cloud", "LLM API", { hi: true })}
${arrow("M852 190 H886", { w: 3 })}${arrow("M1152 190 H1186", { w: 3 })}
${box(720, 470, 600, 230, { r: 24 })}${t(752, 514, "Usage per tenant", { size: 21, weight: 800 })}${pill(1130, 490, "tokens · cost", { size: 15, h: 32, pad: 14 }).svg}
${[110, 170, 90, 200, 140, 60].map((h, i) => `<rect x="${760 + i * 88}" y="${670 - h * 0.8}" width="52" height="${h * 0.8}" rx="10" fill="${i === 3 ? C.g : C.gt}"/>`).join("")}`,

  "rag-vs-fine-tuning-which-approach-should-developers-choose": () => `
${box(720, 96, 290, 360, { r: 24 })}<circle cx="765" cy="148" r="26" fill="${C.gt}"/>${icon("search", 765, 148, { s: 0.7, col: C.g2 })}${t(805, 156, "RAG", { size: 28, weight: 800, font: TITLE })}
${t(746, 214, "Adds knowledge", { size: 19, weight: 700 })}${t(746, 240, "at query time", { size: 19, weight: 700 })}
${["fresh data", "citations", "per-user access"].map((s, i) => pill(746, 276 + i * 54, s, { size: 16, h: 38, pad: 16 }).svg).join("")}
${box(1030, 96, 290, 360, { r: 24, stroke: C.g, sw: 3 })}<circle cx="1075" cy="148" r="26" fill="${C.g}"/>${icon("gear", 1075, 148, { s: 0.7, col: C.ink })}${t(1115, 156, "Fine-tune", { size: 28, weight: 800, font: TITLE })}
${t(1056, 214, "Changes behaviour", { size: 19, weight: 700 })}${t(1056, 240, "through training", { size: 19, weight: 700 })}
${["format", "tone", "narrow skill"].map((s, i) => pill(1056, 276 + i * 54, s, { size: 16, h: 38, pad: 16, fill: C.ink, color: C.g }).svg).join("")}
${arrow("M865 462 V530", { w: 3 })}${arrow("M1175 462 V530", { w: 3 })}
${box(720, 540, 600, 150, { r: 24, stroke: C.g, sw: 3 })}<circle cx="780" cy="615" r="30" fill="${C.g}"/>${check(780, 615, 0.9)}
${t(830, 606, "Measure first", { size: 26, weight: 800, font: TITLE })}${t(830, 638, "Write evals, try prompting, then choose", { size: 18, fill: C.sub, weight: 600 })}`,
};

const NEW = [
  { slug: "what-is-rag-in-ai-complete-guide-architecture", chip: "AI Engineering", title: ["What is", "*RAG* in AI?"], sub: ["Architecture, pipeline", "and the mistakes to avoid"], read: 11 },
  { slug: "ai-agents-vs-ai-chatbots-whats-the-difference", chip: "AI Engineering", title: ["*Agents* vs", "*chatbots*"], sub: ["The loop, the tools and", "when you need each"], read: 10 },
  { slug: "how-to-build-an-ai-agent-using-nodejs", chip: "Node.js", title: ["Build an", "AI *agent*", "in Node.js"], sub: ["Tools, loop, limits", "and human approval"], read: 9 },
  { slug: "vector-databases-explained-how-ai-search-works", chip: "AI Engineering", title: ["*Vector*", "databases", "explained"], sub: ["Embeddings, HNSW, IVF", "and pgvector"], read: 10 },
  { slug: "how-to-build-an-ai-powered-search-system", chip: "AI Engineering", title: ["Build *AI*", "powered", "search"], sub: ["Keyword + vector hybrid", "with rank fusion"], read: 10 },
  { slug: "what-is-mcp-in-ai-model-context-protocol-explained", chip: "AI Engineering", title: ["What is", "*MCP* in AI?"], sub: ["Model Context Protocol,", "explained for developers"], read: 13 },
  { slug: "how-to-integrate-openai-apis-into-a-saas-application", chip: "AI Engineering", title: ["OpenAI in", "your *SaaS*"], sub: ["Streaming, quotas, cost", "control and security"], read: 12 },
  { slug: "rag-vs-fine-tuning-which-approach-should-developers-choose", chip: "AI Engineering", title: ["*RAG* vs", "*fine-tuning*"], sub: ["Which approach should", "developers choose?"], read: 11 },
];

export function register(artMap, posts) { Object.assign(artMap, ART); posts.push(...NEW); }
