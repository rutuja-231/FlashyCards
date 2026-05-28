import { and, desc, eq, inArray } from "drizzle-orm";
import { unstable_cache } from "next/cache";

import { db } from "@/db";
import { cards, decks } from "@/db/schema";

const listCardsForDeckForUserCached = unstable_cache(
  async (userId: string, deckId: string) =>
    db
    .select({
      id: cards.id,
      front: cards.front,
      back: cards.back,
      sortOrder: cards.sortOrder,
      createdAt: cards.createdAt,
      updatedAt: cards.updatedAt,
    })
    .from(cards)
    .innerJoin(decks, eq(cards.deckId, decks.id))
    .where(and(eq(cards.deckId, deckId), eq(decks.clerkUserId, userId)))
    .orderBy(desc(cards.updatedAt), desc(cards.createdAt)),
  ["listCardsForDeckForUser"],
  { revalidate: 20 },
);

export async function listCardsForDeckForUser(userId: string, deckId: string) {
  return listCardsForDeckForUserCached(userId, deckId);
}

export async function insertCardForDeckForUser(
  userId: string,
  deckId: string,
  data: {
    front: string;
    back: string;
  },
) {
  const [ownedDeck] = await db
    .select({ id: decks.id })
    .from(decks)
    .where(and(eq(decks.id, deckId), eq(decks.clerkUserId, userId)))
    .limit(1);

  if (!ownedDeck) {
    return null;
  }

  const [card] = await db
    .insert(cards)
    .values({
      deckId,
      front: data.front,
      back: data.back,
    })
    .returning({
      id: cards.id,
      deckId: cards.deckId,
      front: cards.front,
      back: cards.back,
      createdAt: cards.createdAt,
      updatedAt: cards.updatedAt,
    });

  return card ?? null;
}

export async function insertCardsForDeckForUser(
  userId: string,
  deckId: string,
  items: Array<{
    front: string;
    back: string;
  }>,
) {
  if (items.length === 0) {
    return [];
  }

  const [ownedDeck] = await db
    .select({ id: decks.id })
    .from(decks)
    .where(and(eq(decks.id, deckId), eq(decks.clerkUserId, userId)))
    .limit(1);

  if (!ownedDeck) {
    return null;
  }

  const insertedCards = await db
    .insert(cards)
    .values(
      items.map((item) => ({
        deckId,
        front: item.front,
        back: item.back,
      })),
    )
    .returning({
      id: cards.id,
      deckId: cards.deckId,
    });

  return insertedCards;
}

export async function updateCardByIdForUser(
  userId: string,
  cardId: string,
  data: {
    front: string;
    back: string;
  },
) {
  const [card] = await db
    .update(cards)
    .set({
      front: data.front,
      back: data.back,
      updatedAt: new Date(),
    })
    .from(decks)
    .where(and(eq(cards.id, cardId), eq(cards.deckId, decks.id), eq(decks.clerkUserId, userId)))
    .returning({
      id: cards.id,
      deckId: cards.deckId,
      front: cards.front,
      back: cards.back,
      updatedAt: cards.updatedAt,
    });

  return card ?? null;
}

export async function deleteCardByIdForUser(userId: string, cardId: string) {
  const ownedDeckIds = db.select({ id: decks.id }).from(decks).where(eq(decks.clerkUserId, userId));

  const [card] = await db
    .delete(cards)
    .where(and(eq(cards.id, cardId), inArray(cards.deckId, ownedDeckIds)))
    .returning({
      id: cards.id,
      deckId: cards.deckId,
    });

  return card ?? null;
}
