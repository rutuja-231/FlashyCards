"use client";

import { type FormEvent, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { updateCard } from "@/actions/cards";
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

type EditCardDialogProps = {
  cardId: string;
  initialFront: string;
  initialBack: string;
};

export function EditCardDialog({ cardId, initialFront, initialBack }: EditCardDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [front, setFront] = useState(initialFront);
  const [back, setBack] = useState(initialBack);
  const [error, setError] = useState<string | null>(null);
  const [frontError, setFrontError] = useState<string | null>(null);
  const [backError, setBackError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const onOpenChange = (nextOpen: boolean) => {
    setOpen(nextOpen);

    if (nextOpen) {
      setFront(initialFront);
      setBack(initialBack);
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
      const result = await updateCard({
        cardId,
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
      <Button variant="outline" size="sm" onClick={() => onOpenChange(true)}>
        Edit
      </Button>

      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit card</DialogTitle>
            <DialogDescription>Update the front and back text for this card.</DialogDescription>
          </DialogHeader>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label htmlFor={`card-front-${cardId}`}>Front</Label>
              <Textarea
                id={`card-front-${cardId}`}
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
              <Label htmlFor={`card-back-${cardId}`}>Back</Label>
              <Textarea
                id={`card-back-${cardId}`}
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
                {isPending ? "Saving..." : "Save changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
