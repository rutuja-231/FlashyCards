import { auth } from "@clerk/nextjs/server";
import { Crown } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

import { CreateDeckDialog } from "@/components/decks/create-deck-dialog";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { listDecksForUser } from "@/db/queries/decks";
import { BILLING_FEATURES, BILLING_PLANS, FREE_DECK_LIMIT } from "@/lib/billing";

export default async function DashboardPage() {
  const { userId, has } = await auth();
  if (!userId) {
    redirect("/sign-in");
  }

  const userDecks = await listDecksForUser(userId);
  const hasUnlimitedDecks = has({ feature: BILLING_FEATURES.UNLIMITED_DECKS });
  const isFreePlan = has({ plan: BILLING_PLANS.FREE_USER });
  const isProPlan = has({ plan: BILLING_PLANS.PRO });
  const hasThreeDeckLimit = has({ feature: BILLING_FEATURES.THREE_DECK_LIMIT });
  const shouldEnforceDeckLimit = !hasUnlimitedDecks && (isFreePlan || hasThreeDeckLimit);
  const canCreateDeck = !shouldEnforceDeckLimit || userDecks.length < FREE_DECK_LIMIT;
  const deckUsageLabel = isProPlan
    ? `Pro Plan - ${userDecks.length} ${userDecks.length === 1 ? "deck" : "decks"}`
    : `${Math.min(userDecks.length, FREE_DECK_LIMIT)}/${FREE_DECK_LIMIT} decks`;

  return (
    <main className="flex-1 bg-background px-4 py-8 text-foreground sm:px-6 sm:py-10 lg:px-8">
      <section className="mx-auto w-full max-w-6xl space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-2">
            <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
              Workspace
            </p>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Your Study Dashboard
            </h1>
            <p className="text-muted-foreground">
              Manage decks, keep cards organized, and jump into focused review instantly.
            </p>
          </div>
          <p className="inline-flex items-center gap-1.5 rounded-md border border-border/70 bg-muted/40 px-2.5 py-1 text-xs font-medium text-muted-foreground">
            {isProPlan ? <Crown className="size-3.5" /> : null}
            {deckUsageLabel}
          </p>
        </div>

        {shouldEnforceDeckLimit ? (
          <Card className="border-border/70 bg-muted/30">
            <CardContent className="flex items-start gap-3 py-4">
              <Crown className="mt-0.5 size-4 text-muted-foreground" />
              <div className="space-y-1 text-sm text-muted-foreground">
                <p>You&apos;re using {Math.min(userDecks.length, FREE_DECK_LIMIT)} of {FREE_DECK_LIMIT} free decks.</p>
                <p>
                  <Link href="/pricing" className="font-medium text-foreground hover:underline">
                    Upgrade to Pro
                  </Link>{" "}
                  for unlimited decks and AI flashcard generation.
                </p>
              </div>
            </CardContent>
          </Card>
        ) : null}

        {userDecks.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex min-h-44 flex-col items-center justify-center gap-3 text-center">
              <p className="text-sm text-muted-foreground">
                No decks yet. Create one to get started.
              </p>
              {canCreateDeck ? (
                <CreateDeckDialog />
              ) : (
                <Link href="/pricing" className={buttonVariants({ variant: "outline" })}>
                  Upgrade to Pro
                </Link>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {userDecks.map((deck) => (
                <li key={deck.id}>
                  <Link href={`/decks/${deck.id}`} className="block">
                    <Card className="h-full border-border/70 transition-all hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-md">
                      <CardHeader>
                        <CardTitle className="line-clamp-2 text-xl leading-tight sm:text-2xl">
                          {deck.title}
                        </CardTitle>
                        {deck.description ? (
                          <CardDescription>{deck.description}</CardDescription>
                        ) : (
                          <CardDescription>No description provided.</CardDescription>
                        )}
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground">
                          {Number(deck.cardCount)} {Number(deck.cardCount) === 1 ? "card" : "cards"} ·{" "}
                          Last updated:{" "}
                          {new Date(deck.updatedAt).toLocaleDateString("en-GB")}
                        </p>
                      </CardContent>
                    </Card>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="flex justify-center">
              {canCreateDeck ? (
                <CreateDeckDialog />
              ) : (
                <Link href="/pricing" className={buttonVariants({ variant: "outline" })}>
                  Upgrade to Pro
                </Link>
              )}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
