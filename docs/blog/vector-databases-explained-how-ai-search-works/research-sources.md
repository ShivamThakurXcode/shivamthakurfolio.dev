# Research sources — Vector Databases Explained

Checked on 2026-11-23. Statements in the article that depend on a source link to it inline.

- **pgvector on GitHub (README: operators, HNSW, IVFFlat, limits)** — https://github.com/pgvector/pgvector
- **OpenAI: Embeddings guide** — https://developers.openai.com/api/docs/guides/embeddings
- **Efficient and robust approximate nearest neighbor search using HNSW graphs (Malkov & Yashunin)** — https://arxiv.org/abs/1603.09320
- **PostgreSQL documentation: Indexes** — https://www.postgresql.org/docs/current/indexes.html
- **node-postgres documentation** — https://node-postgres.com/

## Not verified
- Model names change often; the articles read the model from OPENAI_MODEL instead of hard-coding one.
- Pricing figures are deliberately not quoted; check the provider pricing page.
- Code samples were written against the documented API shapes but were not executed against live APIs in this build.
- pgvector index dimension limits and iterative-scan availability should be checked against the installed pgvector version.
- The pgvector README itself was not fetched in this build; operator and index details come from vendor documentation that quotes it.
