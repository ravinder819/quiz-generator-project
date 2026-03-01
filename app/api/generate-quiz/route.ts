import { generateText, Output } from "ai"
import { z } from "zod"
import { generateFallbackQuiz } from "@/lib/fallback-nlp"

const questionSchema = z.object({
  id: z.string(),
  type: z.enum(["mcq", "true_false", "fill_blank"]),
  question: z.string(),
  options: z.array(z.string()).nullable(),
  correct_answer: z.string(),
  explanation: z.string(),
  topic: z.string(),
  difficulty: z.enum(["easy", "medium", "hard"]),
})

const quizOutputSchema = z.object({
  title: z.string(),
  summary: z.string(),
  topics: z.array(z.string()),
  questions: z.array(questionSchema),
})

export async function POST(req: Request) {
  try {
    const { text, numQuestions, difficulty, title } = await req.json()

    // If text is missing or very short (e.g., scanned PDFs), fall back to heuristic generator
    if (!text || text.length < 50) {
      const seed = [title, text].filter(Boolean).join("\n").trim() || "General Study Notes"
      const fallbackQuiz = generateFallbackQuiz(seed, numQuestions, difficulty, title)
      return Response.json(fallbackQuiz)
    }

    try {
      const { output } = await generateText({
        model: "openai/gpt-4o-mini",
        output: Output.object({ schema: quizOutputSchema }),
        messages: [
          {
            role: "user",
            content: `You are an expert educational quiz generator. Analyze the following study notes and generate a quiz.

Requirements:
- Generate exactly ${numQuestions} questions
- Mix question types: approximately 60% MCQ, 20% true/false, 20% fill-in-the-blank
- Difficulty: ${difficulty === "adaptive" ? "mix of easy, medium, and hard" : difficulty}
- Each question must have a clear, detailed explanation
- Detect the main topics from the text
- Generate a brief summary of the content (2-3 sentences)
- For MCQ questions, provide exactly 4 options
- For true/false, correct_answer should be "True" or "False", options should be ["True", "False"]
- For fill_blank, the question should have a blank marked with "___", correct_answer is the word(s) that fill the blank, options should be null
- IDs should be "q1", "q2", etc.
- Title should be descriptive based on the content, or use "${title}" if appropriate

Study Notes:
${text.slice(0, 12000)}`,
          },
        ],
      })

      if (output && output.questions && output.questions.length > 0) {
        return Response.json(output)
      }

      throw new Error("AI returned empty output")
    } catch (aiError) {
      console.error("AI generation failed, using fallback:", aiError)
      const fallbackQuiz = generateFallbackQuiz(text, numQuestions, difficulty, title)
      return Response.json(fallbackQuiz)
    }
  } catch (error) {
    console.error("Quiz generation error:", error)
    return Response.json(
      { error: "Failed to generate quiz" },
      { status: 500 }
    )
  }
}
