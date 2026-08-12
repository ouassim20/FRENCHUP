import * as React from "react";
import { cn } from "@/lib/utils";

function makePart(defaultClassName: string) {
  const Component = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
    ({ className, ...props }, ref) => (
      <div ref={ref} className={cn(defaultClassName, className)} {...props} />
    )
  );
  Component.displayName = "CardPart";
  return Component;
}

export const Card = makePart("rounded-xl border bg-card text-card-foreground shadow-sm");
export const CardHeader = makePart("flex flex-col space-y-1.5 p-6");
export const CardTitle = makePart("text-2xl font-semibold leading-none tracking-tight");
export const CardDescription = makePart("text-sm text-muted-foreground");
export const CardContent = makePart("p-6 pt-0");
export const CardFooter = makePart("flex items-center p-6 pt-0");
