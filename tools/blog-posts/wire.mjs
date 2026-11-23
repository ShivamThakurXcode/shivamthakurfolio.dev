// Adds the AI-series posts to blog.html (cards + JSON-LD), sitemap.xml and llms.txt. Idempotent: skips slugs already present.
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { POSTS, PUBLISHED } from "./posts.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");
const SITE = "https://shivamthakur.me";
const rd = (f) => readFileSync(join(ROOT, f), "utf8");
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const label = new Date(PUBLISHED + "T00:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

const info = POSTS.map((p) => {
  const md = rd(`docs/blog/${p.slug}/${p.slug}.md`);
  return { ...p, title: md.match(/^# (.+)$/m)[1], description: md.match(/^description: "(.+)"$/m)[1], alt: md.match(/^featuredImageAlt: "(.+)"$/m)[1] };
});

// blog.html
const CRLF = String.fromCharCode(13, 10), LF = String.fromCharCode(10);
let blog = rd("blog.html").split(CRLF).join(LF);
const cards = info.filter((p) => !blog.includes(`href="blog/${p.slug}"`)).map((p) => `
                                    <article class="article-blog scrolling-effect effectBottom">
                                        <div class="blog-image">
                                            <a href="blog/${p.slug}">
                                                <img loading="lazy" width="1400" height="800" src="assets/images/blog/${p.slug}.webp" alt="${esc(p.alt)}">
                                            </a>
                                        </div>
                                        <div class="blog-content">
                                            <h2 class="infor_name h6 text-black-72"><a href="blog/${p.slug}" class="link">${esc(p.title)}</a></h2>
                                            <p class="blog-excerpt text-black-56">${esc(p.description)}</p>
                                            <div class="blog-meta">
                                                <p class="infor_sub text-body-3 text-black-56">${p.category} &middot; <time datetime="${PUBLISHED}">${label}</time></p>
                                                <a href="blog/${p.slug}" class="btn-action" aria-label="Read: ${esc(p.short)}">
                                                    <i class="icon icon-arrow-right-top"></i>
                                                </a>
                                            </div>
                                        </div>
                                    </article>
`).join("");
const ld = info.filter((p) => !blog.includes(`"url": "${SITE}/blog/${p.slug}"`)).map((p) => `        {
          "@type": "BlogPosting",
          "headline": ${JSON.stringify(p.title)},
          "url": "${SITE}/blog/${p.slug}",
          "datePublished": "${PUBLISHED}",
          "author": { "@type": "Person", "name": "Shivam Thakur" }
        },
`).join("");
if (cards) blog = blog.replace('<div class="tf-grid-layout sm-col-2 lg-col-3">\n', `<div class="tf-grid-layout sm-col-2 lg-col-3">\n${cards}`);
if (ld) blog = blog.replace('"blogPost": [\n', `"blogPost": [\n${ld}`);
writeFileSync(join(ROOT, "blog.html"), blog.split(LF).join(CRLF));

// sitemap.xml
let sm = rd("sitemap.xml");
const urls = info.filter((p) => !sm.includes(`/blog/${p.slug}<`)).map((p) => `  <url>
    <loc>${SITE}/blog/${p.slug}</loc>
    <lastmod>${PUBLISHED}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.7</priority>
  </url>
`).join("");
if (urls) sm = sm.replace("</urlset>", `${urls}</urlset>`);
writeFileSync(join(ROOT, "sitemap.xml"), sm);

// llms.txt
let llms = rd("llms.txt");
const lines = info.filter((p) => !llms.includes(`/blog/${p.slug})`)).map((p) => `- [${p.title}](${SITE}/blog/${p.slug}): ${p.description}\n`).join("");
if (lines) llms = llms.replace(/(- \[Blog overview\][^\n]*\n)/, `$1${lines}`);
writeFileSync(join(ROOT, "llms.txt"), llms);
console.log("wired", info.length, "posts");
