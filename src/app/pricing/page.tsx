import { PricingTable } from "@clerk/nextjs";

import { Card, CardContent } from "@/components/ui/card";

export default function PricingPage() {
  return (
    <main className="flex-1 px-4 py-10 sm:px-6 lg:px-8">
      <section className="mx-auto w-full max-w-4xl space-y-6">
        <div className="space-y-3 text-center">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Choose Your Plan</h1>
          <p className="mx-auto max-w-xl text-muted-foreground">
            Unlock the full potential of your flashcard learning experience with our flexible pricing
            options
          </p>
        </div>

        <Card className="mx-auto w-full max-w-3xl">
          <CardContent className="pt-4">
            <div className="mx-auto w-full max-w-2xl origin-top [transform:scale(0.92)]">
              <PricingTable for="user" ctaPosition="bottom" collapseFeatures={false} />
            </div>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
