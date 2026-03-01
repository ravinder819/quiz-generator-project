export interface Question {
  id: string
  type: 'mcq' | 'true_false' | 'fill_blank'
  question: string
  options?: string[]
  correct_answer: string
  explanation: string
  topic: string
  difficulty: 'easy' | 'medium' | 'hard'
}

export interface Quiz {
  id: string
  user_id: string
  title: string
  questions: Question[]
  source_text: string
  topics: string[]
  difficulty: 'easy' | 'medium' | 'hard' | 'adaptive'
  ai_summary: string | null
  share_slug: string | null
  is_public: boolean
  created_at: string
  num_questions: number
}

export interface QuizAttempt {
  id: string
  quiz_id: string
  user_id: string
  score: number
  total: number
  answers: Record<string, string>
  mode: 'study' | 'exam'
  time_taken_seconds: number | null
  topic_scores: Record<string, { correct: number; total: number }> | null
  difficulty_scores: Record<string, { correct: number; total: number }> | null
  created_at: string
}

export interface QuizProgress {
  id: string
  quiz_id: string
  user_id: string
  current_index: number
  answers: Record<string, string>
  mode: 'study' | 'exam'
  time_remaining: number | null
  updated_at: string
}

export interface Profile {
  id: string
  display_name: string | null
  xp: number
  level: number
  streak_days: number
  last_active_date: string | null
  badges: string[]
  created_at: string
}

export interface Badge {
  id: string
  name: string
  description: string
  icon: string
  condition: string
}

export const BADGES: Badge[] = [
  { id: 'first_quiz', name: 'First Steps', description: 'Complete your first quiz', icon: 'Sparkles', condition: 'Complete 1 quiz' },
  { id: 'perfect_score', name: 'Perfectionist', description: 'Score 100% on a quiz', icon: 'Trophy', condition: 'Get a perfect score' },
  { id: 'streak_3', name: 'On Fire', description: 'Maintain a 3-day streak', icon: 'Flame', condition: '3-day streak' },
  { id: 'streak_7', name: 'Unstoppable', description: 'Maintain a 7-day streak', icon: 'Zap', condition: '7-day streak' },
  { id: 'quiz_10', name: 'Quiz Master', description: 'Complete 10 quizzes', icon: 'Award', condition: 'Complete 10 quizzes' },
  { id: 'speed_demon', name: 'Speed Demon', description: 'Finish a quiz in under 60 seconds', icon: 'Timer', condition: 'Under 60s' },
  { id: 'topic_master', name: 'Topic Master', description: 'Score 90%+ on 5 quizzes of the same topic', icon: 'BookOpen', condition: '90%+ on 5 same-topic quizzes' },
  { id: 'night_owl', name: 'Night Owl', description: 'Complete a quiz after midnight', icon: 'Moon', condition: 'Quiz after midnight' },
]

export const XP_PER_CORRECT = 10
export const XP_PER_QUIZ_COMPLETE = 25
export const XP_PER_PERFECT = 100
export const XP_PER_STREAK_DAY = 15

export function calculateLevel(xp: number): number {
  return Math.floor(Math.sqrt(xp / 100)) + 1
}

export function xpForLevel(level: number): number {
  return (level - 1) * (level - 1) * 100
}

export function xpToNextLevel(xp: number): { current: number; needed: number; progress: number } {
  const level = calculateLevel(xp)
  const currentLevelXp = xpForLevel(level)
  const nextLevelXp = xpForLevel(level + 1)
  const progress = ((xp - currentLevelXp) / (nextLevelXp - currentLevelXp)) * 100
  return { current: xp - currentLevelXp, needed: nextLevelXp - currentLevelXp, progress }
}
