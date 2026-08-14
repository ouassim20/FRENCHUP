import { supabase } from '@/lib/supabase/client';
import type { Level, LevelCode, LessonStatus, Module, Lesson, Exercise } from '@/types/course';

// Fetch all levels with their modules and lessons
export async function getCurriculum() {
  try {
    // Fetch levels
    const { data: levels, error: levelsError } = await supabase
      .from('levels')
      .select('*')
      .order('order_index');

    if (levelsError) throw levelsError;

    // Fetch modules for all levels
    const { data: modules, error: modulesError } = await supabase
      .from('modules')
      .select('*')
      .order('order_index');

    if (modulesError) throw modulesError;

    // Fetch lessons for all modules
    const { data: lessons, error: lessonsError } = await supabase
      .from('lessons')
      .select('id,module_id,title,slug,description,difficulty,estimated_minutes,order_index,published')
      .eq('published', true)
      .order('order_index');

    if (lessonsError) throw lessonsError;

    // Fetch exercises for all lessons (optional - could be loaded on demand)
    // Structure the data
    const levelMap = new Map<string, Level>();
    const moduleMap = new Map<string, Module>();
    const lessonMap = new Map<string, Lesson>();

    // Build levels
    levels.forEach((level) => {
      const lvl: Level = {
        id: level.id,
        code: level.code as LevelCode,
        name: level.name,
        description: level.description,
        orderIndex: level.order_index,
        modules: [],
      };
      levelMap.set(level.id, lvl);
    });

    // Build modules
    modules.forEach((module) => {
      const mod: Module = {
        id: module.id,
        levelId: module.level_id,
        level: levelMap.get(module.level_id)!,
        title: module.title,
        slug: module.slug,
        description: module.description || '',
        orderIndex: module.order_index,
        estimatedMinutes: module.estimated_minutes || 0,
        lessons: [],
      };
      moduleMap.set(module.id, mod);
    });

    // Build lessons
    lessons.forEach((lesson) => {
      const les: Lesson = {
        id: lesson.id,
        moduleId: lesson.module_id,
        title: lesson.title,
        slug: lesson.slug,
        description: lesson.description || '',
        content: { blocks: [] },
        difficulty: lesson.difficulty || 1,
        estimatedMinutes: lesson.estimated_minutes || 0,
        orderIndex: lesson.order_index,
        published: lesson.published ?? true,
      };
      lessonMap.set(lesson.id, les);
    });

    // Populate relationships
    lessons.forEach((lesson) => {
      const lessonObj = lessonMap.get(lesson.id);
      const moduleObj = moduleMap.get(lesson.module_id);
      if (lessonObj && moduleObj) {
        moduleObj.lessons.push(lessonObj);

        // Sort lessons by order_index
        moduleObj.lessons.sort((a, b) => a.orderIndex - b.orderIndex);
      }
    });

    modules.forEach((module) => {
      const moduleObj = moduleMap.get(module.id);
      const levelObj = levelMap.get(module.level_id);
      if (moduleObj && levelObj) {
        levelObj.modules.push(moduleObj);

        // Sort modules by order_index
        levelObj.modules.sort((a, b) => a.orderIndex - b.orderIndex);
      }
    });

    // Fetch user progress if user is authenticated
    const userProgress = await getUserProgress();

    // Calculate progress
    const levelsArray = Array.from(levelMap.values());
    levelsArray.forEach((level) => {
      level.modules.forEach((module) => {
        module.lessons.forEach((lesson) => {
          const progress = userProgress.find(
            (up) => up.lessonId === lesson.id
          );
          if (progress) {
            lesson.progress = progress.progress;
            lesson.status = progress.status as LessonStatus;
            lesson.masteryScore = progress.masteryScore;
          } else {
            lesson.status = 'available';
          }
        });

        // Calculate module progress
        const completedLessons = module.lessons.filter(
          (l) => l.status === 'completed' || l.status === 'mastered'
        ).length;
        module.progress = Math.round(
          module.lessons.length > 0 ? (completedLessons / module.lessons.length) * 100 : 0
        );
      });

      // Calculate level progress
      const completedModules = level.modules.filter(
        (m) => m.progress === 100
      ).length;
      level.progress = Math.round(
        level.modules.length > 0 ? (completedModules / level.modules.length) * 100 : 0
      );
    });

    return {
      levels: levelsArray,
      modules: Array.from(moduleMap.values()),
      lessons: Array.from(lessonMap.values()),
    };
  } catch (error) {
    console.error('Error fetching curriculum:', error);
    throw error;
  }
}

// Get user's lesson progress
export async function getUserProgress() {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return [];

    const { data, error } = await supabase
      .from('user_lesson_progress')
      .select('*')
      .eq('user_id', user.id);

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error('Error fetching user progress:', error);
    return [];
  }
}

// Get a specific lesson by slug
export async function getLessonBySlug(slug: string): Promise<Lesson | null> {
  try {
    const { data, error } = await supabase
      .from('lessons')
      .select('*, modules!inner (*, levels!inner (*))')
      .eq('slug', slug)
      .eq('published', true)
      .single();

    if (error) throw error;
    if (!data) return null;

    return {
      id: data.id,
      moduleId: data.module_id,
      title: data.title,
      slug: data.slug,
      description: data.description || '',
      content: data.content_json || {
        introduction: '',
        rules: [],
        examples: [],
        notes: [],
        summary: [],
      },
      difficulty: data.difficulty || 1,
      estimatedMinutes: data.estimated_minutes || 0,
      orderIndex: data.order_index,
      published: data.published ?? true,
    };
  } catch (error) {
    console.error('Error fetching lesson:', error);
    throw error;
  }
}

// Get exercises for a lesson
export async function getLessonExercises(lessonId: string): Promise<Exercise[]> {
  try {
    const { data, error } = await supabase
      .from('exercises')
      .select('id,lesson_id,exercise_set_id,type,prompt,instruction,options,explanation,rule,difficulty,xp,tags')
      .eq('lesson_id', lessonId)
      .order('created_at');

    if (error) throw error;
    return (data || []).map((exercise) => ({
      id: exercise.id,
      lessonId: exercise.lesson_id,
      exerciseSetId: exercise.exercise_set_id || undefined,
      type: exercise.type,
      prompt: exercise.prompt,
      instruction: exercise.instruction || undefined,
      options: Array.isArray(exercise.options) ? exercise.options : undefined,
      explanation: exercise.explanation || '',
      rule: exercise.rule || '',
      difficulty: exercise.difficulty || 1,
      xp: exercise.xp || 0,
      tags: exercise.tags || [],
    })) as Exercise[];
  } catch (error) {
    console.error('Error fetching lesson exercises:', error);
    throw error;
  }
}

export async function getLessonProgress(userId: string, lessonId: string) {
  const { data, error } = await supabase
    .from('user_lesson_progress')
    .select('status,progress,mastery_score')
    .eq('user_id', userId)
    .eq('lesson_id', lessonId)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  return {
    status: data.status as LessonStatus,
    progress: Number(data.progress),
    masteryScore: Number(data.mastery_score),
  };
}

// Update user lesson progress
export interface ExerciseSubmissionResult {
  isCorrect: boolean;
  correctAnswer: string | string[];
  explanation: string;
  rule: string;
  xpEarned: number;
  progress: number | null;
  masteryScore: number | null;
  status: LessonStatus | null;
}

export async function submitExerciseAnswer(
  exerciseId: string,
  userAnswer: string | string[],
  responseTime = 0
): Promise<ExerciseSubmissionResult> {
  const { data, error } = await supabase.rpc('submit_exercise_answer', {
    p_exercise_id: exerciseId,
    p_user_answer: userAnswer,
    p_response_time: responseTime,
  });

  if (error) throw error;
  const row = Array.isArray(data) ? data[0] : data;
  if (!row) throw new Error('La réponse n’a pas pu être vérifiée.');

  return {
    isCorrect: Boolean(row.is_correct),
    correctAnswer: row.correct_answer as string | string[],
    explanation: row.explanation || '',
    rule: row.rule || '',
    xpEarned: Number(row.xp_earned || 0),
    progress: row.lesson_progress == null ? null : Number(row.lesson_progress),
    masteryScore: row.mastery_score == null ? null : Number(row.mastery_score),
    status: (row.lesson_status as LessonStatus | null) || null,
  };
}
