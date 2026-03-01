"use client"

import { useCallback, useState } from "react"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import {
  Upload,
  FileText,
  X,
  Brain,
  Loader2,
  Sparkles,
  BookOpen,
  CheckCircle2,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { createClient } from "@/lib/supabase/client"
import { PageTransition } from "@/components/motion"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

type Difficulty = "easy" | "medium" | "hard" | "adaptive"
type Step = "upload" | "configure" | "generating" | "done"

export default function UploadPage() {
  const router = useRouter()
  const [step, setStep] = useState<Step>("upload")
  const [file, setFile] = useState<File | null>(null)
  const [textContent, setTextContent] = useState("")
  const [pasteMode, setPasteMode] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [title, setTitle] = useState("")
  const [numQuestions, setNumQuestions] = useState(10)
  const [difficulty, setDifficulty] = useState<Difficulty>("adaptive")
  const [generating, setGenerating] = useState(false)
  const [progress, setProgress] = useState("")
  const [quizId, setQuizId] = useState<string | null>(null)

  const extractText = useCallback(async (file: File): Promise<string> => {
    if (file.type === "application/pdf") {
      const pdfjsLib = await import("pdfjs-dist")
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`
      const arrayBuffer = await file.arrayBuffer()
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise
      let text = ""
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i)
        const content = await page.getTextContent()
        text += content.items.map((item: { str?: string }) => ("str" in item ? item.str : "")).join(" ") + "\n"
      }
      return text
    }
    return file.text()
  }, [])

  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragging(false)
      const droppedFile = e.dataTransfer.files[0]
      if (droppedFile) {
        setFile(droppedFile)
        const text = await extractText(droppedFile)
        setTextContent(text)
        setTitle(droppedFile.name.replace(/\.[^/.]+$/, ""))
        setStep("configure")
      }
    },
    [extractText]
  )

  const handleFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const selectedFile = e.target.files?.[0]
      if (selectedFile) {
        setFile(selectedFile)
        const text = await extractText(selectedFile)
        setTextContent(text)
        setTitle(selectedFile.name.replace(/\.[^/.]+$/, ""))
        setStep("configure")
      }
    },
    [extractText]
  )

  const handlePasteSubmit = () => {
    setTitle("Pasted Notes")
    setStep("configure")
  }

  const handleGenerate = async () => {
    setGenerating(true)
    setStep("generating")
    setProgress("Analyzing your notes...")

    try {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) throw new Error("Not authenticated")

      setProgress("Detecting topics...")

      const response = await fetch("/api/generate-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: textContent.slice(0, 15000),
          numQuestions,
          difficulty,
          title,
        }),
      })

      if (!response.ok) {
        const err = await response.json()
        throw new Error(err.error || "Failed to generate quiz")
      }

      setProgress("Generating questions...")
      const quizData = await response.json()

      setProgress("Saving quiz...")
      const dbDifficulty = difficulty === "adaptive" ? "medium" : difficulty
      const { data: quiz, error } = await supabase.from("quizzes").insert({
        user_id: user.id,
        title: quizData.title || title,
        questions: quizData.questions,
        source_text: textContent.slice(0, 10000),
        detected_topics: quizData.topics || [],
        difficulty: dbDifficulty,
        ai_summary: quizData.summary || null,
        question_count: quizData.questions.length,
        is_public: false,
      }).select("id").single()

      if (error) throw error

      setQuizId(quiz.id)
      setStep("done")
      toast.success("Quiz generated successfully!")
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to generate quiz")
      setStep("configure")
    } finally {
      setGenerating(false)
    }
  }

  return (
    <PageTransition>
      <div className="mx-auto max-w-2xl space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Create New Quiz</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Upload your study notes and AI will generate personalized questions.
          </p>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center gap-2">
          {["Upload", "Configure", "Generate"].map((s, i) => {
            const stepIndex = ["upload", "configure", "generating", "done"].indexOf(step)
            const isActive = i <= stepIndex
            return (
              <div key={s} className="flex items-center gap-2">
                <div className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-full text-xs font-medium transition-colors",
                  isActive ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                )}>
                  {i + 1}
                </div>
                <span className={cn(
                  "text-sm font-medium",
                  isActive ? "text-foreground" : "text-muted-foreground"
                )}>
                  {s}
                </span>
                {i < 2 && <div className={cn("h-px w-8", isActive ? "bg-primary" : "bg-muted")} />}
              </div>
            )
          })}
        </div>

        <AnimatePresence mode="wait">
          {/* Step 1: Upload */}
          {step === "upload" && (
            <motion.div
              key="upload"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              {!pasteMode ? (
                <>
                  <div
                    onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    className={cn(
                      "glass flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-12 transition-all",
                      isDragging
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50"
                    )}
                    onClick={() => document.getElementById("file-input")?.click()}
                    role="button"
                    tabIndex={0}
                    aria-label="Upload file"
                  >
                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10">
                      <Upload className="h-7 w-7 text-primary" />
                    </div>
                    <p className="text-sm font-medium text-foreground">
                      Drop your notes here or click to browse
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      PDF or TXT files up to 10MB
                    </p>
                    <input
                      id="file-input"
                      type="file"
                      accept=".pdf,.txt,.md"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </div>

                  <div className="text-center">
                    <button
                      onClick={() => setPasteMode(true)}
                      className="text-sm text-primary hover:underline"
                    >
                      Or paste your notes directly
                    </button>
                  </div>
                </>
              ) : (
                <div className="space-y-4">
                  <textarea
                    value={textContent}
                    onChange={(e) => setTextContent(e.target.value)}
                    placeholder="Paste your study notes here..."
                    className="glass min-h-[200px] w-full rounded-xl p-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => { setPasteMode(false); setTextContent("") }}
                      className="text-sm text-muted-foreground hover:text-foreground"
                    >
                      Back to file upload
                    </button>
                    <Button onClick={handlePasteSubmit} disabled={textContent.length < 50}>
                      Continue
                    </Button>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* Step 2: Configure */}
          {step === "configure" && (
            <motion.div
              key="configure"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              {file && (
                <div className="glass flex items-center gap-3 rounded-xl p-4">
                  <FileText className="h-5 w-5 text-primary" />
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{file.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {(file.size / 1024).toFixed(1)} KB &middot; {textContent.split(/\s+/).length} words
                    </p>
                  </div>
                  <button
                    onClick={() => { setFile(null); setTextContent(""); setStep("upload") }}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="title">Quiz Title</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="bg-background/50"
                />
              </div>

              <div className="space-y-2">
                <Label>Number of Questions</Label>
                <div className="flex gap-2">
                  {[5, 10, 15, 20].map((n) => (
                    <button
                      key={n}
                      onClick={() => setNumQuestions(n)}
                      className={cn(
                        "flex-1 rounded-lg py-2 text-sm font-medium transition-colors",
                        numQuestions === n
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                      )}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label>Difficulty</Label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {(["easy", "medium", "hard", "adaptive"] as const).map((d) => (
                    <button
                      key={d}
                      onClick={() => setDifficulty(d)}
                      className={cn(
                        "rounded-lg py-2 text-sm font-medium capitalize transition-colors",
                        difficulty === d
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                      )}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setStep("upload")}>
                  Back
                </Button>
                <Button onClick={handleGenerate} className="flex-1 gap-2">
                  <Sparkles className="h-4 w-4" />
                  Generate Quiz
                </Button>
              </div>
            </motion.div>
          )}

          {/* Step 3: Generating */}
          {step === "generating" && (
            <motion.div
              key="generating"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass flex flex-col items-center rounded-xl p-12 text-center"
            >
              <div className="mb-6 relative">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
                  <Brain className="h-10 w-10 text-primary" />
                </div>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-0 rounded-full border-2 border-transparent border-t-primary"
                />
              </div>
              <h3 className="text-lg font-semibold text-foreground">Generating Your Quiz</h3>
              <p className="mt-2 text-sm text-muted-foreground">{progress}</p>
            </motion.div>
          )}

          {/* Step 4: Done */}
          {step === "done" && quizId && (
            <motion.div
              key="done"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass flex flex-col items-center rounded-xl p-12 text-center"
            >
              <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-success/10">
                <CheckCircle2 className="h-10 w-10 text-success" />
              </div>
              <h3 className="text-lg font-semibold text-foreground">Quiz Ready!</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Your AI-generated quiz is ready to take.
              </p>
              <div className="mt-8 flex gap-3">
                <Button variant="outline" onClick={() => router.push("/dashboard")}>
                  Dashboard
                </Button>
                <Button onClick={() => router.push(`/quiz/${quizId}`)} className="gap-2">
                  <BookOpen className="h-4 w-4" />
                  Start Quiz
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageTransition>
  )
}
