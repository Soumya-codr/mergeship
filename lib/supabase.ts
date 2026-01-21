import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { Database } from '@/types/database'

// Production Supabase credentials
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://jwiidqkftndktasalbwc.supabase.co'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imp3aWlkcWtmdG5ka3Rhc2FsYndjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjgxNDAwMDgsImV4cCI6MjA4MzcxNjAwOH0.k2BAYHklEuNbiXvOFo4ZdgsPkVF0kpFhXbkcMaGDPEk'

console.log('Supabase URL:', supabaseUrl)
console.log('Supabase Key exists:', !!supabaseAnonKey)

// Singleton pattern - only create one instance
let supabaseInstance: ReturnType<typeof createSupabaseClient<Database>> | null = null

export const supabase = (() => {
  if (!supabaseInstance) {
    console.log('Creating Supabase client instance...')
    supabaseInstance = createSupabaseClient<Database>(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    })
  }
  return supabaseInstance
})()

// Server-side client with service role key - MUST use different storage key!
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imp3aWlkcWtmdG5ka3Rhc2FsYndjIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2ODE0MDAwOCwiZXhwIjoyMDgzNzE2MDA4fQ.AQiUpOpslQdYDKqlTNIDUTYVqz3p6_3sfiUdAdVjvXc'

let adminInstance: ReturnType<typeof createSupabaseClient<Database>> | null = null

export const supabaseAdmin = (() => {
  if (!adminInstance) {
    adminInstance = createSupabaseClient<Database>(supabaseUrl, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
        detectSessionInUrl: false,
        storage: undefined // Prevent storage conflicts
      }
    })
  }
  return adminInstance
})()