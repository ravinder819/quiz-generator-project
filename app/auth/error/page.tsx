import Link from "next/link"
import { AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"

export default async function AuthErrorPage({
  searchParams,
}: {
  searchParams: Promise<{ error: string }>
}) {
  const params = await searchParams

  return (
    <div className="flex min-h-screen w-full items-center justify-center p-6">
      <div className="w-full max-w-sm text-center">
        <div className="mb-6 inline-flex items-center justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
            <AlertTriangle className="h-8 w-8 text-destructive" />
          </div>
        </div>

        <h1 className="text-2xl font-bold text-foreground">Something went wrong</h1>
        <p className="mt-3 text-muted-foreground leading-relaxed">
          {params?.error
            ? `Error: ${params.error}`
            : "An unspecified error occurred during authentication."}
        </p>

        <Link href="/auth/login" className="mt-8 inline-block">
          <Button variant="outline">Try Again</Button>
        </Link>
      </div>
    </div>
  )
}
