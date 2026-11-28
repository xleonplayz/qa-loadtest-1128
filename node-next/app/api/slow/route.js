// Answers after 5 s, like a slow report or an upstream call.
export const dynamic = "force-dynamic";
export async function GET() {
  const start = Date.now();
  await new Promise((r) => setTimeout(r, 5000));
  return Response.json({ app: "lt-node-next", slow: true, waitedMs: Date.now() - start });
}
