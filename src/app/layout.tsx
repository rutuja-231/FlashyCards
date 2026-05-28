import type { Metadata } from "next";
import { ClerkProvider, UserButton } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { Poppins } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { TooltipProvider } from "@/components/ui/tooltip";

const poppins = Poppins({
  variable: "--font-poppins-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "FlashyCards",
  description: "Smart flashcards for focused study.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { userId } = await auth();

  return (
    <html lang="en" className={`${poppins.variable} h-full antialiased`}>
      <body className="flex min-h-screen flex-col font-sans">
        <ClerkProvider
          appearance={{
            cssLayerName: "clerk",
          }}
        >
          <TooltipProvider>
            {userId ? (
              <header className="sticky top-0 z-40 shrink-0 border-b border-border/70 bg-background/70 backdrop-blur-lg supports-[backdrop-filter]:bg-background/60">
                <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
                  <Link
                    href="/dashboard"
                    className="text-sm font-semibold tracking-tight text-foreground/90 transition-colors hover:text-foreground"
                  >
                    FlashyCards
                  </Link>
                  <UserButton />
                </div>
              </header>
            ) : null}
            {children}
          </TooltipProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}