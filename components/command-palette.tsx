"use client"

import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command"
import {
  LayoutDashboard,
  Upload,
  Trophy,
  Moon,
  Sun,
  LogOut,
  Brain,
} from "lucide-react"
import { useTheme } from "next-themes"
import { createClient } from "@/lib/supabase/client"

interface CommandPaletteProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  const router = useRouter()
  const { setTheme, theme } = useTheme()
  const [quizzes, setQuizzes] = useState<{ id: string; title: string }[]>([])

  useEffect(() => {
    if (open) {
      const supabase = createClient()
      supabase
        .from("quizzes")
        .select("id, title")
        .order("created_at", { ascending: false })
        .limit(5)
        .then(({ data }) => {
          if (data) setQuizzes(data)
        })
    }
  }, [open])

  const runCommand = (command: () => void) => {
    onOpenChange(false)
    command()
  }

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput placeholder="Type a command or search..." />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>
        <CommandGroup heading="Navigation">
          <CommandItem onSelect={() => runCommand(() => router.push("/dashboard"))}>
            <LayoutDashboard className="mr-2 h-4 w-4" />
            Dashboard
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => router.push("/upload"))}>
            <Upload className="mr-2 h-4 w-4" />
            New Quiz
          </CommandItem>
          <CommandItem onSelect={() => runCommand(() => router.push("/leaderboard"))}>
            <Trophy className="mr-2 h-4 w-4" />
            Leaderboard
          </CommandItem>
        </CommandGroup>
        {quizzes.length > 0 && (
          <>
            <CommandSeparator />
            <CommandGroup heading="Recent Quizzes">
              {quizzes.map((quiz) => (
                <CommandItem
                  key={quiz.id}
                  onSelect={() => runCommand(() => router.push(`/quiz/${quiz.id}`))}
                >
                  <Brain className="mr-2 h-4 w-4" />
                  {quiz.title}
                </CommandItem>
              ))}
            </CommandGroup>
          </>
        )}
        <CommandSeparator />
        <CommandGroup heading="Actions">
          <CommandItem
            onSelect={() => runCommand(() => setTheme(theme === "dark" ? "light" : "dark"))}
          >
            {theme === "dark" ? (
              <Sun className="mr-2 h-4 w-4" />
            ) : (
              <Moon className="mr-2 h-4 w-4" />
            )}
            Toggle Theme
          </CommandItem>
          <CommandItem
            onSelect={() =>
              runCommand(async () => {
                const supabase = createClient()
                await supabase.auth.signOut()
                router.push("/")
              })
            }
          >
            <LogOut className="mr-2 h-4 w-4" />
            Sign Out
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  )
}
