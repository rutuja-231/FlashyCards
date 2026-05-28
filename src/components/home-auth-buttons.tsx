"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";

export function HomeAuthButtons() {
  return (
    <div className="flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
      <Button
        className="w-full sm:w-auto"
        size="lg"
        variant="outline"
        nativeButton={false}
        render={<Link href="/sign-in" />}
      >
        Sign in
      </Button>
      <Button
        className="w-full sm:w-auto"
        size="lg"
        nativeButton={false}
        render={<Link href="/sign-up" />}
      >
        Sign up
      </Button>
    </div>
  );
}
