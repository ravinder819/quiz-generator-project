// JS-based keyword extraction and quiz generation fallback
// Used when AI generation fails

interface FallbackQuestion {
  id: string
  type: "mcq" | "true_false" | "fill_blank"
  question: string
  options: string[] | null
  correct_answer: string
  explanation: string
  topic: string
  difficulty: "easy" | "medium" | "hard"
}

function extractSentences(text: string): string[] {
  return text
    .replace(/\n+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 20 && s.length < 300 && /[a-zA-Z]/.test(s))
}

function extractKeywords(text: string): string[] {
  const stopWords = new Set([
    "the", "a", "an", "is", "are", "was", "were", "be", "been", "being",
    "have", "has", "had", "do", "does", "did", "will", "would", "could",
    "should", "may", "might", "shall", "can", "need", "dare", "ought",
    "used", "to", "of", "in", "for", "on", "with", "at", "by", "from",
    "as", "into", "through", "during", "before", "after", "above", "below",
    "between", "out", "off", "over", "under", "again", "further", "then",
    "once", "here", "there", "when", "where", "why", "how", "all", "each",
    "every", "both", "few", "more", "most", "other", "some", "such", "no",
    "not", "only", "own", "same", "so", "than", "too", "very", "just",
    "because", "but", "and", "or", "if", "while", "although", "this",
    "that", "these", "those", "it", "its", "they", "them", "their", "we",
    "us", "our", "you", "your", "he", "she", "him", "her", "his",
    "which", "what", "who", "whom", "whose",
  ])

  const words = text.toLowerCase().match(/\b[a-z]{3,}\b/g) || []
  const freq: Record<string, number> = {}
  words.forEach((w) => {
    if (!stopWords.has(w)) freq[w] = (freq[w] || 0) + 1
  })

  return Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 30)
    .map(([word]) => word)
}

function detectTopics(keywords: string[]): string[] {
  return keywords.slice(0, 5).map((k) => k.charAt(0).toUpperCase() + k.slice(1))
}

function generateMCQ(
  sentence: string,
  keywords: string[],
  topic: string,
  id: string,
  diff: "easy" | "medium" | "hard"
): FallbackQuestion {
  const keywordInSentence = keywords.find((k) =>
    sentence.toLowerCase().includes(k)
  ) || keywords[0]

  const question = `According to the notes, which of the following is correct about "${keywordInSentence}"?`

  const correct = sentence.length > 100 ? sentence.slice(0, 100) + "..." : sentence
  const distractors = [
    `The opposite of what was stated about ${keywordInSentence}`,
    `${keywordInSentence} is not mentioned in the notes`,
    `None of the above statements are accurate`,
  ]

  const options = [correct, ...distractors].sort(() => Math.random() - 0.5)

  return {
    id,
    type: "mcq",
    question,
    options,
    correct_answer: correct,
    explanation: `The correct answer is based on the study material: "${sentence}"`,
    topic,
    difficulty: diff,
  }
}

function generateTrueFalse(
  sentence: string,
  topic: string,
  id: string,
  diff: "easy" | "medium" | "hard"
): FallbackQuestion {
  const isTrue = Math.random() > 0.4
  const question = isTrue
    ? `True or False: ${sentence}`
    : `True or False: ${sentence.replace(/\b(is|are|was|were)\b/, "is not")}`

  return {
    id,
    type: "true_false",
    question,
    options: ["True", "False"],
    correct_answer: isTrue ? "True" : "False",
    explanation: `This statement is ${isTrue ? "true" : "false"} based on the study material.`,
    topic,
    difficulty: diff,
  }
}

function generateFillBlank(
  sentence: string,
  keywords: string[],
  topic: string,
  id: string,
  diff: "easy" | "medium" | "hard"
): FallbackQuestion {
  const keyword = keywords.find((k) => sentence.toLowerCase().includes(k)) || keywords[0]
  const question = sentence.replace(new RegExp(`\\b${keyword}\\b`, "gi"), "___")

  return {
    id,
    type: "fill_blank",
    question: `Fill in the blank: ${question}`,
    options: null,
    correct_answer: keyword,
    explanation: `The missing word is "${keyword}". Full sentence: "${sentence}"`,
    topic,
    difficulty: diff,
  }
}

export function generateFallbackQuiz(
  text: string,
  numQuestions: number,
  difficulty: string,
  title: string
) {
  const sentences = extractSentences(text)
  const keywords = extractKeywords(text)
  const topics = detectTopics(keywords)
  const questions: FallbackQuestion[] = []

  const difficulties: ("easy" | "medium" | "hard")[] =
    difficulty === "adaptive"
      ? ["easy", "medium", "hard"]
      : [difficulty as "easy" | "medium" | "hard"]

  const usableSentences = sentences.slice(0, Math.max(numQuestions * 2, 30))

  for (let i = 0; i < numQuestions && i < usableSentences.length; i++) {
    const s = usableSentences[i]
    const topic = topics[i % topics.length]
    const diff = difficulties[i % difficulties.length]
    const id = `q${i + 1}`

    const r = Math.random()
    if (r < 0.6) {
      questions.push(generateMCQ(s, keywords, topic, id, diff))
    } else if (r < 0.8) {
      questions.push(generateTrueFalse(s, topic, id, diff))
    } else {
      questions.push(generateFillBlank(s, keywords, topic, id, diff))
    }
  }

  return {
    title: title || "Study Quiz",
    summary: `This quiz covers ${topics.slice(0, 3).join(", ")} based on your uploaded notes. It contains ${questions.length} questions across multiple formats.`,
    topics,
    questions,
  }
}
