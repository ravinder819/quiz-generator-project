"use client"

import { motion } from "framer-motion"
import { Flame, Trophy, Zap, Target, TrendingUp, BookOpen } from "lucide-react"
import { cn } from "@/lib/utils"
import { xpToNextLevel } from "@/lib/types"
import type { Profile } from "@/lib/types"

interface StatsCardsProps {
  profile: Profile
  totalQuizzes: number
  avgScore: number
  totalAttempts: number
}

const stagger = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.08 } },
}

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
}

export function StatsCards({ profile, totalQuizzes, avgScore, totalAttempts }: StatsCardsProps) {
  const xpInfo = xpToNextLevel(profile.xp)

  const stats = [
    {
      label: "Level",
      value: profile.level,
      icon: Zap,
      color: "text-primary",
      bgColor: "bg-primary/10",
      extra: (
        <div className="mt-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{xpInfo.current} XP</span>
            <span>{xpInfo.needed} XP</span>
          </div>
          <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${xpInfo.progress}%` }}
              transition={{ duration: 1, delay: 0.5 }}
              className="h-full rounded-full bg-primary"
            />
          </div>
        </div>
      ),
    },
    {
      label: "Streak",
      value: `${profile.streak_days}d`,
      icon: Flame,
      color: profile.streak_days > 0 ? "text-orange-500" : "text-muted-foreground",
      bgColor: profile.streak_days > 0 ? "bg-orange-500/10" : "bg-muted",
    },
    {
      label: "Avg Score",
      value: `${Math.round(avgScore)}%`,
      icon: Target,
      color: avgScore >= 80 ? "text-success" : avgScore >= 50 ? "text-warning" : "text-destructive",
      bgColor: avgScore >= 80 ? "bg-success/10" : avgScore >= 50 ? "bg-warning/10" : "bg-destructive/10",
    },
    {
      label: "Quizzes",
      value: totalQuizzes,
      icon: BookOpen,
      color: "text-chart-3",
      bgColor: "bg-chart-3/10",
    },
  ]

  return (
    <motion.div
      variants={stagger}
      initial="hidden"
      animate="show"
      className="grid grid-cols-2 gap-4 lg:grid-cols-4"
    >
      {stats.map((stat) => (
        <motion.div
          key={stat.label}
          variants={fadeUp}
          className="glass rounded-xl p-5"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {stat.label}
            </span>
            <div className={cn("flex h-8 w-8 items-center justify-center rounded-lg", stat.bgColor)}>
              <stat.icon className={cn("h-4 w-4", stat.color)} />
            </div>
          </div>
          <div className={cn("mt-2 text-2xl font-bold", stat.color)}>
            {stat.value}
          </div>
          {stat.extra}
        </motion.div>
      ))}
    </motion.div>
  )
}
