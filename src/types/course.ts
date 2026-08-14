// Course System Types

export type LevelCode = 'A1' | 'A2' | 'B1' | 'B2' | 'C1';

export type LessonStatus = 'locked' | 'available' | 'in_progress' | 'completed' | 'mastered';

export type ExerciseType =
  | 'multiple_choice'
  | 'fill_blank'
  | 'true_false'
  | 'sentence_reorder'
  | 'error_detection'
  | 'correction'
  | 'matching'
  | 'transformation'
  | 'conjugation'
  | 'vocabulary'
  | 'cloze'
  | 'short_answer'
  | 'dictation'
  | 'listening'
  | 'pronunciation'
  | 'writing';

export interface LessonContentBlock {
  type: 'introduction' | 'rule' | 'examples' | 'notes' | 'summary';
  title?: string;
  content?: string;
  examples?: Array<{
    incorrect?: string;
    correct?: string;
    explanation?: string;
  }>;
}

export interface LessonContent {
  blocks?: LessonContentBlock[];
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
}

export interface ExerciseOption {
  value: string;
  label: string;
}

export interface ExerciseData {
  type: ExerciseType;
  prompt: string;
  instruction?: string;
  options?: string[];
  correctAnswer?: string | string[];
  explanation: string;
  rule: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  xp: number;
  tags?: string[];
}

export interface Exercise {
  id: string;
  lessonId: string;
  exerciseSetId?: string;
  type: ExerciseType;
  prompt: string;
  instruction?: string;
  options?: string[];
  correctAnswer?: string | string[];
  explanation: string;
  rule: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  xp: number;
  tags?: string[];
}

export interface ExerciseSet {
  id: string;
  lessonId: string;
  title: string;
  type: string;
  difficulty: number;
}

export interface Lesson {
  id: string;
  moduleId: string;
  title: string;
  slug: string;
  description: string;
  content: LessonContent;
  difficulty: number;
  estimatedMinutes: number;
  orderIndex: number;
  published: boolean;
  progress?: number;
  status?: LessonStatus;
  masteryScore?: number;
}

export interface Module {
  id: string;
  levelId: string;
  level: Level;
  title: string;
  slug: string;
  description: string;
  orderIndex: number;
  estimatedMinutes: number;
  lessons: Lesson[];
  progress?: number;
  mastery?: number;
}

export interface Level {
  id: string;
  code: LevelCode;
  name: string;
  description: string;
  orderIndex: number;
  modules: Module[];
  progress?: number;
  mastery?: number;
}

export interface UserLessonProgress {
  id: string;
  userId: string;
  lessonId: string;
  status: LessonStatus;
  progress: number;
  masteryScore: number;
  completedAt?: string;
  lastActivityAt: string;
  exercisesCompleted?: number;
  exercisesTotal?: number;
}

export interface LessonProgress {
  lessonId: string;
  status: LessonStatus;
  progress: number;
  masteryScore: number;
  completedAt?: string;
}

export interface CourseProgress {
  level: Level;
  moduleProgress: Array<{
    moduleId: string;
    progress: number;
    completedLessons: number;
    totalLessons: number;
  }>;
  overallProgress: number;
}

export interface Curriculum {
  levels: Level[];
  modules: Record<string, Module>;
  lessons: Record<string, Lesson>;
}
