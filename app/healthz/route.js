// Never touches Postgres so Gregale can suspend the idle database cleanly.
export function GET() {
  return Response.json({ ok: true });
}
