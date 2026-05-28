"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";

import {
  countDecksForUser,
  deleteDeckByIdForUser,
  insertDeck,
  updateDeckByIdForUser,
} from "@/db/queries/decks";
import {
  createDeckSchema,
  deleteDeckSchema,
  type CreateDeckInput,
  type DeleteDeckInput,
  type UpdateDeckInput,
  updateDeckSchema,
} from "@/lib/validations/deck";
import { BILLING_FEATURES, BILLING_PLANS, FREE_DECK_LIMIT } from "@/lib/billing";

type CreateDeckResult =
  | { ok: true; deckId: string }
  | { ok: false; error: string; fieldErrors?: Partial<Record<"title" | "description", string>> };

export async function createDeck(input: CreateDeckInput): Promise<CreateDeckResult> {
  const { userId, has } = await auth();
  if (!userId) {
    return { ok: false, error: "Unauthorized" };
  }

  const parsed = createDeckSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Invalid input",
      fieldErrors: {
        title: parsed.error.flatten().fieldErrors.title?.[0],
        description: parsed.error.flatten().fieldErrors.description?.[0],
      },
    };
  }

  const title = parsed.data.title.trim();
  const descriptionValue = parsed.data.description.trim();
  const description = descriptionValue.length > 0 ? descriptionValue : null;

  const isFreePlan = has({ plan: BILLING_PLANS.FREE_USER });
  const hasThreeDeckLimit = has({ feature: BILLING_FEATURES.THREE_DECK_LIMIT });
  const hasUnlimitedDecks = has({ feature: BILLING_FEATURES.UNLIMITED_DECKS });
  const shouldEnforceDeckLimit = !hasUnlimitedDecks && (isFreePlan || hasThreeDeckLimit);
  if (shouldEnforceDeckLimit) {
    const currentDeckCount = await countDecksForUser(userId);
    if (currentDeckCount >= FREE_DECK_LIMIT) {
      return {
        ok: false,
        error: "Free plan users can create up to 3 decks. Upgrade to Pro for unlimited decks.",
      };
    }
  }

  const createdDeck = await insertDeck(userId, {
    title,
    description,
  });

  if (!createdDeck) {
    return { ok: false, error: "Failed to create deck" };
  }

  revalidatePath("/dashboard");

  return { ok: true, deckId: createdDeck.id };
}

type UpdateDeckResult =
  | { ok: true }
  | { ok: false; error: string; fieldErrors?: Partial<Record<"title" | "description", string>> };

export async function updateDeck(input: UpdateDeckInput): Promise<UpdateDeckResult> {
  const { userId } = await auth();
  if (!userId) {
    return { ok: false, error: "Unauthorized" };
  }

  const parsed = updateDeckSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Invalid input",
      fieldErrors: {
        title: parsed.error.flatten().fieldErrors.title?.[0],
        description: parsed.error.flatten().fieldErrors.description?.[0],
      },
    };
  }

  const title = parsed.data.title.trim();
  const descriptionValue = parsed.data.description.trim();
  const description = descriptionValue.length > 0 ? descriptionValue : null;

  const updatedDeck = await updateDeckByIdForUser(userId, parsed.data.deckId, {
    title,
    description,
  });

  if (!updatedDeck) {
    return { ok: false, error: "Deck not found" };
  }

  revalidatePath(`/decks/${parsed.data.deckId}`);
  revalidatePath(`/decks/${parsed.data.deckId}/study`);
  revalidatePath("/dashboard");

  return { ok: true };
}

type DeleteDeckResult = { ok: true; deckId: string } | { ok: false; error: string };

export async function deleteDeck(input: DeleteDeckInput): Promise<DeleteDeckResult> {
  const { userId } = await auth();
  if (!userId) {
    return { ok: false, error: "Unauthorized" };
  }

  const parsed = deleteDeckSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Invalid input" };
  }

  const deletedDeck = await deleteDeckByIdForUser(userId, parsed.data.deckId);
  if (!deletedDeck) {
    return { ok: false, error: "Deck not found" };
  }

  revalidatePath("/dashboard");
  revalidatePath(`/decks/${parsed.data.deckId}`);
  revalidatePath(`/decks/${parsed.data.deckId}/study`);

  return { ok: true, deckId: parsed.data.deckId };
}
