import { createClient } from "@/lib/supabase/server"

export async function GET() {
  const urlPresent = !!process.env.NEXT_PUBLIC_SUPABASE_URL
  const keyPresent = !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  let profilesOk = false
  let details: any = null

  try {
    const supabase = await createClient()
    const { error } = await supabase.from("profiles").select("id").limit(1)
    if (!error) {
      profilesOk = true
    } else {
      details = { message: error.message }
    }
  } catch (e: any) {
    details = { message: e?.message || "unknown error" }
  }

  return Response.json({
    urlPresent,
    keyPresent,
    profilesOk,
    details,
  })
}
