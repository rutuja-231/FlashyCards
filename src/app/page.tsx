import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="min-h-screen bg-background text-foreground">
      <section className="mx-auto flex w-full max-w-3xl flex-col gap-3 px-6 py-16">
        <p className="text-sm uppercase tracking-wide text-muted-foreground">
          FlashyCards
        </p>
        <h1 className="text-4xl font-semibold tracking-tight">
          Build and review smarter flashcards.
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          Project rebuilt with the requested src-first structure and Poppins as
          the only app font.
        </p>
        <div className="pt-4">
          <Button render={<Link href="/dashboard" />}>Open dashboard</Button>
        </div>
      </section>
    </main>
  );
}