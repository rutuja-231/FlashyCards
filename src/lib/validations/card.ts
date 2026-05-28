import { z } from "zod";

export const createCardSchema = z.object({
  deckId: z.string().uuid("Invalid deck id."),
  front: z.string().trim().min(1, "Front is required.").max(5000, "Front is too long."),
  back: z.string().trim().min(1, "Back is required.").max(5000, "Back is too long."),
});

export type CreateCardInput = z.infer<typeof createCardSchema>;

export const updateCardSchema = z.object({
  cardId: z.string().uuid("Invalid card id."),
  front: z.string().trim().min(1, "Front is required.").max(5000, "Front is too long."),
  back: z.string().trim().min(1, "Back is required.").max(5000, "Back is too long."),
});

export type UpdateCardInput = z.infer<typeof updateCardSchema>;

export const deleteCardSchema = z.object({
  cardId: z.string().uuid("Invalid card id."),
});

export type DeleteCardInput = z.infer<typeof deleteCardSchema>;

export const generateAiCardsSchema = z.object({
  deckId: z.string().uuid("Invalid deck id."),
});

export type GenerateAiCardsInput = z.infer<typeof generateAiCardsSchema>;
