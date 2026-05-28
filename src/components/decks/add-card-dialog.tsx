"use client";

import { type FormEvent, type ReactNode, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { createCard } from "@/actions/cards";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type AddCardDialogProps = {
  deckId: string;
  buttonLabel?: string;
  buttonContent?: ReactNode;
  buttonVariant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  buttonSize?: "default" | "sm" | "lg" | "icon";
  buttonClassName?: string;
};

export function AddCardDialog({
  deckId,
  buttonLabel = "Add Card",
  buttonContent,
  buttonVariant = "outline",
  buttonSize = "sm",
  buttonClassName,
}: AddCardDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [front, setFront] = useState("");
  const [back, setBack] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [frontError, setFrontError] = useState<string | null>(null);
  const [backError, setBackError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const onOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);

    if (nextOpen) {
      setFront("");
      setBack("");
      setError(null);
      setFrontError(null);
      setBackError(null);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setFrontError(null);
    setBackError(null);

    startTransition(async () => {
      const result = await createCard({
        deckId,
        front,
        back,
      });

      if (!result.ok) {
        setError(result.error);
        setFrontError(result.fieldErrors?.front ?? null);
        setBackError(result.fieldErrors?.back ?? null);
        return;
      }

      setOpen(false);
      router.refresh();
    });
  };

  return (
    <>
      <Button
        variant={buttonVariant}
        size={buttonSize}
        className={cn(buttonClassName)}
        onClick={() => onOpenChange(true)}
      >
        {buttonContent ?? buttonLabel}
      </Button>

      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Add card</DialogTitle>
            <DialogDescription>Create a new flashcard for this deck.</DialogDescription>
          </DialogHeader>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label htmlFor={`new-card-front-${deckId}`}>Front</Label>
              <Textarea
                id={`new-card-front-${deckId}`}
                name="front"
                value={front}
                onChange={(event) => setFront(event.target.value)}
                maxLength={5000}
                rows={4}
                required
              />
              {frontError ? <p className="text-xs text-destructive">{frontError}</p> : null}
            </div>

            <div className="space-y-2">
              <Label htmlFor={`new-card-back-${deckId}`}>Back</Label>
              <Textarea
                id={`new-card-back-${deckId}`}
                name="back"
                value={back}
                onChange={(event) => setBack(event.target.value)}
                maxLength={5000}
                rows={4}
                required
              />
              {backError ? <p className="text-xs text-destructive">{backError}</p> : null}
            </div>

            {error ? <p className="text-sm text-destructive">{error}</p> : null}

            <DialogFooter className="px-0 pb-0">
              <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={isPending}>
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Adding..." : "Add card"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
