"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { generateAiCards } from "@/actions/cards";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

type GenerateAiCardsDialogProps = {
  deckId: string;
  canUseAi: boolean;
  hasDeckDescription: boolean;
  buttonLabel?: string;
  buttonSize?: "default" | "sm" | "lg";
  buttonClassName?: string;
};

export function GenerateAiCardsDialog({
  deckId,
  canUseAi,
  hasDeckDescription,
  buttonLabel = "Generate cards with AI",
  buttonSize = "default",
  buttonClassName,
}: GenerateAiCardsDialogProps) {
  const router = useRouter();
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const disabledReason = !canUseAi
    ? "AI generation is a Pro feature. Upgrade on the pricing page to enable this."
    : !hasDeckDescription
      ? "Add a deck description first to generate cards with AI."
      : null;

  const handleGenerate = () => {
    if (disabledReason) {
      return;
    }

    setSuccessMessage(null);
    setError(null);

    startTransition(async () => {
      const result = await generateAiCards({
        deckId,
      });

      if (!result.ok) {
        setError(result.error);
        return;
      }

      setSuccessMessage(`Generated ${result.createdCount} ${result.createdCount === 1 ? "card" : "cards"}.`);
      router.refresh();
    });
  };

  const button = (
    <Button
      variant="outline"
      size={buttonSize}
      className={buttonClassName}
      onClick={handleGenerate}
      disabled={isPending || Boolean(disabledReason)}
    >
      {isPending ? "Generating..." : buttonLabel}
    </Button>
  );

  return (
    <>
      {disabledReason ? (
        <Tooltip>
          <TooltipTrigger render={<span className="inline-flex">{button}</span>} />
          <TooltipContent>{disabledReason}</TooltipContent>
        </Tooltip>
      ) : (
        button
      )}
      {successMessage ? <p className="mt-2 text-xs text-emerald-600">{successMessage}</p> : null}
      {error ? <p className="mt-2 text-xs text-destructive">{error}</p> : null}
    </>
  );
}
