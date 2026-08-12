import { Sparkles } from "lucide-react";
export function XPBadge({ xp = 0 }: { xp?: number }) {
  return <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary"><Sparkles className="h-3.5 w-3.5" />{xp} XP</span>;
}
