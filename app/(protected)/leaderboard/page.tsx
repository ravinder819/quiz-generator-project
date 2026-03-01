"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import { PageTransition } from "@/components/motion"
import { Table } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Trophy, Flame } from "lucide-react"

type LeaderRow = {
  id: string
  display_name: string | null
  xp: number
  level: number
  streak_days: number
}

export default function LeaderboardPage() {
  const [rows, setRows] = useState<LeaderRow[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      const supabase = createClient()
      // Map DB columns to app fields
      const { data } = await supabase
        .from("profiles")
        .select("id, display_name, xp, level, streak_days:streak_count")
        .order("xp", { ascending: false })
        .limit(50)

      if (data) {
        setRows(
          data.map((d: any) => ({
            id: d.id,
            display_name: d.display_name,
            xp: d.xp ?? 0,
            level: d.level ?? 1,
            streak_days: d.streak_days ?? 0,
          })) as LeaderRow[],
        )
      }
      setLoading(false)
    }
    load()
  }, [])

  return (
    <PageTransition>
      <div className="mx-auto max-w-3xl space-y-6 p-6">
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
            <Trophy className="h-5 w-5 text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Leaderboard</h1>
        </div>

        <div className="glass rounded-xl p-4">
          {loading ? (
            <div className="text-sm text-muted-foreground">Loading...</div>
          ) : rows.length === 0 ? (
            <div className="text-sm text-muted-foreground">No profiles yet. Be the first to earn XP!</div>
          ) : (
            <Table>
              <thead>
                <tr className="text-left text-xs text-muted-foreground">
                  <th className="py-2 pr-4">#</th>
                  <th className="py-2 pr-4">User</th>
                  <th className="py-2 pr-4">Level</th>
                  <th className="py-2 pr-4">XP</th>
                  <th className="py-2 pr-4">Streak</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={r.id} className="border-t">
                    <td className="py-3 pr-4">{i + 1}</td>
                    <td className="py-3 pr-4">
                      <span className="font-medium text-foreground">
                        {r.display_name || "Anonymous"}
                      </span>
                      {i < 3 && (
                        <Badge variant="secondary" className="ml-2">
                          Top {i + 1}
                        </Badge>
                      )}
                    </td>
                    <td className="py-3 pr-4">Lv {r.level}</td>
                    <td className="py-3 pr-4">{r.xp.toLocaleString()}</td>
                    <td className="py-3 pr-4">
                      <span className="inline-flex items-center gap-1">
                        <Flame className="h-3.5 w-3.5 text-warning" />
                        {r.streak_days}d
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
        </div>
      </div>
    </PageTransition>
  )
}

