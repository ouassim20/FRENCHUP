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
      .select('*')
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
        content: lesson.content_json || {
          blocks: [],
        },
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
      .eq('lessons.published', true)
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
      .select('*')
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
      correctAnswer: exercise.correct_answer,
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
export async function updateLessonProgress(
  userId: string,
  lessonId: string,
  progress: number,
  status: LessonStatus,
  masteryScore: number
) {
  try {
    const { error } = await supabase
      .from('user_lesson_progress')
      .upsert(
        {
          user_id: userId,
          lesson_id: lessonId,
          progress,
          status,
          mastery_score: masteryScore,
          last_activity_at: new Date().toISOString(),
          completed_at:
            status === 'completed' || status === 'mastered'
              ? new Date().toISOString()
              : null,
        },
        { onConflict: 'user_id,lesson_id' }
      );

    if (error) throw error;
  } catch (error) {
    console.error('Error updating lesson progress:', error);
    throw error;
  }
}

// Record an exercise attempt
export async function recordExerciseAttempt(
  userId: string,
  exerciseId: string,
  userAnswer: string | string[],
  isCorrect: boolean,
  responseTime: number,
  xpEarned: number
) {
  try {
    const { error } = await supabase
      .from('exercise_attempts')
      .insert({
        user_id: userId,
        exercise_id: exerciseId,
        user_answer: userAnswer,
        is_correct: isCorrect,
        response_time: responseTime,
        xp_earned: xpEarned,
      });

    if (error) throw error;
  } catch (error) {
    console.error('Error recording exercise attempt:', error);
    throw error;
  }
}
