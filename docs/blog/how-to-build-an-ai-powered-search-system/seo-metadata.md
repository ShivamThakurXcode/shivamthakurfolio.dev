# SEO metadata — Build an AI-Powered Search System

| Field | Value |
|---|---|
| SEO title | How to Build an AI Search System with Hybrid Search (51 chars) |
| Meta description | Build an AI search system with Postgres and Node.js: keyword plus vector hybrid search, reciprocal rank fusion, reranking, evaluation and production pitfalls. (158 chars) |
| Slug | `how-to-build-an-ai-powered-search-system` |
| Canonical | https://shivamthakur.me/blog/how-to-build-an-ai-powered-search-system |
| Primary keyword | AI search system |
| Secondary keywords | hybrid search, semantic search Node.js, reciprocal rank fusion, PostgreSQL full-text search, search evaluation |
| Search intent | Informational (tutorial) |
| Audience | Intermediate |
| Article type | Technical Tutorial / Architecture Guide |
| Category | AI Engineering |
| Tags | AI Search, Hybrid Search, PostgreSQL, Node.js |
| Reading time | 10 min |
| Published | 2026-11-23 (build date; the markdown source keeps date placeholders) |
| Open Graph title | How to Build an AI-Powered Search System |
| Open Graph description | Keyword plus vector hybrid search with Postgres and Node.js, rank fusion, reranking and how to evaluate search quality. |
| Featured image | /assets/images/blog/how-to-build-an-ai-powered-search-system.webp |
| Featured image alt | Search architecture showing keyword and vector retrieval merged by rank fusion and reranked into final results |

## Structured data
- `TechArticle` + `Person` (author/publisher) + `BreadcrumbList`, all in the page head.
- `FAQPage` matches the visible FAQ accordion on the page exactly. Remove it if the FAQ is ever hidden or edited out.
- No ratings, reviews or author credentials are included.

## Assumptions
- Postgres with the pgvector extension is the example stack; the architecture is database-agnostic.
- Reranker products are not named; the article tells readers to consult current docs.
- RRF constant k=60 is attributed to the original paper's common default.
