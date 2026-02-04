import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import * as db from '../lib/supabaseData'
import { supabase } from '../lib/supabase'

// Helper to normalize date strings (handles both "2026-02-04" and "2026-02-04T00:00:00")
const normalizeDate = (date) => {
  if (!date) return null
  return String(date).split('T')[0]
}

const useStore = create(
  persist(
    (set, get) => ({
      // Babies
      babies: [],
      activeBabyId: null,
      
      // Entries
      weights: [],
      feeds: [],
      diapers: [],
      events: [],
      dailyVitals: [],
      
      // Settings
      weightUnit: 'both', // 'metric', 'imperial', or 'both'
      
      // UI State (not persisted)
      currentPage: 'home',
      isModalOpen: false,
      modalType: null,
      editingEntry: null,
      toast: null,
      
      // Set data from Supabase (called after login)
      setDataFromSupabase: (data) => set({
        babies: data.babies || [],
        weights: data.weights || [],
        feeds: data.feeds || [],
        diapers: data.diapers || [],
        events: data.events || [],
        activeBabyId: data.babies?.[0]?.id || null,
      }),
      
      // Settings Actions
      setWeightUnit: async (unit) => {
        set({ weightUnit: unit })
        // Sync to Supabase
        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
          try {
            await db.updateProfile(user.id, { weightUnit: unit })
          } catch (error) {
            console.error('Error saving weight unit:', error)
          }
        }
      },
      
      // Baby Actions
      addBaby: async (baby) => {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) {
          console.error('No user logged in')
          return
        }
        
        try {
          const newBaby = await db.createBaby(user.id, baby)
          
          set((state) => {
            const newBabies = [...state.babies, newBaby]
            return {
              babies: newBabies,
              activeBabyId: state.activeBabyId || newBaby.id,
            }
          })
          
          return newBaby
        } catch (error) {
          console.error('Error creating baby:', error)
          get().showToast('Error saving baby', 'error')
        }
      },
      
      updateBaby: async (id, updates) => {
        try {
          await db.updateBaby(id, updates)
          set((state) => ({
            babies: state.babies.map((b) => 
              b.id === id ? { ...b, ...updates } : b
            ),
          }))
        } catch (error) {
          console.error('Error updating baby:', error)
          get().showToast('Error updating baby', 'error')
        }
      },
      
      deleteBaby: async (id) => {
        try {
          await db.deleteBaby(id)
          set((state) => {
            const newBabies = state.babies.filter((b) => b.id !== id)
            return {
              babies: newBabies,
              activeBabyId: state.activeBabyId === id 
                ? (newBabies[0]?.id || null) 
                : state.activeBabyId,
              weights: state.weights.filter((w) => w.babyId !== id),
              feeds: state.feeds.filter((f) => f.babyId !== id),
              diapers: state.diapers.filter((d) => d.babyId !== id),
              events: state.events.filter((e) => e.babyId !== id),
            }
          })
        } catch (error) {
          console.error('Error deleting baby:', error)
          get().showToast('Error deleting baby', 'error')
        }
      },
      
      setActiveBaby: (id) => set({ activeBabyId: id }),
      
      getActiveBaby: () => {
        const state = get()
        return state.babies.find((b) => b.id === state.activeBabyId) || null
      },
      
      // Weight Actions
      addWeight: async (weight) => {
        const { data: { user } } = await supabase.auth.getUser()
        const state = get()
        if (!user || !state.activeBabyId) return
        
        try {
          const newWeight = await db.createWeight(user.id, state.activeBabyId, weight)
          set((state) => ({
            weights: [...state.weights, newWeight],
          }))
          return newWeight
        } catch (error) {
          console.error('Error creating weight:', error)
          get().showToast('Error saving weight', 'error')
        }
      },
      
      updateWeight: async (id, updates) => {
        try {
          await db.updateWeight(id, updates)
          set((state) => ({
            weights: state.weights.map((w) => 
              w.id === id ? { ...w, ...updates } : w
            ),
          }))
        } catch (error) {
          console.error('Error updating weight:', error)
          get().showToast('Error updating weight', 'error')
        }
      },
      
      deleteWeight: async (id) => {
        try {
          await db.deleteWeight(id)
          set((state) => ({
            weights: state.weights.filter((w) => w.id !== id),
          }))
        } catch (error) {
          console.error('Error deleting weight:', error)
          get().showToast('Error deleting weight', 'error')
        }
      },
      
      // Feed Actions
      addFeed: async (feed) => {
        const { data: { user } } = await supabase.auth.getUser()
        const state = get()
        if (!user || !state.activeBabyId) return
        
        try {
          const newFeed = await db.createFeed(user.id, state.activeBabyId, feed)
          set((state) => ({
            feeds: [...state.feeds, newFeed],
          }))
          return newFeed
        } catch (error) {
          console.error('Error creating feed:', error)
          get().showToast('Error saving feed', 'error')
        }
      },
      
      updateFeed: async (id, updates) => {
        try {
          await db.updateFeed(id, updates)
          set((state) => ({
            feeds: state.feeds.map((f) => 
              f.id === id ? { ...f, ...updates } : f
            ),
          }))
        } catch (error) {
          console.error('Error updating feed:', error)
          get().showToast('Error updating feed', 'error')
        }
      },
      
      deleteFeed: async (id) => {
        try {
          await db.deleteFeed(id)
          set((state) => ({
            feeds: state.feeds.filter((f) => f.id !== id),
          }))
        } catch (error) {
          console.error('Error deleting feed:', error)
          get().showToast('Error deleting feed', 'error')
        }
      },
      
      // Diaper Actions
      addDiaper: async (diaper) => {
        const { data: { user } } = await supabase.auth.getUser()
        const state = get()
        if (!user || !state.activeBabyId) return
        
        try {
          const newDiaper = await db.createDiaper(user.id, state.activeBabyId, diaper)
          set((state) => ({
            diapers: [...state.diapers, newDiaper],
          }))
          return newDiaper
        } catch (error) {
          console.error('Error creating diaper:', error)
          get().showToast('Error saving diaper', 'error')
        }
      },
      
      updateDiaper: async (id, updates) => {
        try {
          await db.updateDiaper(id, updates)
          set((state) => ({
            diapers: state.diapers.map((d) => 
              d.id === id ? { ...d, ...updates } : d
            ),
          }))
        } catch (error) {
          console.error('Error updating diaper:', error)
          get().showToast('Error updating diaper', 'error')
        }
      },
      
      deleteDiaper: async (id) => {
        try {
          await db.deleteDiaper(id)
          set((state) => ({
            diapers: state.diapers.filter((d) => d.id !== id),
          }))
        } catch (error) {
          console.error('Error deleting diaper:', error)
          get().showToast('Error deleting diaper', 'error')
        }
      },
      
      // Event Actions
      addEvent: async (event) => {
        const { data: { user } } = await supabase.auth.getUser()
        const state = get()
        if (!user || !state.activeBabyId) return
        
        try {
          const newEvent = await db.createEvent(user.id, state.activeBabyId, event)
          set((state) => ({
            events: [...state.events, newEvent],
          }))
          return newEvent
        } catch (error) {
          console.error('Error creating event:', error)
          get().showToast('Error saving event', 'error')
        }
      },
      
      updateEvent: async (id, updates) => {
        try {
          await db.updateEvent(id, updates)
          set((state) => ({
            events: state.events.map((e) => 
              e.id === id ? { ...e, ...updates } : e
            ),
          }))
        } catch (error) {
          console.error('Error updating event:', error)
          get().showToast('Error updating event', 'error')
        }
      },
      
      deleteEvent: async (id) => {
        try {
          await db.deleteEvent(id)
          set((state) => ({
            events: state.events.filter((e) => e.id !== id),
          }))
        } catch (error) {
          console.error('Error deleting event:', error)
          get().showToast('Error deleting event', 'error')
        }
      },
      
      // UI Actions
      setCurrentPage: (page) => set({ currentPage: page }),
      
      openModal: (type, entry = null) => set({ 
        isModalOpen: true, 
        modalType: type,
        editingEntry: entry,
      }),
      
      closeModal: () => set({ 
        isModalOpen: false, 
        modalType: null,
        editingEntry: null,
      }),
      
      showToast: (message, type = 'success') => {
        set({ toast: { message, type } })
        setTimeout(() => {
          set({ toast: null })
        }, 3000)
      },
      
      // Data Helpers
      getEntriesForDate: (date) => {
        const state = get()
        const babyId = state.activeBabyId
        const dateStr = normalizeDate(date) || new Date().toISOString().split('T')[0]
        
        return {
          weights: state.weights.filter(
            (w) => w.babyId === babyId && normalizeDate(w.date) === dateStr
          ),
          feeds: state.feeds.filter(
            (f) => f.babyId === babyId && normalizeDate(f.date) === dateStr
          ),
          diapers: state.diapers.filter(
            (d) => d.babyId === babyId && normalizeDate(d.date) === dateStr
          ),
          events: state.events.filter(
            (e) => e.babyId === babyId && normalizeDate(e.date) === dateStr
          ),
        }
      },
      
      getLatestWeight: () => {
        const state = get()
        const babyWeights = state.weights
          .filter((w) => w.babyId === state.activeBabyId)
          .sort((a, b) => {
            const dateCompare = b.date.localeCompare(a.date)
            if (dateCompare !== 0) return dateCompare
            return (b.time || '').localeCompare(a.time || '')
          })
        return babyWeights[0] || null
      },
      
      getPreviousWeight: () => {
        const state = get()
        const babyWeights = state.weights
          .filter((w) => w.babyId === state.activeBabyId)
          .sort((a, b) => {
            const dateCompare = b.date.localeCompare(a.date)
            if (dateCompare !== 0) return dateCompare
            return (b.time || '').localeCompare(a.time || '')
          })
        return babyWeights[1] || null
      },
      
      getWeightHistory: () => {
        const state = get()
        return state.weights
          .filter((w) => w.babyId === state.activeBabyId)
          .sort((a, b) => {
            const dateCompare = a.date.localeCompare(b.date)
            if (dateCompare !== 0) return dateCompare
            return (a.time || '').localeCompare(b.time || '')
          })
      },
      
      getTodayStats: () => {
        const state = get()
        const today = new Date().toISOString().split('T')[0]
        const babyId = state.activeBabyId
        
        const todayFeeds = state.feeds.filter(
          (f) => f.babyId === babyId && normalizeDate(f.date) === today
        )
        const todayDiapers = state.diapers.filter(
          (d) => d.babyId === babyId && normalizeDate(d.date) === today
        )
        const todayEvents = state.events.filter(
          (e) => e.babyId === babyId && normalizeDate(e.date) === today
        )
        
        return {
          feedCount: todayFeeds.length,
          totalVolume: todayFeeds.reduce((sum, f) => sum + (f.volumeMl || 0), 0),
          wetDiapers: todayDiapers.filter(
            (d) => d.type === 'wet' || d.type === 'both'
          ).length,
          dirtyDiapers: todayDiapers.filter(
            (d) => d.type === 'dirty' || d.type === 'both'
          ).length,
          eventCount: todayEvents.length,
        }
      },
      
      getRecentEntries: (limit = 10) => {
        const state = get()
        const babyId = state.activeBabyId
        
        const allEntries = [
          ...state.weights.filter((w) => w.babyId === babyId).map((w) => ({ ...w, entryType: 'weight' })),
          ...state.feeds.filter((f) => f.babyId === babyId).map((f) => ({ ...f, entryType: 'feed' })),
          ...state.diapers.filter((d) => d.babyId === babyId).map((d) => ({ ...d, entryType: 'diaper' })),
          ...state.events.filter((e) => e.babyId === babyId).map((e) => ({ ...e, entryType: 'event' })),
        ]
        
        return allEntries
          .sort((a, b) => {
            const dateCompare = b.date.localeCompare(a.date)
            if (dateCompare !== 0) return dateCompare
            return (b.time || '').localeCompare(a.time || '')
          })
          .slice(0, limit)
      },
      
      // Export
      exportData: () => {
        const state = get()
        return JSON.stringify({
          babies: state.babies,
          weights: state.weights,
          feeds: state.feeds,
          diapers: state.diapers,
          events: state.events,
          weightUnit: state.weightUnit,
          exportedAt: new Date().toISOString(),
        }, null, 2)
      },
      
      clearAllData: async () => {
        // Delete all data from Supabase
        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
          try {
            // Delete in order due to foreign key constraints
            await supabase.from('events').delete().eq('user_id', user.id)
            await supabase.from('diapers').delete().eq('user_id', user.id)
            await supabase.from('feeds').delete().eq('user_id', user.id)
            await supabase.from('weights').delete().eq('user_id', user.id)
            await supabase.from('babies').delete().eq('user_id', user.id)
          } catch (error) {
            console.error('Error clearing data from Supabase:', error)
          }
        }
        
        // Clear local state
        set({
          babies: [],
          activeBabyId: null,
          weights: [],
          feeds: [],
          diapers: [],
          events: [],
          dailyVitals: [],
        })
      },
      
      deleteAccount: async () => {
        const { data: { user } } = await supabase.auth.getUser()
        if (!user) return { success: false, error: 'No user logged in' }
        
        try {
          // Delete all user data first
          await supabase.from('events').delete().eq('user_id', user.id)
          await supabase.from('diapers').delete().eq('user_id', user.id)
          await supabase.from('feeds').delete().eq('user_id', user.id)
          await supabase.from('weights').delete().eq('user_id', user.id)
          await supabase.from('babies').delete().eq('user_id', user.id)
          
          // Call the delete_user function to remove auth account
          const { error } = await supabase.rpc('delete_user')
          if (error) throw error
          
          // Clear local state
          set({
            babies: [],
            activeBabyId: null,
            weights: [],
            feeds: [],
            diapers: [],
            events: [],
            dailyVitals: [],
          })
          
          // Sign out
          await supabase.auth.signOut()
          
          return { success: true }
        } catch (error) {
          console.error('Error deleting account:', error)
          return { success: false, error: error.message }
        }
      },
    }),
    {
      name: 'nicutrack-storage',
      partialize: (state) => ({
        // Only persist data, not UI state
        babies: state.babies,
        activeBabyId: state.activeBabyId,
        weights: state.weights,
        feeds: state.feeds,
        diapers: state.diapers,
        events: state.events,
        dailyVitals: state.dailyVitals,
        weightUnit: state.weightUnit,
        // Excluded: toast, isModalOpen, modalType, editingEntry, currentPage
      }),
    }
  )
)

export default useStore