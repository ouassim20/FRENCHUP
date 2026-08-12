"use client";

import { BookOpen, CheckCircle, Clock, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { ProgressBar } from "@/components/ui/progress-bar";

export interface LessonHeaderProps {
  lesson: {
    title: string;
    slug: string;
    description?: string;
    content?: {
      introduction?: string;
      rules?: Array<{
        title?: string;
        content?: string;
        examples?: Array<{
          incorrect?: string;
          correct?: string;
          explanation?: string;
        }>;
      }>;
      examples?: Array<{
        incorrect?: string;
        correct?: string;
        explanation?: string;
      }>;
      notes?: string[];
      summary?: string[];
    };
    difficulty?: number;
    estimatedMinutes?: number;
  };
  progress: {
    status: string;
    progress: number;
    masteryScore: number;
  };
}

export function LessonHeader({
  lesson,
  progress,
}: LessonHeaderProps) {
  const content = lesson.content || {};

  const statusText = (() => {
    switch (progress.status) {
      case 'locked':
        return 'Verrouillé';
      case 'available':
        return 'Disponible';
      case 'in_progress':
        return 'En cours';
      case 'completed':
        return 'Terminé';
      case 'mastered':
        return 'Maîtrisé';
      default:
        return progress.status;
    }
  })();

  const statusColor = (() => {
    switch (progress.status) {
      case 'locked':
        return 'text-muted-foreground';
      case 'available':
        return 'text-primary';
      case 'in_progress':
        return 'text-warning';
      case 'completed':
        return 'text-success';
      case 'mastered':
        return 'text-primary';
      default:
        return 'text-muted-foreground';
    }
  })();

  return (
    <div className="mb-8 p-6 rounded-lg border border-border bg-surface">
      <div className="flex items-start gap-4 mb-4">
        <div className="w-12 h-12 flex-shrink-0 rounded-lg bg-primary/10 flex items-center justify-center">
          <BookOpen className="h-5 w-5 text-primary" />
        </div>
        <div className="flex-1 space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">{lesson.title}</h2>
            <div className="flex items-center gap-2 text-sm">
              <span className={cn(statusColor, "font-medium")}>
                {statusText}
              </span>
              <span className="text-xs text-muted-foreground">
                ({progress.progress}%)
              </span>
            </div>
          </div>

          <p className="text-muted-foreground">{lesson.description}</p>

          <div className="flex items-center gap-4 text-xs text-muted-foreground mt-2">
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              <span>{lesson.estimatedMinutes} min</span>
            </div>
            <div className="flex items-center gap-1">
              <Star className="h-3 w-3" />
              <span>{lesson.difficulty}/5</span>
            </div>
          </div>
        </div>
      </div>

      {content.introduction && (
        <div className="mb-4 p-4 rounded-lg bg-muted/50 border border-border">
          <h3 className="font-medium mb-2">Introduction</h3>
          <p className="text-muted-foreground">{content.introduction}</p>
        </div>
      )}

      {content.rules && content.rules.length > 0 && (
        <>
          <h3 className="font-medium mb-2">Règles</h3>
          <div className="space-y-3">
            {content.rules.map((rule, index) => (
              <div key={index} className="p-3 rounded-lg bg-white/50 border border-border/50">
                <h4 className="font-medium mb-1">{rule.title}</h4>
                <p className="text-muted-foreground">{rule.content}</p>
                {rule.examples && rule.examples.length > 0 && (
                  <div className="mt-2">
                    <p className="font-medium text-sm mb-1">Exemples :</p>
                    <div className="space-y-1">
                      {rule.examples.map((ex, exIndex) => (
                        <div key={exIndex} className="pl-4">
                          <p className="text-sm text-destructive/70">
                            �� ❌ {ex.incorrect}
                          </p>
                          <p className="text-sm text-success/80">
                            � ✅ {ex.correct}
                          </p>
                          {ex.explanation && (
                            <p className="text-xs text-muted-foreground mt-1">
                              {ex.explanation}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {content.examples && content.examples.length > 0 && (
        <>
          <h3 className="font-medium mb-2 mt-4">Exemples</h3>
          <div className="space-y-3">
            {content.examples.map((ex, index) => (
              <div key={index} className="p-4 rounded-lg bg-white/50 border border-border/50">
                <p className="mb-2 text-sm text-destructive/70">
                  �� ❌ {ex.incorrect}
                </p>
                <p className="mb-2 text-sm text-success/80">
                  � ✅ {ex.correct}
                </p>
                {ex.explanation && (
                  <p className="text-xs text-muted-foreground">
                    {ex.explanation}
                  </p>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      {content.notes && content.notes.length > 0 && (
        <>
          <h3 className="font-medium mb-2 mt-4">Notes importantes</h3>
          <div className="space-y-2">
            {content.notes.map((note, index) => (
              <div key={index} className="flex items-start gap-2 text-sm text-muted-foreground">
                <Star className="h-3 w-3 mt-1 text-primary" />
                <p>{note}</p>
              </div>
            ))}
          </div>
        </>
      )}

      {content.summary && content.summary.length > 0 && (
        <>
          <h3 className="font-medium mb-2 mt-4">Résumé</h3>
          <div className="space-y-2">
            {content.summary.map((point, index) => (
              <div key={index} className="flex items-start gap-2 text-sm text-muted-foreground">
                <CheckCircle className="h-3 w-3 mt-1 text-success" />
                <p>{point}</p>
              </div>
            ))}
          </div>
        </>
      )}

      <div className="mt-6 pt-4 border-t border-border">
        <ProgressBar
          value={progress.progress}
          label={`${progress.progress}% de maîtrise`}
        />
        <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
          <span>Progression : {progress.progress}%</span>
          <span>Maîtrise : {progress.masteryScore}%</span>
        </div>
      </div>
    </div>
  );
}
