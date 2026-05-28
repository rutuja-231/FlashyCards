"use client";

import { type FormEvent, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { createDeck } from "@/actions/decks";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function CreateDeckDialog() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [titleError, setTitleError] = useState<string | null>(null);
  const [descriptionError, setDescriptionError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const onOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);
    if (nextOpen) {
      setError(null);
      setTitleError(null);
      setDescriptionError(null);
      setTitle("");
      setDescription("");
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setTitleError(null);
    setDescriptionError(null);

    startTransition(async () => {
      const result = await createDeck({ title, description });
      if (!result.ok) {
        setError(result.error);
        setTitleError(result.fieldErrors?.title ?? null);
        setDescriptionError(result.fieldErrors?.description ?? null);
        return;
      }

      setOpen(false);
      router.push(`/decks/${result.deckId}`);
      router.refresh();
    });
  };

  return (
    <>
      <Button variant="outline" onClick={() => onOpenChange(true)}>
        + Create New Deck
      </Button>

      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create deck</DialogTitle>
            <DialogDescription>
              Add a new deck to organize your flashcards.
            </DialogDescription>
          </DialogHeader>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label htmlFor="new-deck-title">Title</Label>
              <Input
                id="new-deck-title"
                name="title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                maxLength={200}
                required
              />
              {titleError ? <p className="text-xs text-destructive">{titleError}</p> : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor="new-deck-description">Description</Label>
              <Textarea
                id="new-deck-description"
                name="description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                maxLength={1000}
                rows={4}
                placeholder="Add a short summary for this deck"
              />
              {descriptionError ? <p className="text-xs text-destructive">{descriptionError}</p> : null}
            </div>

            {error ? <p className="text-sm text-destructive">{error}</p> : null}

            <DialogFooter className="px-0 pb-0">
              <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={isPending}>
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Creating..." : "Create deck"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
