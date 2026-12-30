import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

// The parent row/card is positioned; controls above the overlay stay independent.
export function RecordLink({ className, ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      {...props}
      prefetch={false}
      className={cn(
        "hover:underline after:absolute after:inset-0 after:z-10 after:rounded-sm focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring",
        className,
      )}
    />
  );
}
