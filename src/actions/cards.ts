"use server";

import { auth } from "@clerk/nextjs/server";
import { openai } from "@ai-sdk/openai";
import { generateText, NoObjectGeneratedError, Output } from "ai";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import {
  deleteCardByIdForUser,
  insertCardForDeckForUser,
  insertCardsForDeckForUser,
  updateCardByIdForUser,
} from "@/db/queries/cards";
import { getDeckByIdForUser } from "@/db/queries/decks";
import { BILLING_FEATURES } from "@/lib/billing";
import {
  createCardSchema,
  type CreateCardInput,
  deleteCardSchema,
  type DeleteCardInput,
  generateAiCardsSchema,
  type GenerateAiCardsInput,
  type UpdateCardInput,
  updateCardSchema,
} from "@/lib/validations/card";

type CreateCardResult =
  | { ok: true; cardId: string }
  | { ok: false; error: string; fieldErrors?: Partial<Record<"front" | "back", string>> };

export async function createCard(input: CreateCardInput): Promise<CreateCardResult> {
  const { userId } = await auth();
  if (!userId) {
    return { ok: false, error: "Unauthorized" };
  }

  const parsed = createCardSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Invalid input",
      fieldErrors: {
        front: parsed.error.flatten().fieldErrors.front?.[0],
        back: parsed.error.flatten().fieldErrors.back?.[0],
      },
    };
  }

  const front = parsed.data.front.trim();
  const back = parsed.data.back.trim();

  const createdCard = await insertCardForDeckForUser(userId, parsed.data.deckId, { front, back });
  if (!createdCard) {
    return { ok: false, error: "Deck not found" };
  }

  revalidatePath(`/decks/${createdCard.deckId}`);
  revalidatePath(`/decks/${createdCard.deckId}/study`);
  revalidatePath("/dashboard");

  return { ok: true, cardId: createdCard.id };
}

type UpdateCardResult =
  | { ok: true }
  | { ok: false; error: string; fieldErrors?: Partial<Record<"front" | "back", string>> };

export async function updateCard(input: UpdateCardInput): Promise<UpdateCardResult> {
  const { userId } = await auth();
  if (!userId) {
    return { ok: false, error: "Unauthorized" };
  }

  const parsed = updateCardSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: "Invalid input",
      fieldErrors: {
        front: parsed.error.flatten().fieldErrors.front?.[0],
        back: parsed.error.flatten().fieldErrors.back?.[0],
      },
    };
  }

  const front = parsed.data.front.trim();
  const back = parsed.data.back.trim();

  const updatedCard = await updateCardByIdForUser(userId, parsed.data.cardId, {
    front,
    back,
  });

  if (!updatedCard) {
    return { ok: false, error: "Card not found" };
  }

  revalidatePath(`/decks/${updatedCard.deckId}`);
  revalidatePath("/dashboard");

  return { ok: true };
}

type DeleteCardResult = { ok: true } | { ok: false; error: string };

export async function deleteCard(input: DeleteCardInput): Promise<DeleteCardResult> {
  const { userId } = await auth();
  if (!userId) {
    return { ok: false, error: "Unauthorized" };
  }

  const parsed = deleteCardSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Invalid input" };
  }

  const deletedCard = await deleteCardByIdForUser(userId, parsed.data.cardId);
  if (!deletedCard) {
    return { ok: false, error: "Card not found" };
  }

  revalidatePath(`/decks/${deletedCard.deckId}`);
  revalidatePath(`/decks/${deletedCard.deckId}/study`);
  revalidatePath("/dashboard");

  return { ok: true };
}

const aiGeneratedCardsSchema = z.object({
  cards: z
    .array(
      z.object({
        front: z
          .string()
          .describe("Front side question or prompt text for one flashcard."),
        back: z
          .string()
          .describe("Back side answer or explanation for one flashcard."),
      }),
    )
    .length(10)
    .describe("List of 10 generated flashcards."),
});

type GenerateAiCardsResult = { ok: true; createdCount: number } | { ok: false; error: string };

export async function generateAiCards(input: GenerateAiCardsInput): Promise<GenerateAiCardsResult> {
  const { userId, has } = await auth();
  if (!userId) {
    return { ok: false, error: "Unauthorized" };
  }

  const parsed = generateAiCardsSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Invalid input" };
  }

  const canUseAi = has({ feature: BILLING_FEATURES.AI_FLASHCARD_GENERATION });
  if (!canUseAi) {
    return { ok: false, error: "This feature requires Pro. Upgrade on the pricing page." };
  }

  const deck = await getDeckByIdForUser(userId, parsed.data.deckId);
  if (!deck) {
    return { ok: false, error: "Deck not found" };
  }

  if (!deck.title.trim() || !deck.description?.trim()) {
    return { ok: false, error: "Add a deck title and description first before generating AI cards." };
  }

  try {
    const { output } = await generateText({
      model: openai("gpt-4o-mini"),
      output: Output.object({
        name: "Flashcards",
        description: "Flashcards generated for spaced repetition study.",
        schema: aiGeneratedCardsSchema,
      }),
      prompt: [
        "You create high-quality study flashcards optimized for fast recall.",
        `Deck title: ${deck.title}`,
        `Deck description: ${deck.description}`,
        "Generate exactly 10 distinct flashcards based only on the deck title and deck description.",
        "First infer the intended study style from the deck context before writing cards.",
        "Requirements:",
        "- Keep each front concise and unambiguous. Prefer atomic prompts over long sentences.",
        "- Keep each back short and direct. Avoid extra explanation unless the concept requires it.",
        "- Do not repeat the question wording in the answer.",
        "- Do not use filler phrases like 'X in Indonesian is ...' or 'It denotes ...'.",
        "- Do not wrap single-word answers in quotes unless quotes are part of the content.",
        "- If the deck is language learning (vocabulary, phrases, translation, grammar drills), use translation-style cards only:",
        "  - Front: source language word/phrase/sentence only (no extra wording like 'What is the translation of...').",
        "  - Back: direct target-language translation only.",
        "  - No definitions, explanations, usage notes, or extra context on the back.",
        "  - Keep punctuation minimal and preserve accents/diacritics.",
        "- If the deck is not language learning, use normal study cards with concise but complete answers.",
        "- Avoid duplicates and near-duplicates.",
        "- Return exactly 10 cards.",
        "Examples for language deck (English -> Indonesian):",
        "- GOOD front: car | GOOD back: mobil",
        "- GOOD front: Where is the train station? | GOOD back: Di mana stasiun kereta?",
        "- BAD back: 'Car' in Indonesian is 'mobil.' It denotes a motor vehicle.",
      ].join("\n"),
    });

    const normalizedCards = output.cards
      .map((card) => ({
        front: card.front.trim(),
        back: card.back.trim(),
      }))
      .filter((card) => card.front.length > 0 && card.back.length > 0)
      .slice(0, 10);

    if (normalizedCards.length !== 10) {
      return { ok: false, error: "Could not generate exactly 10 cards. Please try again." };
    }

    const insertedCards = await insertCardsForDeckForUser(userId, parsed.data.deckId, normalizedCards);
    if (!insertedCards) {
      return { ok: false, error: "Deck not found" };
    }

    revalidatePath(`/decks/${parsed.data.deckId}`);
    revalidatePath(`/decks/${parsed.data.deckId}/study`);
    revalidatePath("/dashboard");

    return { ok: true, createdCount: insertedCards.length };
  } catch (error) {
    if (NoObjectGeneratedError.isInstance(error)) {
      return {
        ok: false,
        error: "Could not generate structured flashcards. Please try again with a clearer topic.",
      };
    }

    return { ok: false, error: "AI generation failed. Please try again." };
  }
}
