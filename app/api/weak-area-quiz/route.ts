import { generateText, Output } from "ai"
import { z } from "zod"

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

const weakAreaSchema = z.object({
  questions: z.array(questionSchema),
})

export async function POST(req: Request) {
  try {
    const { weakTopics, sourceText, numQuestions } = await req.json()

    if (!weakTopics || weakTopics.length === 0) {
      return Response.json({ error: "No weak topics provided" }, { status: 400 })
    }

    const { output } = await generateText({
      model: "openai/gpt-4o-mini",
      output: Output.object({ schema: weakAreaSchema }),
      messages: [
        {
          role: "user",
          content: `Generate ${numQuestions || 5} quiz questions focusing specifically on these weak areas: ${weakTopics.join(", ")}.

The questions should help reinforce understanding of these specific topics.
Use a mix of MCQ (60%), true/false (20%), and fill-in-the-blank (20%).
Make questions medium to hard difficulty since these are areas that need improvement.

Source material for context:
${(sourceText || "").slice(0, 8000)}

IDs should be "wq1", "wq2", etc.
For MCQ, provide 4 options. For true/false, options are ["True", "False"]. For fill_blank, options should be null.`,
        },
      ],
    })

    return Response.json(output)
  } catch (error) {
    console.error("Weak area generation error:", error)
    return Response.json(
      { error: "Failed to generate weak area quiz" },
      { status: 500 }
    )
  }
}
