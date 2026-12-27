export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

/** Lee el cuerpo JSON de la petición, o null si no lo es. */
export async function readJson(request: Request) {
  const type = request.headers.get("content-type") ?? "";
  if (!type.startsWith("application/json")) return null;

  try {
    const body: unknown = await request.json();
    return typeof body === "object" && body !== null
      ? (body as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}
