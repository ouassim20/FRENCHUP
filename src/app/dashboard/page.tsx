"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BookOpen,
  BookType,
  BriefcaseBusiness,
  CalendarClock,
  CheckCircle,
  Clock3,
  Ear,
  Languages,
  Lightbulb,
  MessageSquareText,
  Mic2,
  NotebookPen,
  Radio,
  RefreshCw,
  Search,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
} from "lucide-react";
import { useAuth } from "@/lib/auth/provider";
import { isSupabaseConfigured, supabase } from "@/lib/supabase/client";
import { getCurriculum } from "@/services/courseService";
import type { LevelCode } from "@/types/course";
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
  mistakesToReview: number;
}

interface CatalogLesson {
  id: string;
  title: string;
  slug: string;
  description: string;
  difficulty: number;
  estimatedMinutes: number;
  progress: number;
  level: string;
  category: "grammar" | "conjugation" | "lexicon" | "professional";
}

interface MistakeItem {
  id: string;
  exerciseId: string;
  prompt: string;
  explanation: string;
  lessonTitle: string;
  lessonSlug: string;
  timesFailed: number;
  nextReviewAt: string | null;
}

const initialStats: DashboardStats = {
  lessonsCompleted: 0,
  correctExercises: 0,
  totalAttempts: 0,
  currentStreak: 0,
  totalXp: 0,
  todayCompleted: 0,
  todayTarget: 20,
  mistakesToReview: 0,
};

const categories = [
  {
    id: "grammar" as const,
    label: "Grammaire",
    description: "Construire des phrases justes et naturelles.",
    icon: BookType,
    accent: "bg-primary/10 text-primary",
  },
  {
    id: "conjugation" as const,
    label: "Conjugaison",
    description: "Maîtriser les temps et les verbes essentiels.",
    icon: Languages,
    accent: "bg-secondary/10 text-secondary",
  },
  {
    id: "lexicon" as const,
    label: "Lexique",
    description: "Enrichir son vocabulaire dans des situations concrètes.",
    icon: MessageSquareText,
    accent: "bg-emerald-500/10 text-emerald-600",
  },
  {
    id: "professional" as const,
    label: "Français professionnel",
    description: "Communiquer, collaborer et évoluer avec aisance au travail.",
    icon: BriefcaseBusiness,
    accent: "bg-sky-500/10 text-sky-600",
  },
];

const levelOptions: Array<{ code: LevelCode; name: string; focus: string }> = [
  { code: "A1", name: "Débutant", focus: "Bases et situations simples" },
  { code: "A2", name: "Élémentaire", focus: "Quotidien et premiers récits" },
  { code: "B1", name: "Intermédiaire", focus: "Autonomie et expression claire" },
  { code: "B2", name: "Avancé", focus: "Nuance et argumentation" },
  { code: "C1", name: "Autonome", focus: "Précision et style" },
];

const learningTips = [
  {
    title: "Un peu chaque jour",
    description: "Préférez 15 minutes quotidiennes à une longue séance isolée. La régularité crée les automatismes.",
    icon: Clock3,
    accent: "bg-primary/10 text-primary",
  },
  {
    title: "Écouter puis imiter",
    description: "Répétez une phrase juste après l’audio en copiant le rythme, les liaisons et l’intonation.",
    icon: Ear,
    accent: "bg-violet-500/10 text-violet-600",
  },
  {
    title: "Parler à voix haute",
    description: "Décrivez votre journée pendant deux minutes. Cherchez d’abord à être clair, puis corrigez-vous.",
    icon: Mic2,
    accent: "bg-rose-500/10 text-rose-600",
  },
  {
    title: "Mémoriser des phrases",
    description: "Notez les mots dans une phrase personnelle : le contexte aide à retenir le sens et la grammaire.",
    icon: NotebookPen,
    accent: "bg-emerald-500/10 text-emerald-600",
  },
  {
    title: "Réviser au bon moment",
    description: "Reprenez une notion après 1, 3, 7 puis 14 jours. Espacez davantage quand la réponse devient facile.",
    icon: RefreshCw,
    accent: "bg-amber-500/10 text-amber-600",
  },
  {
    title: "Transformer les erreurs",
    description: "Pour chaque erreur, écrivez la correction et une nouvelle phrase. Une erreur expliquée devient un repère.",
    icon: Lightbulb,
    accent: "bg-sky-500/10 text-sky-600",
  },
];

function categoryFromModule(slug: string): CatalogLesson["category"] {
  if (slug.includes("francais-professionnel")) return "professional";
  if (slug.includes("grammaire")) return "grammar";
  if (slug.includes("lexique")) return "lexicon";
  return "conjugation";
}

export default function DashboardPage() {
  const router = useRouter();
  const { user, guestProfile, loading } = useAuth();
  const [stats, setStats] = useState(initialStats);
  const [catalog, setCatalog] = useState<CatalogLesson[]>([]);
  const [mistakes, setMistakes] = useState<MistakeItem[]>([]);
  const [selectedLevel, setSelectedLevel] = useState<LevelCode>("A1");
  const [lessonQuery, setLessonQuery] = useState("");
  const [expandedCategories, setExpandedCategories] = useState<Record<CatalogLesson["category"], boolean>>({
    grammar: false,
    conjugation: false,
    lexicon: false,
    professional: false,
  });
  const [notice, setNotice] = useState<string | null>(null);
  const [resolvingMistake, setResolvingMistake] = useState<string | null>(null);
  const [liveStatus, setLiveStatus] = useState<"connecting" | "live" | "offline">("connecting");

  useEffect(() => {
    if (!loading && isSupabaseConfigured && !user && !guestProfile) {
      router.replace("/login");
    }
  }, [guestProfile, loading, router, user]);

  const loadStats = useCallback(async () => {
    if (!user || !isSupabaseConfigured) return;
    const today = new Date().toISOString().slice(0, 10);
    const [progress, attempts, profile, activity, mistakes] = await Promise.all([
      supabase.from("user_lesson_progress").select("status").eq("user_id", user.id),
      supabase.from("exercise_attempts").select("is_correct").eq("user_id", user.id),
      supabase.from("user_stats").select("total_xp,current_streak").eq("user_id", user.id).maybeSingle(),
      supabase.from("daily_activity").select("exercises_completed").eq("user_id", user.id).eq("date", today).maybeSingle(),
      supabase
        .from("user_mistakes")
        .select("id,exercise_id,times_failed,next_review_at,exercises!inner(prompt,explanation,lessons!inner(title,slug))")
        .eq("user_id", user.id)
        .order("next_review_at", { ascending: true }),
    ]);
    const firstError = progress.error || attempts.error || profile.error || activity.error || mistakes.error;
    if (firstError) {
      setNotice("Certaines statistiques n’ont pas pu être chargées.");
      return;
    }
    setNotice(null);
    const mistakeItems = (mistakes.data ?? []).flatMap((row) => {
      const exerciseRelation = Array.isArray(row.exercises) ? row.exercises[0] : row.exercises;
      if (!exerciseRelation) return [];
      const lessonRelation = Array.isArray(exerciseRelation.lessons) ? exerciseRelation.lessons[0] : exerciseRelation.lessons;
      if (!lessonRelation) return [];
      return [{
        id: row.id,
        exerciseId: row.exercise_id,
        prompt: exerciseRelation.prompt,
        explanation: exerciseRelation.explanation || "Relisez la règle, puis réessayez sans regarder la réponse.",
        lessonTitle: lessonRelation.title,
        lessonSlug: lessonRelation.slug,
        timesFailed: row.times_failed,
        nextReviewAt: row.next_review_at,
      }];
    });
    setMistakes(mistakeItems);
    setStats({
      lessonsCompleted: progress.data?.filter((row) => row.status === "completed" || row.status === "mastered").length ?? 0,
      correctExercises: attempts.data?.filter((row) => row.is_correct).length ?? 0,
      totalAttempts: attempts.data?.length ?? 0,
      currentStreak: profile.data?.current_streak ?? 0,
      totalXp: profile.data?.total_xp ?? 0,
      todayCompleted: activity.data?.exercises_completed ?? 0,
      todayTarget: 20,
      mistakesToReview: mistakeItems.length,
    });
  }, [user]);

  const loadCatalog = useCallback(async () => {
    if (!isSupabaseConfigured || loading || (!user && !guestProfile)) return;
    try {
      const curriculum = await getCurriculum();
      const lessons = curriculum.modules.flatMap((module) =>
        module.lessons.map((lesson) => ({
          id: lesson.id,
          title: lesson.title,
          slug: lesson.slug,
          description: lesson.description,
          difficulty: lesson.difficulty,
          estimatedMinutes: lesson.estimatedMinutes,
          progress: lesson.progress ?? 0,
          level: module.level.code,
          category: categoryFromModule(module.slug),
        }))
      );
      setCatalog(lessons);
    } catch {
      setNotice("Le catalogue des leçons n’a pas pu être chargé.");
    }
  }, [guestProfile, loading, user]);

  const resolveMistake = useCallback(async (mistakeId: string) => {
    if (!user || !isSupabaseConfigured || resolvingMistake) return;
    setResolvingMistake(mistakeId);
    const { error } = await supabase
      .from("user_mistakes")
      .delete()
      .eq("id", mistakeId)
      .eq("user_id", user.id);

    if (error) {
      setNotice("Cette erreur n’a pas pu être marquée comme révisée.");
    } else {
      setMistakes((current) => current.filter((mistake) => mistake.id !== mistakeId));
      setStats((current) => ({ ...current, mistakesToReview: Math.max(0, current.mistakesToReview - 1) }));
    }
    setResolvingMistake(null);
  }, [resolvingMistake, user]);

  useEffect(() => {
    // These callbacks perform asynchronous reads before updating dashboard state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadStats();
    void loadCatalog();
  }, [loadCatalog, loadStats]);

  useEffect(() => {
    if (!user || !isSupabaseConfigured) return;

    const refresh = () => void loadStats();
    const channel = supabase
      .channel(`dashboard-stats-${user.id}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "exercise_attempts", filter: `user_id=eq.${user.id}` }, refresh)
      .on("postgres_changes", { event: "*", schema: "public", table: "user_stats", filter: `user_id=eq.${user.id}` }, refresh)
      .on("postgres_changes", { event: "*", schema: "public", table: "daily_activity", filter: `user_id=eq.${user.id}` }, refresh)
      .on("postgres_changes", { event: "*", schema: "public", table: "user_lesson_progress", filter: `user_id=eq.${user.id}` }, () => {
        refresh();
        void loadCatalog();
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "user_mistakes", filter: `user_id=eq.${user.id}` }, refresh)
      .subscribe((status) => {
        if (status === "SUBSCRIBED") setLiveStatus("live");
        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") setLiveStatus("offline");
      });

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [loadCatalog, loadStats, user]);

  if (loading || (isSupabaseConfigured && !user && !guestProfile)) {
    return <div className="flex min-h-screen items-center justify-center"><div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" /></div>;
  }

  const accuracy = stats.totalAttempts ? Math.round((stats.correctExercises / stats.totalAttempts) * 100) : 0;
  const goalPercent = Math.round((stats.todayCompleted / stats.todayTarget) * 100);
  const liveLabel = guestProfile ? "Mode invité" : liveStatus === "live" ? "En direct" : liveStatus === "offline" ? "Hors ligne" : "Synchronisation";
  const displayName = guestProfile?.firstName || user?.user_metadata?.first_name || user?.email?.split("@")[0] || "apprenant";
  const companion = guestProfile?.avatar === "camille"
    ? { name: "Camille", image: "/characters/camille-3d.webp" }
    : { name: "Léo", image: "/characters/leo-3d.webp" };
  const normalizedLessonQuery = lessonQuery.trim().toLocaleLowerCase("fr");
  const levelCatalog = catalog.filter((lesson) => lesson.level === selectedLevel);
  const completedInLevel = levelCatalog.filter((lesson) => lesson.progress >= 100).length;
  const levelProgress = levelCatalog.length
    ? Math.round(levelCatalog.reduce((total, lesson) => total + lesson.progress, 0) / levelCatalog.length)
    : 0;
  const overallProgress = catalog.length
    ? Math.round(catalog.reduce((total, lesson) => total + lesson.progress, 0) / catalog.length)
    : 0;
  const mistakeLessonSlugs = new Set(mistakes.map((mistake) => mistake.lessonSlug));
  const practiceLessons = [...levelCatalog]
    .sort((first, second) => {
      const firstHasMistake = mistakeLessonSlugs.has(first.slug) ? 1 : 0;
      const secondHasMistake = mistakeLessonSlugs.has(second.slug) ? 1 : 0;
      if (firstHasMistake !== secondHasMistake) return secondHasMistake - firstHasMistake;
      const firstStarted = first.progress > 0 && first.progress < 100 ? 1 : 0;
      const secondStarted = second.progress > 0 && second.progress < 100 ? 1 : 0;
      if (firstStarted !== secondStarted) return secondStarted - firstStarted;
      return first.progress - second.progress;
    })
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="min-w-0 flex-1 p-5 md:p-8">
          <section className="learning-hero dashboard-welcome relative mb-8 overflow-hidden rounded-3xl border bg-card px-6 py-8 shadow-sm md:px-10 md:py-10">
            <div className="relative z-10 max-w-2xl lg:max-w-[62%]">
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">Parcours {selectedLevel}</span>
                <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${!guestProfile && liveStatus === "live" ? "text-emerald-600" : "text-muted-foreground"}`}>
                  <Radio className="h-3.5 w-3.5" /> {liveLabel}
                </span>
              </div>
              <h1 className="text-balance text-3xl font-bold tracking-tight md:text-4xl">Bonjour, {displayName}.</h1>
              <p className="mt-3 max-w-xl text-base leading-7 text-muted-foreground">Progressez en français avec des leçons courtes de grammaire, de conjugaison et de lexique, puis observez vos résultats se mettre à jour instantanément.</p>
              {guestProfile && <p className="mt-4 inline-flex rounded-full border border-primary/15 bg-primary/8 px-3 py-1.5 text-xs font-semibold text-primary">{companion.name} vous accompagne aujourd’hui · progression locale</p>}
            </div>
            <div className="dashboard-companion absolute inset-y-0 right-0 w-[42%] sm:w-[34%] lg:w-[36%]" aria-hidden="true">
              <Image src={companion.image} alt="" fill priority sizes="420px" className="object-contain object-bottom drop-shadow-[0_24px_24px_rgba(49,46,129,0.2)]" />
            </div>
          </section>

          {!isSupabaseConfigured && <div className="mb-6 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">Mode aperçu : configurez Supabase dans <code>.env.local</code> pour enregistrer votre progression.</div>}
          {guestProfile && <div className="mb-6 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">Vous explorez FrenchUp en invité. Les leçons sont disponibles, mais la progression synchronisée nécessite un compte.</div>}
          {notice && <div className="mb-6 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">{notice}</div>}

          <section id="progress" className="scroll-mt-20" aria-labelledby="progress-title">
            <div className="mb-4 flex items-end justify-between gap-4">
              <div><p className="text-sm font-semibold text-primary">Progression personnelle</p><h2 id="progress-title" className="mt-1 text-2xl font-bold">Votre tableau de progression</h2></div>
              <span className="hidden items-center gap-2 text-xs text-muted-foreground sm:inline-flex"><span className={`h-2 w-2 rounded-full ${liveStatus === "live" ? "bg-emerald-500" : "bg-amber-400"}`} />{liveLabel}</span>
            </div>

            <div className="mb-5 grid gap-4 lg:grid-cols-3">
              <Card>
                <CardHeader><CardTitle className="flex items-center gap-2 text-lg"><Target className="h-5 w-5 text-primary" />Objectif du jour</CardTitle><CardDescription>{stats.todayCompleted} exercices sur {stats.todayTarget}</CardDescription></CardHeader>
                <CardContent><ProgressBar value={goalPercent} label={`${Math.min(goalPercent, 100)} % atteint`} /></CardContent>
              </Card>
              <Card>
                <CardHeader><CardTitle className="flex items-center gap-2 text-lg"><Trophy className="h-5 w-5 text-amber-500" />Parcours {selectedLevel}</CardTitle><CardDescription>{completedInLevel} leçon{completedInLevel === 1 ? "" : "s"} terminée{completedInLevel === 1 ? "" : "s"} sur {levelCatalog.length}</CardDescription></CardHeader>
                <CardContent><ProgressBar value={levelProgress} label={`${levelProgress} % du niveau`} /></CardContent>
              </Card>
              <Card>
                <CardHeader><CardTitle className="flex items-center gap-2 text-lg"><TrendingUp className="h-5 w-5 text-emerald-600" />Progression globale</CardTitle><CardDescription>Votre avancement sur les {catalog.length || 700} leçons</CardDescription></CardHeader>
                <CardContent><ProgressBar value={overallProgress} label={`${overallProgress} % du parcours`} /></CardContent>
              </Card>
            </div>

            <div className="mb-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <StatCard label="Leçons terminées" value={stats.lessonsCompleted} icon={<BookOpen />} />
              <StatCard label="Précision" value={`${accuracy} %`} icon={<CheckCircle />} />
              <StatCard label="Série actuelle" value={<StreakBadge streak={stats.currentStreak} />} icon={<Activity />} />
              <StatCard label="Expérience" value={<XPBadge xp={stats.totalXp} />} icon={<TrendingUp />} />
            </div>
          </section>

          <section id="tips" className="mb-10 scroll-mt-20" aria-labelledby="tips-title">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-primary">Méthode d’apprentissage</p>
                <h2 id="tips-title" className="mt-1 text-2xl font-bold">Les bons réflexes pour maîtriser le français</h2>
                <p className="mt-2 text-sm text-muted-foreground">Des habitudes simples pour mieux retenir, comprendre et parler avec confiance.</p>
              </div>
              <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700">20 min par jour suffisent</span>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {learningTips.map((tip) => {
                const TipIcon = tip.icon;
                return (
                  <Card key={tip.title} className="overflow-hidden">
                    <CardContent className="flex gap-4 p-5">
                      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tip.accent}`}><TipIcon className="h-5 w-5" /></span>
                      <div>
                        <h3 className="font-semibold">{tip.title}</h3>
                        <p className="mt-1 text-sm leading-6 text-muted-foreground">{tip.description}</p>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>

            <Card className="mt-4 border-primary/20 bg-primary/5">
              <CardContent className="grid gap-4 p-5 sm:grid-cols-4">
                {[
                  ["5 min", "Réviser les erreurs"],
                  ["7 min", "Faire une leçon"],
                  ["5 min", "Écouter et répéter"],
                  ["3 min", "Créer 3 phrases"],
                ].map(([duration, action], index) => (
                  <div key={action} className="flex items-center gap-3 sm:border-l sm:border-primary/20 sm:pl-4 sm:first:border-l-0 sm:first:pl-0">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">{index + 1}</span>
                    <div><p className="text-sm font-bold text-primary">{duration}</p><p className="text-xs text-muted-foreground">{action}</p></div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </section>

          <section id="lessons" className="mb-10 scroll-mt-20" aria-labelledby="lessons-title">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-primary">Votre parcours · 700 leçons</p>
                <h2 id="lessons-title" className="mt-1 text-2xl font-bold">Les essentiels du français</h2>
                <p className="mt-2 text-sm text-muted-foreground">140 leçons par niveau : 80 de français général et 60 de français professionnel.</p>
              </div>
              <label className="flex h-11 w-full items-center gap-2 rounded-xl border bg-card px-3 shadow-sm sm:w-72">
                <Search className="h-4 w-4 text-muted-foreground" />
                <span className="sr-only">Rechercher une leçon</span>
                <input
                  type="search"
                  value={lessonQuery}
                  onChange={(event) => setLessonQuery(event.target.value)}
                  placeholder="Rechercher une leçon…"
                  className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                />
              </label>
            </div>

            <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-5" aria-label="Choisir un niveau de français">
              {levelOptions.map((level) => {
                const active = selectedLevel === level.code;
                const lessonCount = catalog.filter((lesson) => lesson.level === level.code).length;
                return (
                  <button
                    key={level.code}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setSelectedLevel(level.code);
                      setExpandedCategories({ grammar: false, conjugation: false, lexicon: false, professional: false });
                    }}
                    className={`rounded-xl border p-4 text-left transition ${active ? "border-primary bg-primary/10 shadow-sm ring-1 ring-primary" : "bg-card hover:border-primary/40 hover:bg-primary/5"}`}
                  >
                    <span className={`text-lg font-bold ${active ? "text-primary" : "text-foreground"}`}>{level.code}</span>
                    <span className="ml-2 text-sm font-medium">{level.name}</span>
                    <span className="mt-1 block text-xs leading-4 text-muted-foreground">{level.focus}</span>
                    <span className="mt-2 block text-xs font-medium text-primary">{lessonCount} leçons</span>
                  </button>
                );
              })}
            </div>

            <div className="grid gap-5 xl:grid-cols-2">
              {categories.map((category) => {
                const CategoryIcon = category.icon;
                const lessons = catalog.filter((lesson) => {
                  if (lesson.category !== category.id || lesson.level !== selectedLevel) return false;
                  if (!normalizedLessonQuery) return true;
                  return `${lesson.title} ${lesson.description}`.toLocaleLowerCase("fr").includes(normalizedLessonQuery);
                });
                const expanded = expandedCategories[category.id] || Boolean(normalizedLessonQuery);
                const displayedLessons = expanded ? lessons : lessons.slice(0, 6);
                return (
                  <section key={category.id} className="rounded-2xl border bg-card p-5 shadow-sm">
                    <div className="mb-5 flex items-start gap-3">
                      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${category.accent}`}><CategoryIcon className="h-5 w-5" /></span>
                      <div><div className="flex flex-wrap items-center gap-2"><h3 className="font-bold">{category.label}</h3><span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">{lessons.length}</span></div><p className="mt-1 text-sm leading-5 text-muted-foreground">{category.description}</p></div>
                    </div>
                    <div className="space-y-3">
                      {displayedLessons.map((lesson) => (
                        <Link key={lesson.id} href={`/lesson/${lesson.slug}`} className="group block rounded-xl border bg-background/60 p-4 transition hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-sm">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{lesson.level} · {lesson.estimatedMinutes} min</p>
                              <h4 className="mt-1 font-semibold group-hover:text-primary">{lesson.title}</h4>
                            </div>
                            <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-muted-foreground transition group-hover:translate-x-0.5 group-hover:text-primary" />
                          </div>
                          <p className="mt-2 line-clamp-2 text-sm leading-5 text-muted-foreground">{lesson.description}</p>
                          {lesson.progress > 0 && <div className="mt-3"><ProgressBar value={lesson.progress} label={`${lesson.progress} %`} /></div>}
                        </Link>
                      ))}
                      {lessons.length === 0 && <p className="rounded-xl border border-dashed p-4 text-sm text-muted-foreground">Les leçons de ce niveau arrivent bientôt.</p>}
                      {!normalizedLessonQuery && lessons.length > 6 && (
                        <Button
                          type="button"
                          variant="outline"
                          className="w-full"
                          onClick={() => setExpandedCategories((current) => ({ ...current, [category.id]: !current[category.id] }))}
                        >
                          {expanded ? "Afficher moins" : `Voir les ${lessons.length} leçons`}
                        </Button>
                      )}
                    </div>
                  </section>
                );
              })}
            </div>
          </section>

          <section id="practice" className="mb-10 scroll-mt-20" aria-labelledby="practice-title">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-primary">Entraînement personnalisé</p>
                <h2 id="practice-title" className="mt-1 text-2xl font-bold">Pratiquer maintenant</h2>
                <p className="mt-2 text-sm text-muted-foreground">Une sélection basée sur vos erreurs, les leçons commencées et le niveau {selectedLevel}.</p>
              </div>
              <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">{practiceLessons.length} recommandation{practiceLessons.length === 1 ? "" : "s"}</span>
            </div>

            <div className="grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(16rem,0.7fr)]">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg"><Sparkles className="h-5 w-5 text-primary" />Votre prochaine session</CardTitle>
                  <CardDescription>Commencez par la première leçon et avancez dans l’ordre proposé.</CardDescription>
                </CardHeader>
                <CardContent>
                  {practiceLessons.length > 0 ? (
                    <div className="space-y-3">
                      {practiceLessons.map((lesson, lessonIndex) => {
                        const hasMistake = mistakeLessonSlugs.has(lesson.slug);
                        const actionLabel = hasMistake ? "Revoir" : lesson.progress > 0 ? "Continuer" : "Commencer";
                        return (
                          <Link key={lesson.id} href={`/lesson/${lesson.slug}`} className="group flex items-center gap-4 rounded-xl border bg-background/60 p-4 transition hover:border-primary/50 hover:bg-primary/5">
                            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${lessonIndex === 0 ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>{lessonIndex + 1}</span>
                            <span className="min-w-0 flex-1">
                              <span className="flex flex-wrap items-center gap-2">
                                <span className="font-semibold group-hover:text-primary">{lesson.title}</span>
                                {hasMistake && <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">Erreur à revoir</span>}
                              </span>
                              <span className="mt-1 block text-xs text-muted-foreground">{lesson.estimatedMinutes} min · {lesson.progress}% terminé</span>
                            </span>
                            <span className="flex shrink-0 items-center gap-1 text-sm font-semibold text-primary">{actionLabel}<ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" /></span>
                          </Link>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="rounded-xl border border-dashed p-6 text-center">
                      <CheckCircle className="mx-auto h-8 w-8 text-emerald-600" />
                      <p className="mt-3 font-semibold">Parcours à jour</p>
                      <p className="mt-1 text-sm text-muted-foreground">Choisissez un autre niveau pour obtenir de nouvelles recommandations.</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="bg-primary text-primary-foreground">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-lg"><Target className="h-5 w-5" />Objectif de session</CardTitle>
                  <CardDescription className="text-primary-foreground/75">Une courte session ciblée est plus facile à maintenir chaque jour.</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-4xl font-bold">10 min</p>
                  <p className="mt-2 text-sm leading-6 text-primary-foreground/80">Terminez une leçon recommandée, puis revenez marquer les erreurs que vous maîtrisez.</p>
                  {practiceLessons[0] && (
                    <Link href={`/lesson/${practiceLessons[0].slug}`} className="mt-5 inline-flex h-10 items-center justify-center rounded-md bg-white px-4 text-sm font-semibold text-primary transition hover:bg-white/90">
                      Lancer la session <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  )}
                </CardContent>
              </Card>
            </div>
          </section>

          <section id="mistakes" className="mb-10 scroll-mt-20" aria-labelledby="mistakes-title">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-amber-600">Révision ciblée</p>
                <h2 id="mistakes-title" className="mt-1 text-2xl font-bold">Mes erreurs</h2>
                <p className="mt-2 text-sm text-muted-foreground">Reprenez les notions qui vous ont posé problème, puis retirez-les quand elles sont acquises.</p>
              </div>
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">{mistakes.length} à revoir</span>
            </div>

            <Card>
              <CardContent className="p-5">
                {mistakes.length > 0 ? (
                  <div className="divide-y" aria-live="polite">
                    {mistakes.map((mistake) => (
                      <article key={mistake.id} className="grid gap-4 py-5 first:pt-0 last:pb-0 md:grid-cols-[auto_minmax(0,1fr)_auto] md:items-center">
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-amber-700"><AlertTriangle className="h-5 w-5" /></span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-semibold text-primary">{mistake.lessonTitle}</span>
                            <span className="inline-flex items-center gap-1 text-muted-foreground"><RefreshCw className="h-3 w-3" />{mistake.timesFailed} tentative{mistake.timesFailed === 1 ? "" : "s"}</span>
                            <span className="inline-flex items-center gap-1 text-muted-foreground"><CalendarClock className="h-3 w-3" />{formatReviewDate(mistake.nextReviewAt)}</span>
                          </div>
                          <h3 className="mt-1 font-semibold">{mistake.prompt}</h3>
                          <p className="mt-1 text-sm leading-5 text-muted-foreground">{mistake.explanation}</p>
                        </div>
                        <div className="flex flex-wrap gap-2 md:justify-end">
                          <Link href={`/lesson/${mistake.lessonSlug}`} className="inline-flex h-9 items-center justify-center rounded-md border border-input bg-background px-3 text-sm font-medium transition hover:bg-muted">Revoir la leçon</Link>
                          <Button size="sm" variant="ghost" disabled={resolvingMistake === mistake.id} onClick={() => void resolveMistake(mistake.id)}>
                            {resolvingMistake === mistake.id ? "Mise à jour…" : "Je maîtrise"}
                          </Button>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="py-8 text-center">
                    <CheckCircle className="mx-auto h-10 w-10 text-emerald-600" />
                    <h3 className="mt-3 text-lg font-semibold">Aucune erreur à réviser</h3>
                    <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-muted-foreground">Vos prochaines réponses incorrectes apparaîtront ici automatiquement avec la leçon et l’explication correspondantes.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </section>
        </main>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon }: { label: string; value: React.ReactNode; icon: React.ReactElement }) {
  return <Card><CardContent className="flex items-center justify-between p-5"><div><p className="mb-2 text-sm text-muted-foreground">{label}</p><div className="text-2xl font-bold">{value}</div></div><span className="rounded-xl bg-primary/10 p-2.5 text-primary [&>svg]:h-6 [&>svg]:w-6">{icon}</span></CardContent></Card>;
}

function formatReviewDate(value: string | null) {
  if (!value) return "À revoir maintenant";
  const reviewDate = new Date(value);
  if (Number.isNaN(reviewDate.getTime()) || reviewDate.getTime() <= Date.now()) return "À revoir maintenant";
  return `Prévue le ${new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" }).format(reviewDate)}`;
}
