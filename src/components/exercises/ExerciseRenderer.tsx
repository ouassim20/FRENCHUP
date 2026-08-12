"use client";

import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface ExerciseProps {
  exercise: {
    type: string;
    prompt: string;
    instruction?: string;
    options?: string[];
    correctAnswer: string | string[];
    explanation: string;
    rule: string;
    difficulty: number;
    xp: number;
    tags?: string[];
  };
  userAnswer: string;
  onAnswerChange: (value: string) => void;
  isSubmitting: boolean;
  onSubmit: () => void;
  exerciseNumber: number;
  totalExercises: number;
}

export function ExerciseRenderer({ exercise, userAnswer, onAnswerChange, isSubmitting, onSubmit, exerciseNumber, totalExercises }: ExerciseProps) {
  const canSubmit = userAnswer.trim().length > 0 && !isSubmitting;
  return (
    <section data-testid={`exercise-${exerciseNumber}`} className="mx-auto w-full max-w-2xl space-y-5 rounded-xl border bg-card p-6 shadow-sm">
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>Exercice {exerciseNumber} sur {totalExercises}</span>
        <span>Difficulté {exercise.difficulty}/5 · {exercise.xp} XP</span>
      </div>
      <div>
        <p className="text-sm text-muted-foreground">{exercise.instruction || "Choisissez ou saisissez la bonne réponse."}</p>
        <h2 className="mt-2 text-xl font-semibold">{exercise.prompt}</h2>
      </div>

      {exercise.type === "multiple_choice" && exercise.options?.length ? (
        <div className="grid gap-3">
          {exercise.options.map((option, index) => (
            <button data-testid={`option-${String.fromCharCode(65 + index)}`} key={`${option}-${index}`} type="button" disabled={isSubmitting} onClick={() => onAnswerChange(option)} className={cn("flex items-center gap-3 rounded-lg border p-3 text-left transition-colors hover:border-primary", userAnswer === option && "border-primary bg-primary/10 ring-1 ring-primary")}>
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold">{String.fromCharCode(65 + index)}</span>
              {option}
            </button>
          ))}
        </div>
      ) : (
        <input data-testid="answer-input" value={userAnswer} onChange={(event) => onAnswerChange(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && canSubmit) onSubmit(); }} className="h-11 w-full rounded-md border bg-background px-3 outline-none focus:ring-2 focus:ring-ring" placeholder="Entrez votre réponse…" autoFocus />
      )}

      <div className="rounded-md bg-muted/60 p-3 text-sm text-muted-foreground"><span className="font-medium text-foreground">Indice :</span> {exercise.explanation.split(".")[0]}.</div>
      <Button data-testid="submit-btn" className="w-full" disabled={!canSubmit} onClick={onSubmit}>{isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Validation…</> : "Valider"}</Button>
    </section>
  );
}
