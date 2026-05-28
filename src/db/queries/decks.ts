import { and, count, eq } from "drizzle-orm";
import { unstable_cache } from "next/cache";

import { db } from "@/db";
import { cards, decks } from "@/db/schema";

const listDecksForUserCached = unstable_cache(
  async (userId: string) =>
    db
    .select({
      id: decks.id,
      title: decks.title,
      description: decks.description,
      cardCount: count(cards.id),
      updatedAt: decks.updatedAt,
    })
    .from(decks)
    .leftJoin(cards, eq(cards.deckId, decks.id))
    .where(eq(decks.clerkUserId, userId))
    .groupBy(decks.id, decks.title, decks.description, decks.updatedAt)
    .orderBy(decks.title),
  ["listDecksForUser"],
  { revalidate: 20 },
);

export async function listDecksForUser(userId: string) {
  return listDecksForUserCached(userId);
}

export async function countDecksForUser(userId: string) {
  const [result] = await db
    .select({ count: count(decks.id) })
    .from(decks)
    .where(eq(decks.clerkUserId, userId));

  return Number(result?.count ?? 0);
}

const getDeckByIdForUserCached = unstable_cache(
  async (userId: string, deckId: string) => {
    const [deck] = await db
    .select({
      id: decks.id,
      title: decks.title,
      description: decks.description,
      createdAt: decks.createdAt,
      updatedAt: decks.updatedAt,
      cardCount: count(cards.id),
    })
    .from(decks)
    .leftJoin(cards, eq(cards.deckId, decks.id))
    .where(and(eq(decks.id, deckId), eq(decks.clerkUserId, userId)))
    .groupBy(
      decks.id,
      decks.title,
      decks.description,
      decks.createdAt,
      decks.updatedAt,
    );

    return deck ?? null;
  },
  ["getDeckByIdForUser"],
  { revalidate: 20 },
);

export async function getDeckByIdForUser(userId: string, deckId: string) {
  return getDeckByIdForUserCached(userId, deckId);
}

export async function insertDeck(
  userId: string,
  data: {
    title: string;
    description: string | null;
  },
) {
  const [deck] = await db
    .insert(decks)
    .values({
      clerkUserId: userId,
      title: data.title,
      description: data.description,
    })
    .returning({
      id: decks.id,
      title: decks.title,
      description: decks.description,
      createdAt: decks.createdAt,
      updatedAt: decks.updatedAt,
    });

  return deck ?? null;
}

export async function updateDeckByIdForUser(
  userId: string,
  deckId: string,
  data: {
    title: string;
    description: string | null;
  },
) {
  const [deck] = await db
    .update(decks)
    .set({
      title: data.title,
      description: data.description,
      updatedAt: new Date(),
    })
    .where(and(eq(decks.id, deckId), eq(decks.clerkUserId, userId)))
    .returning({
      id: decks.id,
      title: decks.title,
      description: decks.description,
      updatedAt: decks.updatedAt,
    });

  return deck ?? null;
}

export async function deleteDeckByIdForUser(userId: string, deckId: string) {
  const [deletedDeck] = await db
    .delete(decks)
    .where(and(eq(decks.id, deckId), eq(decks.clerkUserId, userId)))
    .returning({ id: decks.id });

  return deletedDeck ?? null;
}
