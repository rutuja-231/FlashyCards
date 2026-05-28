import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

import { HomeAuthButtons } from "@/components/home-auth-buttons";

export default async function Home() {
  const { userId } = await auth();
  if (userId) {
    redirect("/dashboard");
  }

  return (
    <main className="relative flex flex-1 items-center justify-center overflow-hidden bg-background px-4 py-14 sm:px-6 lg:px-8">
      <div className="absolute inset-x-0 top-[-12rem] -z-10 h-[24rem] bg-gradient-to-b from-primary/25 via-accent/10 to-transparent blur-3xl" />
      <div className="mx-auto w-full max-w-3xl rounded-3xl border border-border/70 bg-card/90 px-6 py-12 text-center shadow-[0_24px_90px_-45px_color-mix(in_oklch,var(--primary)_60%,transparent)] backdrop-blur sm:px-10 sm:py-14">
        <div className="flex flex-col gap-3">
          <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
            Study better, faster
          </p>
          <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
            FlashyCards
          </h1>
          <p className="mx-auto max-w-xl text-base text-muted-foreground sm:text-lg">
            Build focused decks, review consistently, and keep every study session clean and distraction-free.
          </p>
        </div>
        <div className="mt-8 flex justify-center">
          <HomeAuthButtons />
        </div>
      </div>
    </main>
  );
}
