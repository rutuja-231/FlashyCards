import { auth } from "@clerk/nextjs/server";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";

import { StudyInterface } from "@/components/decks/StudyInterface";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { listCardsForDeckForUser } from "@/db/queries/cards";
import { getDeckByIdForUser } from "@/db/queries/decks";

type StudyPageProps = {
  params: Promise<{
    deckId: string;
  }>;
};

export default async function StudyPage({ params }: StudyPageProps) {
  const { userId } = await auth();
  if (!userId) {
    redirect("/sign-in");
  }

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

  return (
    <main className="flex-1 bg-background px-4 py-8 text-foreground sm:px-6 sm:py-10 lg:px-8">
      <section className="mx-auto w-full max-w-4xl space-y-6">
        <div>
          <Link href={`/decks/${deck.id}`} className={buttonVariants({ variant: "ghost", size: "sm" })}>
            ← Back to Deck
          </Link>
        </div>

        {deckCards.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="py-10 text-center">
              <p className="text-sm text-muted-foreground">
                This deck has no cards yet. Add cards first to start studying.
              </p>
            </CardContent>
          </Card>
        ) : (
          <StudyInterface
            deckTitle={deck.title}
            cards={deckCards.map((card) => ({
              id: card.id,
              front: card.front,
              back: card.back,
            }))}
          />
        )}
      </section>
    </main>
  );
}
