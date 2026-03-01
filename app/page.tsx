"use client"

import Link from "next/link"
import { motion } from "framer-motion"
import { Brain, Upload, Zap, Trophy, BarChart3, Shield, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"

const features = [
  {
    icon: Upload,
    title: "Upload Your Notes",
    description: "Drop your PDF or text files and let AI analyze your study material instantly.",
  },
  {
    icon: Zap,
    title: "AI-Powered Generation",
    description: "Get MCQs, true/false, and fill-in-the-blank questions tailored to your content.",
  },
  {
    icon: Brain,
    title: "Adaptive Difficulty",
    description: "Questions get harder as you improve. Focus on weak areas automatically.",
  },
  {
    icon: BarChart3,
    title: "Deep Analytics",
    description: "Track topic-wise accuracy, improvement over time, and difficulty performance.",
  },
  {
    icon: Trophy,
    title: "Gamification",
    description: "Earn XP, maintain streaks, unlock badges, and climb the leaderboard.",
  },
  {
    icon: Shield,
    title: "Study & Exam Modes",
    description: "Learn with explanations in Study mode, or test yourself in timed Exam mode.",
  },
]

const stagger = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
}

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <header className="glass-strong sticky top-0 z-50">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 lg:px-8">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <Brain className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-lg font-bold text-foreground">AutoQuiz</span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/auth/login">
              <Button variant="ghost" size="sm">Log in</Button>
            </Link>
            <Link href="/auth/sign-up">
              <Button size="sm">Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="relative overflow-hidden px-4 pb-20 pt-24 lg:px-8 lg:pt-32">
          <div className="absolute inset-0 -z-10">
            <div className="absolute left-1/2 top-0 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-primary/10 blur-[120px]" />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="mx-auto max-w-3xl text-center"
          >
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary">
              <Zap className="h-3.5 w-3.5" />
              AI-Powered Learning
            </div>

            <h1 className="text-balance text-4xl font-bold tracking-tight text-foreground sm:text-6xl lg:text-7xl">
              Turn your notes into
              <span className="text-primary"> quizzes </span>
              instantly
            </h1>

            <p className="mx-auto mt-6 max-w-xl text-pretty text-lg leading-relaxed text-muted-foreground">
              Upload any study material and let AI generate personalized quizzes.
              Track progress, earn badges, and master any subject.
            </p>

            <div className="mt-10 flex items-center justify-center gap-4">
              <Link href="/auth/sign-up">
                <Button size="lg" className="gap-2">
                  Start Learning
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link href="/auth/login">
                <Button variant="outline" size="lg">
                  Log In
                </Button>
              </Link>
            </div>
          </motion.div>
        </section>

        {/* Features */}
        <section className="px-4 py-20 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mb-16 text-center"
            >
              <h2 className="text-balance text-3xl font-bold text-foreground sm:text-4xl">
                Everything you need to study smarter
              </h2>
              <p className="mt-4 text-lg text-muted-foreground">
                Powered by AI, designed for students who want results.
              </p>
            </motion.div>

            <motion.div
              variants={stagger}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
            >
              {features.map((feature) => (
                <motion.div
                  key={feature.title}
                  variants={fadeUp}
                  className="glass group rounded-xl p-6 transition-all hover:shadow-lg hover:shadow-primary/5"
                >
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <feature.icon className="h-6 w-6" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground">{feature.title}</h3>
                  <p className="mt-2 leading-relaxed text-muted-foreground">{feature.description}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* CTA */}
        <section className="px-4 py-20 lg:px-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="mx-auto max-w-3xl rounded-2xl bg-primary/5 p-12 text-center"
          >
            <h2 className="text-balance text-3xl font-bold text-foreground">
              Ready to ace your next exam?
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Join thousands of students using AI to study more effectively.
            </p>
            <Link href="/auth/sign-up" className="mt-8 inline-block">
              <Button size="lg" className="gap-2">
                Get Started Free
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </motion.div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border px-4 py-8 lg:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Brain className="h-4 w-4" />
            AutoQuiz
          </div>
          <p className="text-sm text-muted-foreground">
            Built with AI for smarter studying.
          </p>
        </div>
      </footer>
    </div>
  )
}
