// lt-pg: one read by primary key and one write per request on the database Lily attaches (DATABASE_URL).
const http = require("node:http");
const { Pool } = require("pg");

const url = process.env.DATABASE_URL;
const ssl = url && /sslmode=(require|prefer)/.test(url) ? { rejectUnauthorized: false } : undefined;
const pool = url ? new Pool({ connectionString: url.replace(/[?&]sslmode=[^&]*/, ""), ssl, max: 8 }) : null;
const ROWS = 10000;
let ready = null;

function schema() {
  ready ??= (async () => {
    await pool.query("CREATE TABLE IF NOT EXISTS items (id int PRIMARY KEY, name text NOT NULL, hits bigint NOT NULL DEFAULT 0)");
    const { rows } = await pool.query("SELECT count(*)::int AS n FROM items");
    if (rows[0].n < ROWS) {
      await pool.query(`INSERT INTO items (id, name) SELECT i, 'item ' || i FROM generate_series(1, ${ROWS}) i ON CONFLICT DO NOTHING`);
    }
  })().catch((e) => { ready = null; throw e; });
  return ready;
}

function send(response, status, body) {
  response.writeHead(status, { "content-type": "application/json" });
  response.end(JSON.stringify(body));
}

http.createServer(async (request, response) => {
  const { pathname } = new URL(request.url, "http://x");
  try {
    if (!pool) return send(response, 503, { db: "none", detail: "no DATABASE_URL" });
    await schema();
    if (pathname === "/api/health") {
      await pool.query("SELECT 1");
      return send(response, 200, { db: "ok", app: "lt-pg" });
    }
    if (pathname === "/api/item") {
      const id = 1 + Math.floor(Math.random() * ROWS);
      const r = await pool.query("SELECT id, name FROM items WHERE id = $1", [id]);
      const w = await pool.query("UPDATE items SET hits = hits + 1 WHERE id = $1 RETURNING hits", [id]);
      return send(response, 200, { app: "lt-pg", item: r.rows[0], hits: Number(w.rows[0].hits) });
    }
    if (pathname === "/api/total") {
      const { rows } = await pool.query("SELECT sum(hits)::bigint AS hits FROM items");
      return send(response, 200, { app: "lt-pg", hits: Number(rows[0].hits) });
    }
    return send(response, 200, { app: "lt-pg", routes: ["/api/health", "/api/item", "/api/total"] });
  } catch (error) {
    return send(response, 500, { db: "error", detail: String(error.message).replace(/postgres(ql)?:\/\/\S+/g, "<url>") });
  }
}).listen(Number(process.env.PORT || 3000));
