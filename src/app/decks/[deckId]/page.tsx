import { auth } from "@clerk/nextjs/server";
import { Play, Plus } from "lucide-react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";

import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EditCardDialog } from "@/components/decks/edit-card-dialog";
import { DeleteCardDialog } from "@/components/decks/delete-card-dialog";
import { EditDeckDialog } from "@/components/decks/edit-deck-dialog";
import { DeleteDeckDialog } from "@/components/decks/delete-deck-dialog";
import { AddCardDialog } from "@/components/decks/add-card-dialog";
import { GenerateAiCardsDialog } from "@/components/decks/generate-ai-cards-dialog";
import { listCardsForDeckForUser } from "@/db/queries/cards";
import { getDeckByIdForUser } from "@/db/queries/decks";
import { BILLING_FEATURES } from "@/lib/billing";

type DeckPageProps = {
  params: Promise<{
    deckId: string;
  }>;
};

export default async function DeckPage({ params }: DeckPageProps) {
  const { userId, has } = await auth();
  if (!userId) {
    redirect("/sign-in");
  }

  const canUseAi = has({ feature: BILLING_FEATURES.AI_FLASHCARD_GENERATION });

  const parsedDeckId = z
    .string()
    .uuid()
    .safeParse((await params).deckId);

  if (!parsedDeckId.success) {
    notFound();
  }

  const deckId = parsedDeckId.data;

  const [deck, deckCards] = await Promise.all([
    getDeckByIdForUser(userId, deckId),
    listCardsForDeckForUser(userId, deckId),
  ]);

  if (!deck) {
    notFound();
  }

  const hasDeckDescription = Boolean(deck.description?.trim());

  return (
    <main className="flex-1 bg-background px-4 py-8 text-foreground sm:px-6 sm:py-10 lg:px-8">
      <section className="mx-auto w-full max-w-6xl space-y-6 sm:space-y-8">
        <div>
          <Link
            href="/dashboard"
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            ← Back to Dashboard
          </Link>
        </div>

        <Card className="border-border/70">
          <CardHeader>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="space-y-2">
                <CardTitle className="text-2xl leading-tight sm:text-3xl">
                  {deck.title}
                </CardTitle>
                {deck.description ? (
                  <CardDescription>{deck.description}</CardDescription>
                ) : (
                  <CardDescription>No description provided.</CardDescription>
                )}
              </div>
              <div className="flex items-center gap-2">
                <EditDeckDialog
                  deckId={deck.id}
                  initialTitle={deck.title}
                  initialDescription={deck.description}
                />
                <DeleteDeckDialog deckId={deck.id} />
              </div>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-1 border-t border-border/60 pt-3 text-sm text-muted-foreground">
              <p>{Number(deck.cardCount)} cards</p>
              <p>Created {new Date(deck.createdAt).toLocaleDateString("en-GB")}</p>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 border-t pt-6">
            <div className="flex">
              {deckCards.length === 0 ? (
                <AddCardDialog
                  deckId={deck.id}
                  buttonLabel="Add cards to start studying"
                  buttonVariant="secondary"
                  buttonSize="default"
                  buttonClassName="w-full"
                />
              ) : (
                <Link
                  href={`/decks/${deck.id}/study`}
                  className={`${buttonVariants({ variant: "secondary" })} w-full`}
                >
                  <Play className="size-4" />
                  Start Study Session
                </Link>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4 sm:space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-semibold">Cards</h2>
            <div className="flex flex-wrap items-center gap-2">
              {deckCards.length > 0 ? (
                <GenerateAiCardsDialog
                  deckId={deck.id}
                  canUseAi={canUseAi}
                  hasDeckDescription={hasDeckDescription}
                />
              ) : null}
              {deckCards.length > 0 ? <AddCardDialog deckId={deck.id} buttonLabel="+ Add Card" /> : null}
            </div>
          </div>
          {deckCards.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center gap-3 pt-4 pb-6 text-center">
                <AddCardDialog
                  deckId={deck.id}
                  buttonLabel="Add card"
                  buttonContent={<Plus className="size-8" />}
                  buttonVariant="ghost"
                  buttonSize="icon"
                  buttonClassName="size-16 rounded-full border text-muted-foreground hover:text-foreground"
                />
                <p className="text-lg font-semibold">No cards yet</p>
                <p className="text-sm text-muted-foreground">Add your first flashcard to start studying</p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <AddCardDialog deckId={deck.id} buttonLabel="+ Add Your First Card" />
                  <GenerateAiCardsDialog
                    deckId={deck.id}
                    canUseAi={canUseAi}
                    hasDeckDescription={hasDeckDescription}
                    buttonLabel="+ Generate with AI"
                    buttonSize="sm"
                  />
                </div>
              </CardContent>
            </Card>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {deckCards.map((card) => (
                <li key={card.id}>
                  <Card className="h-full border-border/70">
                    <CardHeader>
                      <div className="flex justify-end gap-2">
                        <EditCardDialog cardId={card.id} initialFront={card.front} initialBack={card.back} />
                        <DeleteCardDialog cardId={card.id} />
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="space-y-1">
                        <p className="text-sm font-medium">Front</p>
                        <p className="min-h-14 rounded-md bg-muted px-3 py-2 text-sm text-muted-foreground">
                          {card.front}
                        </p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm font-medium">Back</p>
                        <p className="min-h-14 rounded-md bg-muted px-3 py-2 text-sm text-muted-foreground">
                          {card.back}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </main>
  );
}
