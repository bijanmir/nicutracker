import { Home, Calendar, TrendingUp, Plus, Settings } from 'lucide-react'
import useStore from '../../store/useStore'

export default function BottomNav() {
  const { currentPage, setCurrentPage, openModal, babies } = useStore()
  
  const navItems = [
    { id: 'home', icon: Home, label: 'Home' },
    { id: 'history', icon: Calendar, label: 'History' },
    { id: 'add', icon: Plus, label: 'Add', isAction: true },
    { id: 'trends', icon: TrendingUp, label: 'Trends' },
    { id: 'settings', icon: Settings, label: 'Settings' },
  ]
  
  const handleNavClick = (item) => {
    if (item.isAction) {
      babies.length > 0 ? openModal('quickAdd') : openModal('addBaby')
    } else {
      setCurrentPage(item.id)
    }
  }
  
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 lg:hidden">
      {/* Glassmorphism background */}
      <div className="absolute inset-0 bg-white/80 backdrop-blur-xl border-t border-white/50 shadow-[0_-4px_30px_rgba(0,0,0,0.05)]" />
      
      <div className="relative safe-bottom">
        <div className="flex items-center justify-around px-2 py-2">
          {navItems.map((item) => {
            const isActive = !item.isAction && currentPage === item.id
            const isAddButton = item.isAction
            
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item)}
                className={`relative flex flex-col items-center justify-center min-w-[64px] py-2 px-3 rounded-2xl transition-all duration-300 ${
                  isAddButton 
                    ? 'text-white' 
                    : isActive 
                      ? 'text-primary-600' 
                      : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                {/* Active background pill */}
                {isActive && (
                  <div className="absolute inset-1 bg-primary-50 rounded-2xl animate-scale-in" />
                )}
                
                {/* Add button special styling */}
                {isAddButton ? (
                  <div className="relative w-12 h-12 -mt-5 bg-gradient-to-br from-primary-400 to-primary-600 rounded-2xl shadow-lg shadow-primary-500/30 flex items-center justify-center transform hover:scale-105 active:scale-95 transition-transform">
                    <item.icon size={26} strokeWidth={2.5} />
                    {/* Subtle glow */}
                    <div className="absolute inset-0 rounded-2xl bg-primary-400/20 blur-md -z-10" />
                  </div>
                ) : (
                  <>
                    <div className="relative z-10">
                      <item.icon 
                        size={22} 
                        strokeWidth={isActive ? 2.5 : 1.75}
                        className="transition-all duration-200"
                      />
                    </div>
                    <span className={`relative z-10 text-[11px] mt-1 font-semibold tracking-wide transition-all duration-200 ${
                      isActive ? 'text-primary-600' : ''
                    }`}>
                      {item.label}
                    </span>
                  </>
                )}
                
                {/* Active dot indicator */}
                {isActive && (
                  <div className="absolute -bottom-0.5 w-1 h-1 rounded-full bg-primary-500" />
                )}
              </button>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
