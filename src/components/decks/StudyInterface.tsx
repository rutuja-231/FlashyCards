"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

type StudyCard = {
  id: string;
  front: string;
  back: string;
};

type StudyInterfaceProps = {
  deckTitle: string;
  cards: StudyCard[];
};

export function StudyInterface({ deckTitle, cards }: StudyInterfaceProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showBack, setShowBack] = useState(false);

  const currentCard = cards[currentIndex];
  const progressText = useMemo(() => `${currentIndex + 1} / ${cards.length}`, [currentIndex, cards.length]);

  const handlePrevious = useCallback(() => {
    setShowBack(false);
    setCurrentIndex((index) => Math.max(index - 1, 0));
  }, []);

  const handleNext = useCallback(() => {
    setShowBack(false);
    setCurrentIndex((index) => Math.min(index + 1, cards.length - 1));
  }, [cards.length]);

  const handleFlip = useCallback(() => {
    setShowBack((current) => !current);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)
      ) {
        return;
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        handlePrevious();
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        handleNext();
      }

      if (event.key === " " || event.code === "Space") {
        event.preventDefault();
        handleFlip();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [handleFlip, handleNext, handlePrevious]);

  return (
    <Card className="border-border/70">
      <CardHeader className="space-y-2">
        <CardDescription>{deckTitle}</CardDescription>
        <CardTitle className="text-xl sm:text-2xl">Study session</CardTitle>
        <p className="text-sm text-muted-foreground">{progressText}</p>
      </CardHeader>
      <CardContent className="space-y-4 border-t pt-6">
        <button
          type="button"
          onClick={handleFlip}
          className="w-full space-y-2 text-left"
          aria-label="Flip card"
        >
          <p className="text-sm font-medium">{showBack ? "Back" : "Front"}</p>
          <div className="min-h-[80px] rounded-lg bg-muted px-4 py-4 text-sm leading-relaxed text-foreground/90 sm:min-h-[100px]">
            {showBack ? currentCard.back : currentCard.front}
          </div>
        </button>

        <div className="grid gap-2 sm:grid-cols-3">
          <Button
            className="w-full"
            variant="outline"
            onClick={handlePrevious}
            disabled={currentIndex === 0}
          >
            Previous
          </Button>
          <Button className="w-full" variant="secondary" onClick={handleFlip}>
            {showBack ? "Show front" : "Show back"}
          </Button>
          <Button className="w-full" onClick={handleNext} disabled={currentIndex === cards.length - 1}>
            Next
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
