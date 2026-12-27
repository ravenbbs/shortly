import { getSession } from "auth-astro/server";
import { db } from "@/db";
import { users } from "@/db/schema";

/** Usuario de la sesión actual. La primera vez que entra, lo guarda. */
export async function getCurrentUser(request: Request) {
  const session = await getSession(request);
  const email = session?.user?.email;
  if (!email) return null;

  const profile = {
    name: session.user?.name ?? email,
    image: session.user?.image ?? null,
  };

  const [user] = await db
    .insert(users)
    .values({ email, ...profile })
    .onConflictDoUpdate({ target: users.email, set: profile })
    .returning();

  return user ?? null;
}
