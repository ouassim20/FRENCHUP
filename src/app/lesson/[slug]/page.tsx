"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AlertCircle, CheckCircle, Loader2 } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { ExerciseRenderer } from "@/components/exercises/ExerciseRenderer";
import { LessonHeader } from "@/components/lesson/LessonHeader";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress-bar";
import { useRequireLearner } from "@/hooks/useRequireLearner";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { isAnswerCorrect } from "@/lib/answer";
import { getLessonBySlug, getLessonExercises, getLessonProgress, submitExerciseAnswer } from "@/services/courseService";
import type { Exercise, Lesson, LessonStatus } from "@/types/course";

const fallbackLesson: Lesson = {
  id: "preview-present",
  moduleId: "preview-a1",
  title: "Le présent de l’indicatif",
  slug: "present-indicatif",
  description: "Comprendre et utiliser les verbes réguliers au présent.",
  content: { blocks: [] },
  difficulty: 1,
  estimatedMinutes: 10,
  orderIndex: 1,
  published: true,
};
const fallbackExercises: Exercise[] = [{ id: "preview-1", lessonId: fallbackLesson.id, type: "multiple_choice", prompt: "Nous ___ français chaque jour.", instruction: "Choisissez la bonne forme du verbe parler.", options: ["parle", "parlons", "parlez"], correctAnswer: "parlons", explanation: "Avec nous, un verbe régulier en -er se termine par -ons.", rule: "Parler : je parle, tu parles, il parle, nous parlons, vous parlez, ils parlent.", difficulty: 1, xp: 10 }];

export default function LessonPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const { user, guestProfile, loading: authLoading, accessPending } = useRequireLearner();
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ correct: boolean | null; message: string } | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [progress, setProgress] = useState<{ status: LessonStatus; progress: number; masteryScore: number }>({ status: "available", progress: 0, masteryScore: 0 });

  useEffect(() => {
    let active = true;
    async function load() {
      if (isSupabaseConfigured && (authLoading || (!user && !guestProfile))) return;
      if (!isSupabaseConfigured) {
        setLesson({ ...fallbackLesson, slug });
        setExercises(fallbackExercises);
        return;
      }
      try {
        const loadedLesson = await getLessonBySlug(slug);
        if (!loadedLesson) { setLoadError("Cette leçon est introuvable."); return; }
        const [loadedExercises, savedProgress] = await Promise.all([
          getLessonExercises(loadedLesson.id),
          user ? getLessonProgress(user.id, loadedLesson.id) : Promise.resolve(null),
        ]);
        if (active) {
          setLesson(loadedLesson);
          setExercises(loadedExercises);
          if (savedProgress) setProgress(savedProgress);
        }
      } catch {
        if (active) setLoadError("Impossible de charger cette leçon pour le moment.");
      }
    }
    void load();
    return () => { active = false; };
  }, [authLoading, guestProfile, slug, user]);

  const submit = useCallback(async () => {
    const exercise = exercises[index];
    if (!exercise || !answer.trim() || submitting) return;
    setSubmitting(true);
    const completedExercises = index + 1;
    try {
      const submission = isSupabaseConfigured
        ? await submitExerciseAnswer(exercise.id, answer)
        : {
            isCorrect: isAnswerCorrect(answer, exercise.correctAnswer ?? ""),
            correctAnswer: exercise.correctAnswer ?? "",
            explanation: exercise.explanation,
            rule: exercise.rule,
            progress: null,
            masteryScore: null,
            status: null,
          };
      const correct = submission.isCorrect;
      const accepted = Array.isArray(submission.correctAnswer) ? submission.correctAnswer : [submission.correctAnswer];
      const nextCorrectCount = correctCount + (correct ? 1 : 0);
      const localProgress = Math.max(progress.progress, Math.round((completedExercises / exercises.length) * 100));
      const localMasteryScore = Math.round((nextCorrectCount / completedExercises) * 100);
      const localStatus: LessonStatus = localProgress === 100 ? "completed" : localProgress > 0 ? "in_progress" : "available";
      const nextProgress = submission.progress ?? localProgress;
      const nextMasteryScore = submission.masteryScore ?? localMasteryScore;
      const nextStatus = submission.status ?? localStatus;
      setCorrectCount(nextCorrectCount);
      setProgress({ status: nextStatus, progress: nextProgress, masteryScore: nextMasteryScore });
      setResult({ correct, message: correct ? "Bonne réponse !" : `La bonne réponse est : ${accepted.join(" ou ")}.` });
    } catch {
      setResult({ correct: null, message: "La réponse n’a pas pu être vérifiée. Réessayez dans un instant." });
    } finally { setSubmitting(false); }
  }, [answer, correctCount, exercises, index, progress.progress, submitting]);

  function next() {
    if (index < exercises.length - 1) { setIndex((value) => value + 1); setAnswer(""); setResult(null); }
    else router.push("/dashboard");
  }

  if (accessPending) return <div className="flex min-h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  if (loadError) return <main className="flex min-h-screen items-center justify-center p-6"><div className="max-w-md text-center"><AlertCircle className="mx-auto mb-3 h-8 w-8 text-destructive" /><p>{loadError}</p><Button className="mt-5" onClick={() => router.push("/dashboard")}>Retour</Button></div></main>;
  if (!lesson) return <div className="flex min-h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return <div className="min-h-screen"><Header /><div className="flex"><Sidebar /><main role="main" className="min-w-0 flex-1 p-5 md:p-8"><LessonHeader lesson={lesson} progress={progress} />{exercises.length === 0 ? <div className="rounded-xl border p-8 text-center text-muted-foreground">Aucun exercice n’est encore disponible pour cette leçon.</div> : result ? <div data-testid={result.correct === null ? "feedback-error" : result.correct ? "feedback-correct" : "feedback-incorrect"} aria-live="polite" className={`mx-auto max-w-2xl rounded-xl border p-6 ${result.correct === true ? "border-emerald-300 bg-emerald-50 text-emerald-900" : "border-amber-300 bg-amber-50 text-amber-950"}`}><div className="flex gap-3">{result.correct === true ? <CheckCircle className="h-6 w-6 shrink-0" /> : <AlertCircle className="h-6 w-6 shrink-0" />}<div><h2 className="font-semibold">{result.message}</h2>{result.correct !== null && <><p className="mt-2 text-sm">{exercises[index].explanation}</p><p className="mt-2 text-sm"><strong>Règle :</strong> {exercises[index].rule}</p></>}</div></div><Button data-testid="next-exercise-btn" className="mt-5" onClick={() => result.correct === null ? setResult(null) : next()}>{result.correct === null ? "Réessayer" : index === exercises.length - 1 ? "Terminer" : "Continuer"}</Button></div> : <ExerciseRenderer exercise={exercises[index]} userAnswer={answer} onAnswerChange={setAnswer} isSubmitting={submitting} onSubmit={submit} exerciseNumber={index + 1} totalExercises={exercises.length} />}<div className="mx-auto mt-6 max-w-2xl"><ProgressBar value={progress.progress} label={`${progress.progress} % terminé`} /></div></main></div></div>;
}
