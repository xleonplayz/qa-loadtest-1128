Synthetic load-test apps (Lane LOADTEST, 28.11.2026). No customer code; deleted/archived after the test.
- `wasm-next/`: Next.js 15, `/` rendered per request, `/api/ping` route handler (JSON).
- `node-next/`: the same on Node (configured with `node: true`), plus `/api/slow` answering after 5 s.
- `static/`: a plain static site.
- `pg/`: Node HTTP server, one read and one write on Postgres per request.
