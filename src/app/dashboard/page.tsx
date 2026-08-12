"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Activity, BookOpen, CheckCircle, Play, Sparkles, Target, TrendingUp } from "lucide-react";
import { useAuth } from "@/lib/auth/provider";
import { isSupabaseConfigured, supabase } from "@/lib/supabase/client";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress-bar";
import { StreakBadge } from "@/components/ui/streak-badge";
import { XPBadge } from "@/components/ui/xp-badge";

interface DashboardStats {
  lessonsCompleted: number;
  correctExercises: number;
  totalAttempts: number;
  currentStreak: number;
  totalXp: number;
  todayCompleted: number;
  todayTarget: number;
}

const initialStats: DashboardStats = {
  lessonsCompleted: 0,
  correctExercises: 0,
  totalAttempts: 0,
  currentStreak: 0,
  totalXp: 0,
  todayCompleted: 0,
  todayTarget: 20,
};

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [stats, setStats] = useState(initialStats);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && isSupabaseConfigured && !user) {
      router.replace("/login");
    }
  }, [loading, router, user]);

  const loadStats = useCallback(async () => {
    if (!user || !isSupabaseConfigured) return;
    const today = new Date().toISOString().slice(0, 10);
    const [progress, attempts, profile, activity] = await Promise.all([
      supabase.from("user_lesson_progress").select("status").eq("user_id", user.id),
      supabase.from("exercise_attempts").select("is_correct").eq("user_id", user.id),
      supabase.from("user_stats").select("total_xp,current_streak").eq("user_id", user.id).maybeSingle(),
      supabase.from("daily_activity").select("exercises_completed").eq("user_id", user.id).eq("date", today).maybeSingle(),
    ]);
    const firstError = progress.error || attempts.error || profile.error || activity.error;
    if (firstError) {
      setNotice("Certaines statistiques n’ont pas pu être chargées.");
      return;
    }
    setStats({
      lessonsCompleted: progress.data?.filter((row) => row.status === "completed" || row.status === "mastered").length ?? 0,
      correctExercises: attempts.data?.filter((row) => row.is_correct).length ?? 0,
      totalAttempts: attempts.data?.length ?? 0,
      currentStreak: profile.data?.current_streak ?? 0,
      totalXp: profile.data?.total_xp ?? 0,
      todayCompleted: activity.data?.exercises_completed ?? 0,
      todayTarget: 20,
    });
  }, [user]);

  useEffect(() => {
    // The callback performs asynchronous reads before updating dashboard state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadStats();
  }, [loadStats]);

  if (loading || (isSupabaseConfigured && !user)) return <div className="flex min-h-screen items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" /></div>;

  const accuracy = stats.totalAttempts ? Math.round((stats.correctExercises / stats.totalAttempts) * 100) : 0;
  const goalPercent = Math.round((stats.todayCompleted / stats.todayTarget) * 100);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="min-w-0 flex-1 p-5 md:p-8">
          <div className="mb-8">
            <p className="text-sm font-medium text-primary">Tableau de bord</p>
            <h1 className="mt-1 text-3xl font-bold">Bonjour, {user?.user_metadata?.first_name || user?.email?.split("@")[0] || "apprenant"} !</h1>
            <p className="mt-2 text-muted-foreground">Prêt à faire progresser votre français aujourd’hui ?</p>
          </div>
          {!isSupabaseConfigured && <div className="mb-6 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">Mode aperçu : configurez Supabase dans <code>.env.local</code> pour enregistrer votre progression.</div>}
          {notice && <div className="mb-6 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">{notice}</div>}

          <Card className="mb-6">
            <CardHeader><CardTitle className="flex items-center gap-2"><Target className="h-5 w-5 text-primary" />Objectif du jour</CardTitle><CardDescription>{stats.todayCompleted} exercices sur {stats.todayTarget}</CardDescription></CardHeader>
            <CardContent><ProgressBar value={goalPercent} label={`${Math.min(goalPercent, 100)} % atteint`} /></CardContent>
          </Card>

          <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Leçons terminées" value={stats.lessonsCompleted} icon={<BookOpen />} />
            <StatCard label="Précision" value={`${accuracy} %`} icon={<CheckCircle />} />
            <StatCard label="Série actuelle" value={<StreakBadge streak={stats.currentStreak} />} icon={<Activity />} />
            <StatCard label="Expérience" value={<XPBadge xp={stats.totalXp} />} icon={<TrendingUp />} />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader><CardTitle>Continuer à apprendre</CardTitle><CardDescription>Reprenez avec une leçon fondamentale du niveau A1.</CardDescription></CardHeader>
              <CardContent><Button className="gap-2" onClick={() => router.push("/lesson/present-indicatif")}><Play className="h-4 w-4" />Commencer la leçon</Button></CardContent>
            </Card>
            <Card id="practice">
              <CardHeader><CardTitle className="flex items-center gap-2"><Sparkles className="h-5 w-5 text-primary" />Conseil du jour</CardTitle></CardHeader>
              <CardContent className="text-sm leading-6 text-muted-foreground">Travaillez par sessions courtes et régulières. Relire l’explication après une erreur aide davantage que répéter la réponse sans contexte.</CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon }: { label: string; value: React.ReactNode; icon: React.ReactElement }) {
  return <Card><CardContent className="flex items-center justify-between p-5"><div><p className="mb-2 text-sm text-muted-foreground">{label}</p><div className="text-2xl font-bold">{value}</div></div><span className="text-primary [&>svg]:h-7 [&>svg]:w-7">{icon}</span></CardContent></Card>;
}
