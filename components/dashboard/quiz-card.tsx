"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { Calendar, BookOpen, Clock, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import type { Quiz } from "@/lib/types"

interface QuizCardProps {
  quiz: Quiz
  index: number
}

const difficultyColors = {
  easy: "bg-success/10 text-success",
  medium: "bg-warning/10 text-warning",
  hard: "bg-destructive/10 text-destructive",
  adaptive: "bg-primary/10 text-primary",
}

export function QuizCard({ quiz, index }: QuizCardProps) {
  const formattedDate = new Date(quiz.created_at).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  })

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="glass group rounded-xl p-5 transition-all hover:shadow-lg hover:shadow-primary/5"
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <h3 className="truncate text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
            {quiz.title}
          </h3>
          <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <BookOpen className="h-3 w-3" />
              {quiz.num_questions} questions
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {formattedDate}
            </span>
          </div>
        </div>
        <span className={cn("shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium", difficultyColors[quiz.difficulty])}>
          {quiz.difficulty}
        </span>
      </div>

      {quiz.topics && quiz.topics.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {quiz.topics.slice(0, 3).map((topic) => (
            <span
              key={topic}
              className="rounded-full bg-secondary px-2 py-0.5 text-xs text-secondary-foreground"
            >
              {topic}
            </span>
          ))}
          {quiz.topics.length > 3 && (
            <span className="rounded-full bg-secondary px-2 py-0.5 text-xs text-muted-foreground">
              +{quiz.topics.length - 3}
            </span>
          )}
        </div>
      )}

      <div className="mt-4 flex items-center justify-between">
        <p className="text-xs text-muted-foreground">
          {quiz.ai_summary ? quiz.ai_summary.slice(0, 60) + "..." : "AI-generated quiz"}
        </p>
        <Link href={`/quiz/${quiz.id}`}>
          <Button variant="ghost" size="sm" className="gap-1 text-xs">
            Start
            <ArrowRight className="h-3 w-3" />
          </Button>
        </Link>
      </div>
    </motion.div>
  )
}
