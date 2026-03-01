import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!url || !key) {
    if (typeof window !== 'undefined') {
      // eslint-disable-next-line no-console
      console.warn('[supabase] NEXT_PUBLIC_SUPABASE_URL/ANON_KEY not set. Running in no-backend mode.')
    }
    const noop = async (payload?: any) => ({ data: null, error: null, ...payload })
    const error = async (message: string) => ({ data: null, error: { message } })

    const stub = {
      auth: {
        getUser: async () => ({ data: { user: null }, error: null }),
        signInWithPassword: () => error('Supabase not configured'),
        signUp: () => error('Supabase not configured'),
        signOut: async () => ({ error: null }),
        exchangeCodeForSession: () => error('Supabase not configured'),
      },
      from: (_: string) => {
        const builder: any = {
          select: (_sel?: string) => ({
            eq: (_c: string, _v: any) => ({
              order: (_c2: string, _o?: any) => Promise.resolve({ data: [], error: null }),
              single: () => Promise.resolve({ data: null, error: null }),
            }),
            order: (_c2: string, _o?: any) => Promise.resolve({ data: [], error: null }),
            limit: (_n: number) => Promise.resolve({ data: [], error: null }),
            single: () => Promise.resolve({ data: null, error: null }),
          }),
          insert: (_v: any) => ({
            select: (_s?: string) => ({
              single: () => Promise.resolve({ data: { id: 'dev-stub-id' }, error: null }),
            }),
          }),
          upsert: (_v: any, _opts?: any) => Promise.resolve({ data: null, error: null }),
          update: (_v: any) => Promise.resolve({ data: null, error: null }),
          delete: () => Promise.resolve({ data: null, error: null }),
        }
        return builder
      },
    }
    return stub as any
  }

  return createBrowserClient(url, key)
}
