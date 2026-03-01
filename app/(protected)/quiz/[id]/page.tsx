/* REPLACED WITH CLEAN QUOTES */
"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import type { Question, Quiz } from "@/lib/types"
import { PageTransition } from "@/components/motion"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { Clock, BookOpen, Flag, CheckCircle2, ArrowLeft, ArrowRight } from "lucide-react"

type Mode = "study" | "exam"

export default function QuizTakingPage() {
  const router = useRouter()
  const params = useParams<{ id: string | string[] }>()
  const quizId = Array.isArray(params?.id) ? params.id[0] : params?.id

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [mode, setMode] = useState<Mode>("exam")
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [showResults, setShowResults] = useState(false)
  const [result, setResult] = useState<null | {
    score: number
    total: number
    percentage: number
    topicScores: Record<string, { correct: number; total: number }>
    difficultyScores: Record<string, { correct: number; total: number }>
  }>(null)

  const [timeRemaining, setTimeRemaining] = useState<number | null>(null)
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const startedAtRef = useRef<number | null>(null)
  const userIdRef = useRef<string | null>(null)

  const totalQuestions = quiz?.questions.length ?? 0
  const currentQuestion: Question | null = useMemo(() => {
    if (!quiz) return null
    return quiz.questions[currentIndex] || null
  }, [quiz, currentIndex])

  useEffect(() => {
    const load = async () => {
      try {
        if (!quizId) return
        const supabase = createClient()
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) {
          router.push("/auth/login")
          return
        }
        userIdRef.current = user.id

        const quizRes = await supabase.from("quizzes").select("*").eq("id", quizId).single()
        if (quizRes.error || !quizRes.data) {
          toast.error("Quiz not found")
          router.push("/dashboard")
          return
        }
        const q: Quiz = quizRes.data as Quiz
        setQuiz(q)

        setMode("exam")

        const progRes = await supabase
          .from("quiz_progress")
          .select("*")
          .eq("user_id", user.id)
          .eq("quiz_id", quizId)
          .single()
        if (progRes.data) {
          setCurrentIndex(progRes.data.current_index ?? 0)
          setAnswers(progRes.data.answers ?? {})
          setMode((progRes.data.mode as Mode) ?? "exam")
          if (typeof progRes.data.time_remaining === "number") {
            setTimeRemaining(progRes.data.time_remaining)
          }
        } else {
          const defaultSeconds = Math.max((q.questions?.length ?? 10) * 60, 60)
          setTimeRemaining(defaultSeconds)
        }
        startedAtRef.current = Date.now()
      } catch {
        toast.error("Failed to load quiz")
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [quizId])

  useEffect(() => {
    if (!timeRemaining || mode !== "exam" || showResults) return
    timerRef.current && clearInterval(timerRef.current)
    timerRef.current = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev === null) return prev
        if (prev <= 1) {
          clearInterval(timerRef.current as NodeJS.Timeout)
          handleSubmit("time")
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [mode, showResults, timeRemaining])

  useEffect(() => {
    const supabase = createClient()
    const save = async () => {
      if (!quizId || !userIdRef.current) return
      try {
        await supabase.from("quiz_progress").upsert(
          {
            user_id: userIdRef.current,
            quiz_id: quizId,
            current_index: currentIndex,
            answers,
            mode,
            time_remaining: timeRemaining,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "user_id,quiz_id" } as any,
        )
      } catch {
        // ignore
      }
    }
    const id = setTimeout(save, 400)
    return () => clearTimeout(id)
  }, [quizId, currentIndex, answers, mode, timeRemaining])

  const selectAnswer = (qid: string, value: string) => {
    setAnswers((prev) => ({ ...prev, [qid]: value }))
  }
  const next = () => {
    if (!quiz) return
    setCurrentIndex((i) => Math.min(i + 1, quiz.questions.length - 1))
  }
  const prev = () => setCurrentIndex((i) => Math.max(i - 1, 0))

  const computeResults = () => {
    if (!quiz) return null
    let score = 0
    const topicScores: Record<string, { correct: number; total: number }> = {}
    const difficultyScores: Record<string, { correct: number; total: number }> = {}
    const norm = (s: string) => s.trim().toLowerCase()
    for (const q of quiz.questions) {
      const given = answers[q.id]
      const correct =
        q.type === "fill_blank" ? given && norm(given) === norm(q.correct_answer) : given && given === q.correct_answer
      if (!topicScores[q.topic]) topicScores[q.topic] = { correct: 0, total: 0 }
      if (!difficultyScores[q.difficulty]) difficultyScores[q.difficulty] = { correct: 0, total: 0 }
      topicScores[q.topic].total += 1
      difficultyScores[q.difficulty].total += 1
      if (correct) {
        score += 1
        topicScores[q.topic].correct += 1
        difficultyScores[q.difficulty].correct += 1
      }
    }
    const total = quiz.questions.length
    const percentage = total > 0 ? Math.round((score / total) * 10000) / 100 : 0
    return { score, total, percentage, topicScores, difficultyScores }
  }

  const clearProgress = async () => {
    const supabase = createClient()
    if (!quizId || !userIdRef.current) return
    await supabase.from("quiz_progress").delete().eq("user_id", userIdRef.current).eq("quiz_id", quizId)
  }

  const handleSubmit = async (reason: "user" | "time" = "user") => {
    if (!quiz || submitting || showResults) return
    setSubmitting(true)
    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        toast.error("Not authenticated")
        return
      }
      const res = computeResults()
      if (!res) return
      setResult(res)
      setShowResults(true)
      const elapsed =
        startedAtRef.current && typeof timeRemaining === "number"
          ? Math.round((Date.now() - startedAtRef.current) / 1000)
          : null
      await supabase.from("quiz_attempts").insert({
        user_id: user.id,
        quiz_id: quiz.id,
        score: res.score,
        total: res.total,
        percentage: res.percentage,
        answers,
        per_topic_scores: res.topicScores,
        per_difficulty_scores: res.difficultyScores,
        mode,
        time_taken: elapsed,
      })
      await clearProgress()
      toast.success("Attempt saved")
    } catch {
      toast.error("Failed to submit attempt")
    } finally {
      setSubmitting(false)
    }
  }

  const resetAndRetake = () => {
    if (!quiz) return
    setShowResults(false)
    setResult(null)
    setCurrentIndex(0)
    setAnswers({})
    const defaultSeconds = Math.max((quiz.questions?.length ?? 10) * 60, 60)
    setTimeRemaining(defaultSeconds)
    startedAtRef.current = Date.now()
    toast.message("New attempt started")
  }

  if (loading) {
    return (
      <PageTransition>
        <div className="mx-auto max-w-3xl p-6">
          <div className="glass rounded-xl p-8">
            <div className="h-6 w-40 animate-pulse rounded bg-muted" />
            <div className="mt-4 h-4 w-64 animate-pulse rounded bg-muted" />
            <div className="mt-8 h-24 w-full animate-pulse rounded bg-muted" />
          </div>
        </div>
      </PageTransition>
    )
  }

  if (!quiz) return null

  return (
    <PageTransition>
      <div className="mx-auto max-w-3xl space-y-6 p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">{quiz.title}</h1>
            <p className="text-sm text-muted-foreground">
              {totalQuestions} questions
              <span className="mx-2">•</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {mode === "exam" ? (timeRemaining ?? 0) : "Study mode"}
              </span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant={mode === "study" ? "default" : "outline"} size="sm" onClick={() => setMode("study")} disabled={showResults}>
              <BookOpen className="mr-2 h-4 w-4" />
              Study
            </Button>
            <Button variant={mode === "exam" ? "default" : "outline"} size="sm" onClick={() => setMode("exam")} disabled={showResults}>
              <Flag className="mr-2 h-4 w-4" />
              Exam
            </Button>
          </div>
        </div>

        <div className="glass flex items-center justify-between rounded-xl p-4">
          <div className="flex items-center gap-2">
            <Badge variant="secondary">Question {currentIndex + 1} / {totalQuestions}</Badge>
            <Badge variant="outline" className="capitalize">{currentQuestion?.difficulty}</Badge>
            <Badge variant="outline">{currentQuestion?.topic}</Badge>
          </div>
          <div className="flex items-center gap-3">
            {mode === "exam" && typeof timeRemaining === "number" && (
              <div className="flex items-center gap-2 text-sm">
                <Clock className="h-4 w-4" />
                {formatTime(timeRemaining)}
              </div>
            )}
          </div>
        </div>

        {currentQuestion && (
          <div className="glass space-y-6 rounded-xl p-6">
            <div className="text-lg font-medium text-foreground">{currentQuestion.question}</div>
            <QuestionUI
              q={currentQuestion}
              value={answers[currentQuestion.id] ?? ""}
              onChange={(v) => selectAnswer(currentQuestion.id, v)}
              disabled={showResults}
            />

            {mode === "study" && answers[currentQuestion.id] && (
              <div
                className={cn(
                  "rounded-lg border p-4 text-sm",
                  answers[currentQuestion.id] === currentQuestion.correct_answer
                    ? "border-success/40 bg-success/10 text-success"
                    : "border-destructive/40 bg-destructive/10 text-destructive",
                )}
              >
                {answers[currentQuestion.id] === currentQuestion.correct_answer
                  ? "Correct!" : `Incorrect. Correct answer: ${currentQuestion.correct_answer}`}
                <div className="mt-2 text-foreground">{currentQuestion.explanation}</div>
              </div>
            )}

            <div className="flex items-center justify-between">
              <Button variant="outline" onClick={prev} disabled={currentIndex === 0}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Previous
              </Button>
              {currentIndex < totalQuestions - 1 ? (
                <Button onClick={next}>
                  Next
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              ) : (
                <Button onClick={() => handleSubmit("user")} disabled={submitting}>
                  Finish
                </Button>
              )}
            </div>
          </div>
        )}

        {showResults && result && (
          <div className="glass space-y-6 rounded-xl p-6">
            <div className="flex items-center gap-2 text-lg font-semibold">
              <CheckCircle2 className="h-5 w-5 text-success" />
              Results
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-lg border p-4">
                <div className="text-sm text-muted-foreground">Score</div>
                <div className="text-2xl font-bold">{result.score} / {result.total}</div>
              </div>
              <div className="rounded-lg border p-4">
                <div className="text-sm text-muted-foreground">Percentage</div>
                <div className="text-2xl font-bold">{result.percentage}%</div>
              </div>
              <div className="rounded-lg border p-4">
                <div className="text-sm text-muted-foreground">Mode</div>
                <div className="text-2xl font-bold capitalize">{mode}</div>
              </div>
            </div>
            <div>
              <div className="mb-2 text-sm font-medium">Per Topic</div>
              <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
                {Object.entries(result.topicScores).map(([topic, s]) => (
                  <div key={topic} className="flex items-center justify-between rounded-md border p-2 text-sm">
                    <span>{topic}</span>
                    <span>{s.correct}/{s.total}</span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <div className="mb-2 text-sm font-medium">Per Difficulty</div>
              <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-3">
                {Object.entries(result.difficultyScores).map(([d, s]) => (
                  <div key={d} className="flex items-center justify-between rounded-md border p-2 text-sm capitalize">
                    <span>{d}</span>
                    <span>{s.correct}/{s.total}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => router.push("/dashboard")}>Dashboard</Button>
              <Button onClick={resetAndRetake}>Retake</Button>
            </div>
          </div>
        )}
      </div>
    </PageTransition>
  )
}

function QuestionUI({
  q,
  value,
  onChange,
  disabled,
}: {
  q: Question
  value: string
  onChange: (v: string) => void
  disabled?: boolean
}) {
  if (q.type === "mcq" || q.type === "true_false") {
    const options = q.options ?? []
    return (
      <RadioGroup value={value} onValueChange={onChange} className="grid gap-3">
        {options.map((opt) => (
          <Label
            key={opt}
            htmlFor={`${q.id}-${opt}`}
            className={cn(
              "flex cursor-pointer items-center justify-between rounded-lg border p-3 text-sm hover:bg-muted",
              value === opt && "border-primary bg-primary/5",
            )}
          >
            <div className="flex items-center gap-3">
              <RadioGroupItem id={`${q.id}-${opt}`} value={opt} disabled={disabled} />
              <span>{opt}</span>
            </div>
          </Label>
        ))}
      </RadioGroup>
    )
  }
  return (
    <div className="space-y-2">
      <Label htmlFor={`${q.id}-fill`} className="text-sm">Your answer</Label>
      <Input
        id={`${q.id}-fill`}
        placeholder="Type your answer"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
      />
    </div>
  )
}

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m}:${s.toString().padStart(2, "0")}`
}

