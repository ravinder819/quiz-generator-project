"use client"

import { motion } from "framer-motion"
import {
  Sparkles,
  Trophy,
  Flame,
  Zap,
  Award,
  Timer,
  BookOpen,
  Moon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { BADGES } from "@/lib/types"

const iconMap: Record<string, React.ElementType> = {
  Sparkles,
  Trophy,
  Flame,
  Zap,
  Award,
  Timer,
  BookOpen,
  Moon,
}

interface BadgesDisplayProps {
  earnedBadges: string[]
}

export function BadgesDisplay({ earnedBadges }: BadgesDisplayProps) {
  return (
    <div className="glass rounded-xl p-5">
      <h3 className="mb-4 text-sm font-semibold text-foreground">Badges</h3>
      <div className="grid grid-cols-4 gap-3">
        {BADGES.map((badge) => {
          const isEarned = earnedBadges.includes(badge.id)
          const Icon = iconMap[badge.icon] || Sparkles

          return (
            <motion.div
              key={badge.id}
              whileHover={{ scale: 1.1 }}
              className={cn(
                "group relative flex flex-col items-center gap-1.5 rounded-lg p-2 text-center transition-all",
                isEarned ? "opacity-100" : "opacity-30"
              )}
            >
              <div
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-xl",
                  isEarned ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                )}
              >
                <Icon className="h-5 w-5" />
              </div>
              <span className="text-[10px] font-medium leading-tight text-foreground">
                {badge.name}
              </span>

              {/* Tooltip */}
              <div className="pointer-events-none absolute -top-12 left-1/2 z-10 w-32 -translate-x-1/2 rounded-lg bg-popover p-2 text-center text-xs text-popover-foreground opacity-0 shadow-lg transition-opacity group-hover:opacity-100">
                {badge.description}
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
