import { createClient } from '@supabase/supabase-js'
import { Database } from '@/types/database'

// Production Supabase credentials
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://jwiidqkftndktasalbwc.supabase.co'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imp3aWlkcWtmdG5ka3Rhc2FsYndjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjgxNDAwMDgsImV4cCI6MjA4MzcxNjAwOH0.k2BAYHklEuNbiXvOFo4ZdgsPkVF0kpFhXbkcMaGDPEk'

console.log('Supabase URL:', supabaseUrl)
console.log('Supabase Key exists:', !!supabaseAnonKey)

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
})

// Server-side client with service role key
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imp3aWlkcWtmdG5ka3Rhc2FsYndjIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc2ODE0MDAwOCwiZXhwIjoyMDgzNzE2MDA4fQ.AQiUpOpslQdYDKqlTNIDUTYVqz3p6_3sfiUdAdVjvXc'
export const supabaseAdmin = createClient<Database>(supabaseUrl, serviceRoleKey)