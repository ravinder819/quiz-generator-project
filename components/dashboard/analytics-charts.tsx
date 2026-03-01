"use client"

import { useMemo } from "react"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import type { QuizAttempt } from "@/lib/types"

interface AnalyticsChartsProps {
  attempts: QuizAttempt[]
}

export function AnalyticsCharts({ attempts }: AnalyticsChartsProps) {
  const topicData = useMemo(() => {
    const topics: Record<string, { correct: number; total: number }> = {}
    attempts.forEach((a) => {
      if (a.topic_scores) {
        Object.entries(a.topic_scores).forEach(([topic, scores]) => {
          if (!topics[topic]) topics[topic] = { correct: 0, total: 0 }
          topics[topic].correct += scores.correct
          topics[topic].total += scores.total
        })
      }
    })
    return Object.entries(topics)
      .map(([name, { correct, total }]) => ({
        name: name.length > 12 ? name.slice(0, 12) + "..." : name,
        accuracy: total > 0 ? Math.round((correct / total) * 100) : 0,
      }))
      .sort((a, b) => b.accuracy - a.accuracy)
      .slice(0, 8)
  }, [attempts])

  const improvementData = useMemo(() => {
    return attempts
      .slice()
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
      .slice(-10)
      .map((a, i) => ({
        quiz: `Q${i + 1}`,
        score: Math.round((a.score / a.total) * 100),
      }))
  }, [attempts])

  const difficultyData = useMemo(() => {
    const diffs: Record<string, { correct: number; total: number }> = {}
    attempts.forEach((a) => {
      if (a.difficulty_scores) {
        Object.entries(a.difficulty_scores).forEach(([diff, scores]) => {
          if (!diffs[diff]) diffs[diff] = { correct: 0, total: 0 }
          diffs[diff].correct += scores.correct
          diffs[diff].total += scores.total
        })
      }
    })
    const colors = { easy: "var(--success)", medium: "var(--warning)", hard: "var(--destructive)" }
    return Object.entries(diffs).map(([name, { correct, total }]) => ({
      name,
      value: total > 0 ? Math.round((correct / total) * 100) : 0,
      fill: colors[name as keyof typeof colors] || "var(--primary)",
    }))
  }, [attempts])

  if (attempts.length === 0) {
    return (
      <div className="glass rounded-xl p-8 text-center text-muted-foreground">
        Complete some quizzes to see your analytics here.
      </div>
    )
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Topic-wise Accuracy */}
      {topicData.length > 0 && (
        <div className="glass rounded-xl p-5">
          <h3 className="mb-4 text-sm font-semibold text-foreground">Topic Accuracy</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={topicData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="name" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
              <YAxis tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} domain={[0, 100]} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--popover)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                  color: "var(--popover-foreground)",
                }}
              />
              <Bar dataKey="accuracy" fill="var(--primary)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Improvement Over Time */}
      {improvementData.length > 1 && (
        <div className="glass rounded-xl p-5">
          <h3 className="mb-4 text-sm font-semibold text-foreground">Improvement Over Time</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={improvementData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="quiz" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} />
              <YAxis tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} domain={[0, 100]} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--popover)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                  color: "var(--popover-foreground)",
                }}
              />
              <Line
                type="monotone"
                dataKey="score"
                stroke="var(--primary)"
                strokeWidth={2}
                dot={{ fill: "var(--primary)", r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Difficulty Performance */}
      {difficultyData.length > 0 && (
        <div className="glass rounded-xl p-5 lg:col-span-2">
          <h3 className="mb-4 text-sm font-semibold text-foreground">Difficulty Performance</h3>
          <div className="flex items-center justify-center">
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie
                  data={difficultyData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}%`}
                >
                  {difficultyData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  )
}
