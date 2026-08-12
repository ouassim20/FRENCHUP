import { Flame } from "lucide-react";
export function StreakBadge({ streak = 0 }: { streak?: number }) {
  return <span className="inline-flex items-center gap-1 rounded-full bg-orange-500/10 px-2.5 py-1 text-xs font-semibold text-orange-600"><Flame className="h-3.5 w-3.5" />{streak} j</span>;
}
