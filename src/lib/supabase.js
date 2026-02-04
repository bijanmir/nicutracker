import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://drjlrscbitdpzlibmsel.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRyamxyc2NiaXRkcHpsaWJtc2VsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzAyMjU2ODAsImV4cCI6MjA4NTgwMTY4MH0.Y1vGF1zxc4trylHhAexjqPn7mlR4WgBNox6Q8w3V3vs'

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
})

export default supabase
