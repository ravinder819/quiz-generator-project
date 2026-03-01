import Link from "next/link"
import { Brain, CheckCircle2 } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function SignUpSuccessPage() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center p-6">
      <div className="absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-1/3 h-[400px] w-[400px] -translate-x-1/2 rounded-full bg-success/10 blur-[120px]" />
      </div>

      <div className="w-full max-w-sm text-center">
        <div className="mb-6 inline-flex items-center justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-success/10">
            <CheckCircle2 className="h-8 w-8 text-success" />
          </div>
        </div>

        <h1 className="text-2xl font-bold text-foreground">Check your email</h1>
        <p className="mt-3 text-muted-foreground leading-relaxed">
          We sent you a confirmation link. Please check your email to verify
          your account before signing in.
        </p>

        <Link href="/auth/login" className="mt-8 inline-block">
          <Button variant="outline">Back to Sign In</Button>
        </Link>
      </div>
    </div>
  )
}
