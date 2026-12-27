import { randomInt } from "node:crypto";
import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { links } from "@/db/schema";

// Sin letras ni números que se confunden al copiarlos a mano (i, l, o, 0, 1)
const ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789";
const CODE_LENGTH = 7;
const MAX_URL_LENGTH = 2048;

const createCode = () =>
  Array.from(
    { length: CODE_LENGTH },
    () => ALPHABET[randomInt(ALPHABET.length)]
  ).join("");

/** Devuelve la dirección normalizada, o null si no se puede acortar. */
export function parseUrl(value: unknown, ownHost: string): string | null {
  if (typeof value !== "string" || value.length > MAX_URL_LENGTH) return null;

  try {
    const url = new URL(value.trim());
    const isWeb = url.protocol === "https:" || url.protocol === "http:";
    // Un enlace a la propia web podría acabar en un bucle
    if (!isWeb || !url.hostname.includes(".") || url.host === ownHost) {
      return null;
    }
    return url.href;
  } catch {
    return null;
  }
}

export async function createLink(url: string, userId: number | null) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const [link] = await db
      .insert(links)
      .values({ code: createCode(), url, userId })
      .onConflictDoNothing()
      .returning();
    if (link) return link;
  }
  throw new Error("No se encontró un código libre");
}

/** Busca el destino de un código y suma una visita. */
export async function visitLink(code: string) {
  const [link] = await db
    .update(links)
    .set({ clicks: sql`${links.clicks} + 1` })
    .where(eq(links.code, code))
    .returning();
  return link?.url ?? null;
}

export const getUserLinks = (userId: number) =>
  db
    .select()
    .from(links)
    .where(eq(links.userId, userId))
    .orderBy(desc(links.createdAt));

/** Solo borra el enlace si pertenece a ese usuario. */
export async function deleteLink(code: string, userId: number) {
  const deleted = await db
    .delete(links)
    .where(and(eq(links.code, code), eq(links.userId, userId)))
    .returning();
  return deleted.length > 0;
}
