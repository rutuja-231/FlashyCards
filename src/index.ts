import "dotenv/config";

import { eq } from "drizzle-orm";

import { db } from "./db";
import { cards, decks } from "./db/schema";

async function main() {
  const clerkUserId =
    process.env.DEMO_CLERK_USER_ID ?? "user_demo_indonesian_vocab";

  const [deck] = await db
    .insert(decks)
    .values({
      clerkUserId,
      title: "Indonesian from English",
      description: "Basic vocabulary",
    })
    .returning();
  console.log("Deck created:", deck.id);

  await db.insert(cards).values([
    {
      deckId: deck.id,
      front: "Dog",
      back: "Anjing",
      sortOrder: 0,
    },
    {
      deckId: deck.id,
      front: "Cat",
      back: "Kucing",
      sortOrder: 1,
    },
  ]);
  console.log("Cards inserted");

  const rows = await db.select().from(cards).where(eq(cards.deckId, deck.id));
  console.log("Cards in deck:", rows);

  await db.delete(decks).where(eq(decks.id, deck.id));
  console.log("Deck deleted (cards cascade)");
}

main();
