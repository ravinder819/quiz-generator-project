"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { Plus, Search, BarChart3, Filter } from "lucide-react"
import Link from "next/link"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { StatsCards } from "@/components/dashboard/stats-cards"
import { QuizCard } from "@/components/dashboard/quiz-card"
import { BadgesDisplay } from "@/components/dashboard/badges-display"
import { AnalyticsCharts } from "@/components/dashboard/analytics-charts"
import { SkeletonDashboard } from "@/components/skeletons"
import { PageTransition } from "@/components/motion"
import type { Profile, Quiz, QuizAttempt } from "@/lib/types"

export default function DashboardPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [attempts, setAttempts] = useState<QuizAttempt[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [showAnalytics, setShowAnalytics] = useState(false)

  useEffect(() => {
    const loadData = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()

      if (!user) {
        router.push("/auth/login")
        return
      }

      const [profileRes, quizzesRes, attemptsRes] = await Promise.all([
        supabase
          .from("profiles")
          .select("id, display_name, xp, level, streak_days:streak_count, last_active_date, badges, created_at")
          .eq("id", user.id)
          .single(),
        supabase
          .from("quizzes")
          .select("id, user_id, title, ai_summary, is_public, created_at, questions, source_text, difficulty, topics:detected_topics, num_questions:question_count")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false }),
        supabase
          .from("quiz_attempts")
          .select("id, quiz_id, user_id, score, total, answers, mode, created_at, topic_scores:per_topic_scores, difficulty_scores:per_difficulty_scores, time_taken_seconds:time_taken")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false }),
      ])

      if (profileRes.data) setProfile(profileRes.data as Profile)
      if (quizzesRes.data) setQuizzes(quizzesRes.data as Quiz[])
      if (attemptsRes.data) setAttempts(attemptsRes.data as QuizAttempt[])
      setLoading(false)
    }

    loadData()
  }, [router])

  if (loading || !profile) {
    return <SkeletonDashboard />
  }

  const avgScore = attempts.length > 0
    ? attempts.reduce((sum, a) => sum + (a.score / a.total) * 100, 0) / attempts.length
    : 0

  const filteredQuizzes = quizzes.filter((q) =>
    q.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    q.topics?.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase()))
  )

  return (
    <PageTransition>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">
              Welcome back{profile.display_name ? `, ${profile.display_name}` : ""}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Level {profile.level} &middot; {profile.xp} XP &middot; {profile.streak_days > 0 ? `${profile.streak_days} day streak` : "Start a streak today"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowAnalytics(!showAnalytics)}
              className="gap-2"
            >
              <BarChart3 className="h-4 w-4" />
              {showAnalytics ? "Quizzes" : "Analytics"}
            </Button>
            <Link href="/upload">
              <Button size="sm" className="gap-2">
                <Plus className="h-4 w-4" />
                New Quiz
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats */}
        <StatsCards
          profile={profile}
          totalQuizzes={quizzes.length}
          avgScore={avgScore}
          totalAttempts={attempts.length}
        />

        {showAnalytics ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <AnalyticsCharts attempts={attempts} />
            <BadgesDisplay earnedBadges={profile.badges || []} />
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search quizzes by title or topic..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-background/50 pl-9"
              />
            </div>

            {/* Quiz Grid */}
            {filteredQuizzes.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredQuizzes.map((quiz, i) => (
                  <QuizCard key={quiz.id} quiz={quiz} index={i} />
                ))}
              </div>
            ) : quizzes.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass rounded-xl p-12 text-center"
              >
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
                  <Plus className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">Create your first quiz</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Upload your study notes and let AI generate questions for you.
                </p>
                <Link href="/upload" className="mt-6 inline-block">
                  <Button className="gap-2">
                    <Plus className="h-4 w-4" />
                    Upload Notes
                  </Button>
                </Link>
              </motion.div>
            ) : (
              <div className="glass rounded-xl p-8 text-center text-muted-foreground">
                No quizzes match your search.
              </div>
            )}

            {/* Badges Section */}
            <BadgesDisplay earnedBadges={profile.badges || []} />
          </motion.div>
        )}
      </div>
    </PageTransition>
  )
}
