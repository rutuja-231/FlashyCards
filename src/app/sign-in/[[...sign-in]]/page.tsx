import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <main className="relative flex flex-1 items-center justify-center overflow-hidden bg-background px-4 py-10 sm:px-6 lg:px-8">
      <div className="absolute inset-x-0 top-[-10rem] -z-10 h-[20rem] bg-gradient-to-b from-primary/25 via-accent/10 to-transparent blur-3xl" />
      <div className="w-full max-w-md">
        <SignIn
          fallbackRedirectUrl="/dashboard"
          signUpFallbackRedirectUrl="/dashboard"
          appearance={{
            elements: {
              card: "border border-border/70 shadow-[0_24px_90px_-45px_color-mix(in_oklch,var(--primary)_60%,transparent)]",
            },
          }}
        />
      </div>
    </main>
  );
}
