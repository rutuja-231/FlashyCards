import { z } from "zod";

export const createDeckSchema = z.object({
  title: z.string().trim().min(1, "Title is required.").max(200, "Title is too long."),
  description: z
    .string()
    .trim()
    .max(1000, "Description is too long.")
    .optional()
    .transform((value) => value ?? ""),
});

export type CreateDeckInput = z.infer<typeof createDeckSchema>;

export const updateDeckSchema = z.object({
  deckId: z.string().uuid("Invalid deck id."),
  title: z.string().trim().min(1, "Title is required.").max(200, "Title is too long."),
  description: z
    .string()
    .trim()
    .max(1000, "Description is too long.")
    .optional()
    .transform((value) => value ?? ""),
});

export type UpdateDeckInput = z.infer<typeof updateDeckSchema>;

export const deleteDeckSchema = z.object({
  deckId: z.string().uuid("Invalid deck id."),
});

export type DeleteDeckInput = z.infer<typeof deleteDeckSchema>;
