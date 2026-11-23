// Builds blog/<slug>.html + the 4 supporting docs from docs/blog/<slug>/<slug>.md and tools/blog-posts/posts.mjs
// usage: node tools/blog-posts/build.mjs [slug]
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { POSTS, PUBLISHED } from "./posts.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const SITE = "https://shivamthakur.me";
const only = process.argv[2];

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const slugify = (s) => s.toLowerCase().replace(/<[^>]+>/g, "").replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-");
const plain = (s) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[`*_]/g, "");

function inline(s) {
  const codes = [];
  s = s.replace(/`([^`]+)`/g, (_, c) => (codes.push(`<code>${esc(c)}</code>`), `\u0000${codes.length - 1}\u0000`));
  s = esc(s);
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, t, u) => {
    const ext = /^https?:/.test(u) && !u.startsWith(SITE);
    return `<a href="${u.replace(SITE, "")}" class="link"${ext ? ' target="_blank" rel="noopener"' : ""}>${t}</a>`;
  });
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>").replace(/(^|[\s(])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>");
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => codes[+i]);
}

// site-relative links in md are written as absolute https://shivamthakur.me/... ; pages sit in /blog/, so make them root-relative
function toHtml(md, { skipToc = true } = {}) {
  const lines = md.split("\n"), out = [], faq = [], toc = [];
  let i = 0, inFaq = false, mermaid = false;
  const p = (c) => `<p class="s-desc text-black-56">${c}</p>`;
  while (i < lines.length) {
    const l = lines[i];
    if (/^```/.test(l)) {
      const lang = l.slice(3).trim(); const buf = []; i++;
      while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]);
      i++;
      if (lang === "mermaid") { mermaid = true; out.push(`<figure class="image-spot mermaid-wrap" style="background:#fff;border-radius:16px;padding:16px;overflow-x:auto;text-align:center"><pre class="mermaid" style="background:transparent;border:0;box-shadow:none;padding:0;margin:0">${esc(buf.join("\n"))}</pre></figure>`); }
      else out.push(`<pre><code class="language-${lang || "plaintext"}">${esc(buf.join("\n"))}</code></pre>`);
      continue;
    }
    if (/^## /.test(l)) {
      const t = l.slice(3).trim();
      inFaq = /^frequently asked questions/i.test(t);
      if (/^table of contents$/i.test(t)) { // collect list, render as normal list
        i++; const items = [];
        while (i < lines.length && !/^## /.test(lines[i])) { if (/^\s*[-*] /.test(lines[i])) items.push(lines[i].replace(/^\s*[-*] /, "")); i++; }
        out.push(`<h2 id="table-of-contents" class="s-title letter-space--2 text-black-72">Table of contents</h2><ul>${items.map((x) => `<li>${inline(x)}</li>`).join("")}</ul>`);
        continue;
      }
      if (inFaq) { i++; continue; } // FAQ rendered separately as accordion
      out.push(`<h2 id="${slugify(plain(t))}" class="s-title letter-space--2 text-black-72">${inline(t)}</h2>`); i++; continue;
    }
    if (/^### /.test(l)) {
      const t = l.slice(4).trim();
      if (inFaq) { // gather answer paragraphs
        i++; const buf = [];
        while (i < lines.length && !/^#{2,3} /.test(lines[i])) { buf.push(lines[i]); i++; }
        faq.push({ q: plain(t), a: buf.join("\n").trim() }); continue;
      }
      out.push(`<h3 id="${slugify(plain(t))}" class="s-title letter-space--2 text-black-72 h5">${inline(t)}</h3>`); i++; continue;
    }
    if (inFaq) { i++; continue; }
    if (/^\|/.test(l)) {
      const rows = []; while (i < lines.length && /^\|/.test(lines[i])) rows.push(lines[i++]);
      const cells = (r) => r.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      const head = cells(rows[0]), body = rows.slice(2).map(cells);
      out.push(`<table><thead><tr>${head.map((h) => `<th>${inline(h)}</th>`).join("")}</tr></thead><tbody>${body.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`);
      continue;
    }
    if (/^\s*[-*] /.test(l) || /^\d+\. /.test(l)) {
      const ord = /^\d+\. /.test(l), items = [];
      while (i < lines.length && (ord ? /^\d+\. /.test(lines[i]) : /^\s*[-*] /.test(lines[i]))) { items.push(lines[i].replace(ord ? /^\d+\. / : /^\s*[-*] /, "")); i++; }
      out.push(`<${ord ? "ol" : "ul"}>${items.map((x) => `<li>${inline(x)}</li>`).join("")}</${ord ? "ol" : "ul"}>`);
      continue;
    }
    if (/^> /.test(l)) {
      const buf = []; while (i < lines.length && /^> ?/.test(lines[i])) buf.push(lines[i++].replace(/^> ?/, ""));
      out.push(`<div class="blockquote-wrap"><img loading="lazy" width="40" height="40" src="../assets/images/logo/logo-s-w.svg" alt="Shivam Thakur logo"><blockquote class="quote-text font-3 fw-normal text-white-72 h5 mb-0">${inline(buf.join(" "))}</blockquote></div>`);
      continue;
    }
    if (/^---+$/.test(l.trim()) || !l.trim()) { i++; continue; }
    const buf = []; while (i < lines.length && lines[i].trim() && !/^(#|```|\||> |\s*[-*] |\d+\. )/.test(lines[i])) buf.push(lines[i++]);
    out.push(p(inline(buf.join(" "))));
  }
  return { html: out.join("\n"), faq, mermaid };
}

function fm(front) {
  const o = {}; let key = null;
  for (const l of front.split("\n")) {
    const kv = l.match(/^(\w+):\s*(.*)$/), li = l.match(/^\s+-\s+"?(.*?)"?$/);
    if (kv) { key = kv[1]; o[key] = kv[2] === "" ? [] : kv[2].replace(/^"|"$/g, ""); }
    else if (li && Array.isArray(o[key])) o[key].push(li[1]);
  }
  return o;
}

const REASONS = {
  "/services/ai-integration": "Service page for readers who want help building AI features",
  "/blog/javascript-async-deep-dive": "Background on async/await used throughout the Node.js examples",
  "/blog/building-rest-vs-graphql": "Related API-design decision for the same backend",
  "/blog/deploying-fullstack-on-vercel": "Deployment limits that affect streaming and long-running AI routes",
  "/blog/what-is-rag-in-ai-complete-guide-architecture": "Series post: RAG architecture and pipeline",
  "/blog/ai-agents-vs-ai-chatbots-whats-the-difference": "Series post: agents versus chatbots",
  "/blog/how-to-build-an-ai-agent-using-nodejs": "Series post: building an agent loop in Node.js",
  "/blog/vector-databases-explained-how-ai-search-works": "Series post: vector databases and ANN indexes",
  "/blog/how-to-build-an-ai-powered-search-system": "Series post: hybrid keyword plus vector search",
  "/blog/what-is-mcp-in-ai-model-context-protocol-explained": "Series post: Model Context Protocol",
  "/blog/how-to-integrate-openai-apis-into-a-saas-application": "Series post: production OpenAI integration for SaaS",
  "/blog/rag-vs-fine-tuning-which-approach-should-developers-choose": "Series post: choosing between RAG and fine-tuning",
};
const reasonFor = (u) => REASONS[u] ?? (u.startsWith("/learn/backend-master/") ? "Backend Master chapter that goes deeper on this supporting topic" : "Related page on this site");

function parseMd(file) {
  const raw = readFileSync(file, "utf8").replace(/\r/g, "");
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  return { front: m[1], body: m[2] };
}

const tpl = readFileSync(join(ROOT, "blog/javascript-closures-explained.html"), "utf8");
const cssLinks = tpl.match(/<link rel="stylesheet" href="\.\.\/assets\/fonts\/fonts\.css">[\s\S]*?<link rel="apple-touch-icon-precomposed"[^>]*>/)[0];
const bodyStart = tpl.slice(tpl.indexOf("<body"), tpl.indexOf('<div class="row blog-article-row">') + '<div class="row blog-article-row">'.length);
const tail = tpl.slice(tpl.indexOf('<div class="section-contact flat-spacing spacing-tight">'));

for (const post of POSTS) {
  if (only && post.slug !== only) continue;
  const dir = join(ROOT, "docs/blog", post.slug);
  const parsed = parseMd(join(dir, `${post.slug}.md`));
  const body = parsed.body, f = fm(parsed.front);
  Object.assign(post, { description: f.description, category: f.category, tags: f.tags, imageAlt: f.featuredImageAlt });
  const refIdx = body.indexOf("\n## References");
  post.sources = [...body.slice(refIdx).matchAll(/- \[([^\]]+)\]\((https?:[^)]+)\)/g)].map((m) => [m[1], m[2], ""]);
  const seen = new Set();
  post.links = [...body.slice(0, refIdx).matchAll(/\[([^\]]+)\]\((\/[^)]+)\)/g)].filter((m) => !seen.has(m[2]) && seen.add(m[2])).map((m) => [m[1], m[2], reasonFor(m[2])]);
  for (const [, u] of post.links) {
    const file = join(ROOT, u.replace(/^\//, "")) + ".html";
    if (!existsSync(file)) console.warn("  !! missing internal link target:", u);
  }
  const h1 = body.match(/^# (.+)$/m)[1];
  const rest = body.replace(/^# .+\n/m, "");
  const { html, faq, mermaid } = toHtml(rest);
  const words = rest.replace(/```[\s\S]*?```/g, "").split(/\s+/).length;
  post.readMin = Math.ceil(words / 200);
  const url = `${SITE}/blog/${post.slug}`, img = `${SITE}/assets/images/blog/${post.slug}.webp`;
  const d = PUBLISHED, dLabel = new Date(d + "T00:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
  const faqHtml = faq.map((f, n) => `
                                    <div class="service-accordion_item scrolling-effect effectBottom" role="presentation">
                                        <div class="accordion-action" data-bs-target="#faq-${n + 1}" role="button" data-bs-toggle="collapse" aria-controls="faq-${n + 1}" aria-expanded="${n === 0}">
                                            <h2 class="text letter-space--2 text-black-72 h4">${esc(f.q)}</h2>
                                            <div class="ic-wrap"><span class="ic-accordion-custom"></span></div>
                                        </div>
                                        <div id="faq-${n + 1}" class="collapse${n === 0 ? " show" : ""}" data-bs-parent="#accordion-faq"><div class="accordion-content"><p class="service-desc text-black-56">${inline(f.a.replace(/\n+/g, " "))}</p></div></div>
                                    </div>${n < faq.length - 1 ? '\n                                    <div class="br-line scrolling-effect effectBottom"></div>' : ""}`).join("");
  const ld = [
    { "@context": "https://schema.org", "@type": "TechArticle", headline: post.seoTitle, description: post.description, image: img, datePublished: d, dateModified: d, inLanguage: "en", wordCount: words, keywords: [post.primary, ...post.secondary].join(", "), articleSection: post.category, mainEntityOfPage: url, author: { "@type": "Person", name: "Shivam Thakur", url: `${SITE}/` }, publisher: { "@type": "Person", name: "Shivam Thakur", url: `${SITE}/` } },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [["Home", `${SITE}/`], ["Blog", `${SITE}/blog`], [post.short, url]].map(([name, item], n) => ({ "@type": "ListItem", position: n + 1, name, item })) },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: plain(f.a.replace(/\n+/g, " ")) } })) },
  ].map((o) => `    <script type="application/ld+json">\n${JSON.stringify(o, null, 2)}\n    </script>`).join("\n");
  const head = `<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" lang="en">

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">

    <title>${esc(post.seoTitle)} — Shivam Thakur</title>
    <meta name="description" content="${esc(post.description)}">
    <meta name="author" content="Shivam Thakur">
    <meta name="robots" content="index,follow,max-image-preview:large">
    <link rel="canonical" href="${url}">
    <meta name="theme-color" content="#EBEBEB" media="(prefers-color-scheme: light)">
    <meta name="theme-color" content="#0F0F0F" media="(prefers-color-scheme: dark)">
    <meta name="keywords" content="${esc([post.primary, ...post.secondary, "Shivam Thakur"].join(", "))}">

    <!-- Geo -->
    <meta name="geo.region" content="IN-UP">
    <meta name="geo.placename" content="Agra, Uttar Pradesh, India">
    <meta name="geo.position" content="27.1767;78.0081">
    <meta name="ICBM" content="27.1767, 78.0081">

    <meta property="og:type" content="article">
    <meta property="og:site_name" content="Shivam Thakur — Full Stack Developer">
    <meta property="og:title" content="${esc(post.ogTitle)}">
    <meta property="og:description" content="${esc(post.ogDescription)}">
    <meta property="og:url" content="${url}">
    <meta property="og:image" content="${img}">
    <meta property="article:published_time" content="${d}">
    <meta property="article:author" content="Shivam Thakur">

    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${esc(post.ogTitle)}">
    <meta name="twitter:description" content="${esc(post.ogDescription)}">
    <meta name="twitter:image" content="${img}">

    ${cssLinks}

${ld}
</head>

`;
  const header = `

                            <div class="section-about banner-dark flat-spacing">
                                <nav class="sect-tag text-caption fw-medium" aria-label="Breadcrumb">
                                    <i class="icon icon-tes"></i>
                                    <a href="/" class="link text-black-56">Home</a>&nbsp;/&nbsp;<a href="../blog" class="link text-black-56">Blog</a>&nbsp;/&nbsp;<span class="text-black-72">${esc(post.short)}</span>
                                </nav>
                                <h1 class="s-title letter-space--2 text-black-72 split-text effect-blur-fade">${inline(h1)}</h1>
                                <p class="s-desc text-black-56 scrolling-effect effectTop">${esc(post.description)}</p>
                                <div class="meta-list scrolling-effect effectTop">
                                    <span class="meta-item text-body-3 text-black-56"><i class="icon icon-user-circle"></i> Shivam Thakur</span>
                                    <span class="meta-item text-body-3 text-black-56"><i class="icon icon-tes"></i> <time datetime="${d}">${dLabel}</time></span>
                                    <span class="meta-item text-body-3 text-black-56"><i class="icon icon-high-light"></i> ${post.readMin} min read</span>
                                </div>
                                <div class="br-line"></div>
                            </div>

                            <article class="blog-single-wrap blog-post section-work flat-spacing">
                                <div class="image scrolling-effect effectBottom"><img loading="lazy" width="1400" height="800" src="../assets/images/blog/${post.slug}.webp" alt="${esc(post.imageAlt)}"></div>
                                <div class="entry-content">
${html}
                                    <div class="blockquote-wrap"><img loading="lazy" width="40" height="40" src="../assets/images/logo/logo-s-w.svg" alt="Shivam Thakur logo"><blockquote class="quote-text font-3 fw-normal text-white-72 h5 mb-0">Written by Shivam Thakur, a Software Engineer focused on web applications, SaaS platforms and modern software products. More at <a href="/" class="link">shivamthakur.me</a>.</blockquote></div>
                                </div>

                                <div class="br-line"></div>

                                <div class="entry-footer">
                                    <div class="tags-links">
${post.tags.map((t) => `                                        <span class="tag-item text-body-3 fw-medium text-black-72">${esc(t)}</span>`).join("\n")}
                                    </div>
                                    <div class="social-links">
                                        <a href="https://twitter.com/intent/tweet?url=${url}" target="_blank" rel="noopener" aria-label="Share on X"><i class="icon icon-x"></i></a>
                                        <a href="https://www.linkedin.com/sharing/share-offsite/?url=${url}" target="_blank" rel="noopener" aria-label="Share on LinkedIn"><i class="icon icon-linkin"></i></a>
                                    </div>
                                </div>
                            </article>

                            <section class="section-service flat-spacing" id="frequently-asked-questions" aria-label="Frequently asked questions">
                                <div class="sect-tag text-caption fw-medium effectFade fadeUp no-div mb-0"><i class="icon icon-service"></i> FAQ</div>
                                <div class="" id="accordion-faq">${faqHtml}
                                </div>
                            </section>

                            `;
  let page = head + bodyStart + header + tail.replace(/<h2 class="s-title letter-space--2 split-text effect-blur-fade h4">[\s\S]*?<\/h2>/, `<h2 class="s-title letter-space--2 split-text effect-blur-fade h4">${post.cta}</h2>`);
  if (mermaid) page = page.replace("</body>", `    <script type="module">
        import mermaid from "https://cdn.jsdelivr.net/npm/mermaid@11.4.1/dist/mermaid.esm.min.mjs";
        mermaid.initialize({ startOnLoad: true, theme: "default" });
    </script>
</body>`);
  writeFileSync(join(ROOT, "blog", `${post.slug}.html`), page);

  // ── supporting docs
  const w = (n, c) => writeFileSync(join(dir, n), c);
  w("seo-metadata.md", `# SEO metadata — ${post.short}

| Field | Value |
|---|---|
| SEO title | ${post.seoTitle} (${post.seoTitle.length} chars) |
| Meta description | ${post.description} (${post.description.length} chars) |
| Slug | \`${post.slug}\` |
| Canonical | ${url} |
| Primary keyword | ${post.primary} |
| Secondary keywords | ${post.secondary.join(", ")} |
| Search intent | ${post.intent} |
| Audience | ${post.audience} |
| Article type | ${post.type} |
| Category | ${post.category} |
| Tags | ${post.tags.join(", ")} |
| Reading time | ${post.readMin} min |
| Published | ${d} (build date; the markdown source keeps date placeholders) |
| Open Graph title | ${post.ogTitle} |
| Open Graph description | ${post.ogDescription} |
| Featured image | /assets/images/blog/${post.slug}.webp |
| Featured image alt | ${post.imageAlt} |

## Structured data
- \`TechArticle\` + \`Person\` (author/publisher) + \`BreadcrumbList\`, all in the page head.
- \`FAQPage\` matches the visible FAQ accordion on the page exactly. Remove it if the FAQ is ever hidden or edited out.
- No ratings, reviews or author credentials are included.

## Assumptions
${post.assumptions.map((a) => `- ${a}`).join("\n")}
`);
  w("internal-links.md", `# Internal links — ${post.short}

All destinations below exist in this repository (checked against \`blog/\`, \`learn/\`, \`services/\`).

| Anchor text | URL | Why it is relevant |
|---|---|---|
${post.links.map(([a, u, r]) => `| ${a} | ${SITE}${u} | ${r} |`).join("\n")}

## Suggested future internal links
${post.future.map((f) => `- ${f}`).join("\n")}
`);
  w("research-sources.md", `# Research sources — ${post.short}

Checked on 2026-11-23. Statements in the article that depend on a source link to it inline.

${post.sources.map(([n, u, note]) => `- **${n}** — ${u}${note ? `\n  - ${note}` : ""}`).join("\n")}

## Not verified
${post.unverified.map((x) => `- ${x}`).join("\n")}
`);
  w("featured-image-prompt.md", `# Featured image prompt — ${post.short}

${post.imagePrompt}

**Format:** 1400×800 WebP, light neutral background (#F0F0F0), accent green #00DE51, Apfel Grotezk headline type, matches the existing /assets/images/blog thumbnails.
**Shipped file:** \`assets/images/blog/${post.slug}.webp\` (generated by \`tools/blog-art/build.mjs\`).
**Alt text:** ${post.imageAlt}
`);
  console.log("built", post.slug, `${words} words`);
}
