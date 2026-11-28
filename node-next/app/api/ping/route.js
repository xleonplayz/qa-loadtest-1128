export const dynamic = "force-dynamic";
export async function GET() {
  return Response.json({ app: "lt-node-next", ok: true, at: Date.now() });
}
