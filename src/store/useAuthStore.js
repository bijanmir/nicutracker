import { create } from 'zustand'
import { supabase } from '../lib/supabase'

const useAuthStore = create((set, get) => ({
  user: null,
  session: null,
  loading: true,
  error: null,
  isDemo: false, // Demo mode flag

  // Initialize auth state
  initialize: async () => {
    // Check if we're in demo mode
    if (get().isDemo) {
      set({ loading: false })
      return
    }
    
    try {
      // Get current session
      const { data: { session }, error } = await supabase.auth.getSession()
      
      if (error) throw error
      
      set({ 
        session, 
        user: session?.user || null, 
        loading: false 
      })

      // Listen for auth changes
      supabase.auth.onAuthStateChange((_event, session) => {
        if (!get().isDemo) {
          set({ 
            session, 
            user: session?.user || null 
          })
        }
      })
    } catch (error) {
      console.error('Auth initialization error:', error)
      set({ error: error.message, loading: false })
    }
  },

  // Enter demo mode
  enterDemo: () => {
    set({ 
      isDemo: true, 
      user: { id: 'demo-user', email: 'demo@nicutrack.app' },
      session: null,
      loading: false,
      error: null,
    })
  },

  // Exit demo mode
  exitDemo: () => {
    set({
      isDemo: false,
      user: null,
      session: null,
    })
  },

  // Sign up with email and password
  signUp: async (email, password) => {
    set({ loading: true, error: null })
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      })
      
      if (error) throw error
      
      set({ 
        user: data.user, 
        session: data.session, 
        loading: false 
      })
      
      return { success: true, data }
    } catch (error) {
      set({ error: error.message, loading: false })
      return { success: false, error: error.message }
    }
  },

  // Sign in with email and password
  signIn: async (email, password) => {
    set({ loading: true, error: null })
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      
      if (error) throw error
      
      set({ 
        user: data.user, 
        session: data.session, 
        loading: false 
      })
      
      return { success: true }
    } catch (error) {
      set({ error: error.message, loading: false })
      return { success: false, error: error.message }
    }
  },

  // Sign out
  signOut: async () => {
    set({ loading: true, error: null })
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
      
      set({ 
        user: null, 
        session: null, 
        loading: false 
      })
      
      return { success: true }
    } catch (error) {
      set({ error: error.message, loading: false })
      return { success: false, error: error.message }
    }
  },

  // Reset password
  resetPassword: async (email) => {
    set({ loading: true, error: null })
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      })
      
      if (error) throw error
      
      set({ loading: false })
      return { success: true }
    } catch (error) {
      set({ error: error.message, loading: false })
      return { success: false, error: error.message }
    }
  },

  // Clear error
  clearError: () => set({ error: null }),
}))

export default useAuthStore