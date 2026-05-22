import { currentUser } from "@clerk/nextjs/server";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function DashboardPage() {
  const user = await currentUser();
  const firstName = user?.firstName ?? "there";

  return (
    <main className="min-h-screen bg-background px-6 py-12 text-foreground">
      <section className="mx-auto w-full max-w-4xl space-y-6">
        <div className="space-y-2">
          <p className="text-sm uppercase tracking-wide text-muted-foreground">
            Dashboard
          </p>
          <h1 className="text-3xl font-semibold tracking-tight">
            Welcome back, {firstName}.
          </h1>
          <p className="text-muted-foreground">
            You are signed in and can now start creating and reviewing flashcard
            decks.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader>
              <CardDescription>Decks</CardDescription>
              <CardTitle className="text-2xl font-semibold tabular-nums">
                0
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardDescription>Cards</CardDescription>
              <CardTitle className="text-2xl font-semibold tabular-nums">
                0
              </CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardDescription>Reviews due</CardDescription>
              <CardTitle className="text-2xl font-semibold tabular-nums">
                0
              </CardTitle>
            </CardHeader>
          </Card>
        </div>
      </section>
    </main>
  );
}
