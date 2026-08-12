"use client";

import { cn } from "@/lib/utils";

export function SkillCard({
  name,
  value,
  icon,
}: {
  name?: string;
  value: number;
  icon: React.ReactNode | string;
}) {
  return (
    <div className={cn("text-left text-sm", "flex items-start justify-between")}>
      <div className="flex-1">
        <p className="text-primary">{name}</p>
        <p className="text-lg font-medium text-foreground">{value}%</p>
      </div>
      <span className="text-sm">{icon}</span>
    </div>
  );
}
