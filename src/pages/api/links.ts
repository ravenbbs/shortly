import type { APIRoute } from "astro";
import { json, readJson } from "@/lib/http";
import { createLink, deleteLink, parseUrl } from "@/lib/links";
import { getCurrentUser } from "@/lib/user";

export const POST: APIRoute = async ({ request, url }) => {
  const body = await readJson(request);
  const target = parseUrl(body?.url, url.host);
  if (!target) {
    return json(
      { error: "Escribe una dirección completa, como https://ejemplo.com" },
      400
    );
  }

  try {
    const user = await getCurrentUser(request);
    const link = await createLink(target, user?.id ?? null);
    return json({ shortUrl: `${url.origin}/${link.code}` }, 201);
  } catch (error) {
    console.error("No se pudo crear el enlace", error);
    return json({ error: "No pudimos acortar el enlace. Inténtalo de nuevo." }, 500);
  }
};

export const DELETE: APIRoute = async ({ request }) => {
  const body = await readJson(request);
  if (typeof body?.code !== "string") {
    return json({ error: "Falta el enlace que quieres borrar" }, 400);
  }

  try {
    const user = await getCurrentUser(request);
    if (!user) return json({ error: "Inicia sesión para borrar enlaces" }, 401);

    const deleted = await deleteLink(body.code, user.id);
    return deleted
      ? json({ deleted: true })
      : json({ error: "Ese enlace no existe o no es tuyo" }, 404);
  } catch (error) {
    console.error("No se pudo borrar el enlace", error);
    return json({ error: "No pudimos borrar el enlace. Inténtalo de nuevo." }, 500);
  }
};
