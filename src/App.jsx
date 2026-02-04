import { useEffect, useState } from 'react'
import useStore from './store/useStore'
import useAuthStore from './store/useAuthStore'
import { loadAllData } from './lib/supabaseData'
import Header from './components/layout/Header'
import BottomNav from './components/layout/BottomNav'
import DesktopSidebar from './components/layout/DesktopSidebar'
import Toast from './components/layout/Toast'
import QuickAddModal from './components/forms/QuickAddModal'
import Auth from './pages/Auth'
import Home from './pages/Home'
import History from './pages/History'
import Trends from './pages/Trends'
import Settings from './pages/Settings'
import { Heart, Loader2 } from 'lucide-react'

function App() {
  const { currentPage, setDataFromSupabase, setWeightUnit } = useStore()
  const { user, loading: authLoading, initialize } = useAuthStore()
  const [dataLoading, setDataLoading] = useState(false)
  const [dataLoaded, setDataLoaded] = useState(false)
  
  // Initialize auth on mount
  useEffect(() => {
    initialize()
  }, [initialize])
  
  // Load data when user logs in
  useEffect(() => {
    const loadData = async () => {
      if (user && !dataLoaded) {
        setDataLoading(true)
        try {
          const data = await loadAllData(user.id)
          setDataFromSupabase(data)
          if (data.profile?.weightUnit) {
            setWeightUnit(data.profile.weightUnit)
          }
          setDataLoaded(true)
        } catch (error) {
          console.error('Error loading data:', error)
        } finally {
          setDataLoading(false)
        }
      }
    }
    
    loadData()
  }, [user, dataLoaded, setDataFromSupabase, setWeightUnit])
  
  // Reset data loaded flag when user logs out
  useEffect(() => {
    if (!user) {
      setDataLoaded(false)
    }
  }, [user])
  
  // Show loading spinner during auth check
  if (authLoading) {
    return (
      <div className="min-h-screen bg-cream-50 flex flex-col items-center justify-center">
        <div className="w-16 h-16 bg-gradient-to-br from-primary-400 to-primary-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg">
          <Heart size={32} className="text-white" fill="white" />
        </div>
        <Loader2 size={24} className="text-primary-500 animate-spin" />
      </div>
    )
  }
  
  // Show auth page if not logged in
  if (!user) {
    return <Auth />
  }
  
  // Show loading while fetching data
  if (dataLoading) {
    return (
      <div className="min-h-screen bg-cream-50 flex flex-col items-center justify-center">
        <div className="w-16 h-16 bg-gradient-to-br from-primary-400 to-primary-600 rounded-2xl flex items-center justify-center mb-4 shadow-lg">
          <Heart size={32} className="text-white" fill="white" />
        </div>
        <p className="text-gray-600 mb-2">Loading your data...</p>
        <Loader2 size={24} className="text-primary-500 animate-spin" />
      </div>
    )
  }
  
  const pages = {
    home: Home,
    history: History,
    trends: Trends,
    settings: Settings,
  }
  
  const PageComponent = pages[currentPage] || Home
  
  return (
    <div className="min-h-screen bg-cream-50">
      {/* Desktop Sidebar - hidden on mobile */}
      <DesktopSidebar />
      
      {/* Mobile Header - hidden on desktop */}
      <div className="lg:hidden">
        <Header />
      </div>
      
      {/* Main Content Area */}
      <main className="px-4 pt-4 pb-24 lg:pb-8 lg:pl-80 lg:pr-8 lg:pt-8">
        {/* Desktop Header */}
        <div className="hidden lg:block mb-8">
          <div className="max-w-4xl">
            <h1 className="font-display font-bold text-3xl text-gray-800 mb-1">
              {currentPage === 'home' && 'Dashboard'}
              {currentPage === 'history' && 'History'}
              {currentPage === 'trends' && 'Trends & Progress'}
              {currentPage === 'settings' && 'Settings'}
            </h1>
            <p className="text-gray-500">
              {currentPage === 'home' && "Track today's progress"}
              {currentPage === 'history' && 'View past entries'}
              {currentPage === 'trends' && 'See how far you\'ve come'}
              {currentPage === 'settings' && 'Manage your preferences'}
            </p>
          </div>
        </div>
        
        <div className="max-w-4xl lg:mx-0">
          <PageComponent />
        </div>
      </main>
      
      {/* Mobile Bottom Nav - hidden on desktop */}
      <BottomNav />
      
      <QuickAddModal />
      <Toast />
    </div>
  )
}

export default App
