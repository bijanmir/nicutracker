import { Home, Calendar, TrendingUp, Plus, Settings, Heart, Baby } from 'lucide-react'
import useStore from '../../store/useStore'
import { calculateDaysInNICU, getAgeDisplay } from '../../utils/helpers'

export default function DesktopSidebar() {
  const { currentPage, setCurrentPage, openModal, babies, activeBabyId, setActiveBaby, getActiveBaby } = useStore()
  const activeBaby = getActiveBaby()
  const ageDisplay = activeBaby ? getAgeDisplay(activeBaby.birthDate, activeBaby.gestationalAge) : null
  
  const navItems = [
    { id: 'home', icon: Home, label: 'Dashboard' },
    { id: 'history', icon: Calendar, label: 'History' },
    { id: 'trends', icon: TrendingUp, label: 'Trends' },
    { id: 'settings', icon: Settings, label: 'Settings' },
  ]
  
  return (
    <aside className="hidden lg:flex flex-col w-72 bg-white border-r border-gray-100 h-screen fixed left-0 top-0">
      {/* Logo & Brand */}
      <div className="p-6 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 bg-gradient-to-br from-primary-400 to-primary-600 rounded-2xl flex items-center justify-center shadow-lg shadow-primary-500/20">
            <Heart size={22} className="text-white" fill="white" />
          </div>
          <div>
            <h1 className="font-display font-bold text-xl text-gray-800">NICUTrack</h1>
            <p className="text-xs text-gray-400">Track with love</p>
          </div>
        </div>
      </div>
      
      {/* Baby Selector */}
      {babies.length > 0 && (
        <div className="p-4 border-b border-gray-100">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-2">
            Your Babies
          </p>
          <div className="space-y-2">
            {babies.map((baby) => {
              const isActive = baby.id === activeBabyId
              const babyAge = getAgeDisplay(baby.birthDate, baby.gestationalAge)
              return (
                <button
                  key={baby.id}
                  onClick={() => setActiveBaby(baby.id)}
                  className={`w-full flex items-center gap-3 p-3 rounded-2xl transition-all duration-200 ${
                    isActive 
                      ? 'bg-gradient-to-r from-primary-50 to-primary-100/50 shadow-sm' 
                      : 'hover:bg-gray-50'
                  }`}
                >
                  <div 
                    className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-display font-bold transition-all ${
                      isActive ? 'shadow-md' : ''
                    }`}
                    style={{ backgroundColor: baby.color }}
                  >
                    {baby.name.charAt(0)}
                  </div>
                  <div className="flex-1 text-left">
                    <p className={`font-semibold text-sm ${isActive ? 'text-gray-800' : 'text-gray-600'}`}>
                      {baby.name}
                    </p>
                    <p className="text-xs text-gray-400">
                      Day {calculateDaysInNICU(baby.birthDate)}
                      {babyAge && ` • ${babyAge.primary}`}
                    </p>
                  </div>
                  {isActive && (
                    <div className="w-2 h-2 rounded-full bg-primary-500" />
                  )}
                </button>
              )
            })}
          </div>
        </div>
      )}
      
      {/* Navigation */}
      <nav className="flex-1 p-4">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3 px-2">
          Menu
        </p>
        <div className="space-y-1">
          {navItems.map((item) => {
            const isActive = currentPage === item.id
            return (
              <button
                key={item.id}
                onClick={() => setCurrentPage(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-200 group ${
                  isActive 
                    ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-lg shadow-primary-500/25' 
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800'
                }`}
              >
                <item.icon 
                  size={20} 
                  strokeWidth={isActive ? 2.25 : 1.75}
                  className={`transition-transform group-hover:scale-110 ${isActive ? '' : 'text-gray-400 group-hover:text-gray-600'}`}
                />
                <span className="font-medium text-[15px]">{item.label}</span>
                
                {/* Active indicator line */}
                {isActive && (
                  <div className="ml-auto w-1.5 h-1.5 rounded-full bg-white/80" />
                )}
              </button>
            )
          })}
        </div>
        
        {/* Quick Add Button */}
        <div className="mt-6 px-2">
          <button
            onClick={() => babies.length > 0 ? openModal('quickAdd') : openModal('addBaby')}
            className="w-full flex items-center justify-center gap-2 px-4 py-4 bg-gradient-to-r from-sage-500 to-sage-600 text-white rounded-2xl shadow-lg shadow-sage-500/25 hover:shadow-xl hover:shadow-sage-500/30 transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0"
          >
            <Plus size={20} strokeWidth={2.5} />
            <span className="font-semibold">Quick Add</span>
          </button>
        </div>
      </nav>
      
      {/* Active Baby Info Footer */}
      {activeBaby && ageDisplay && (
        <div className="p-4 border-t border-gray-100 bg-gradient-to-r from-cream-50 to-cream-100/50">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white shadow-sm flex items-center justify-center">
              <Baby size={24} className="text-primary-400" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-800 truncate">{activeBaby.name}</p>
              <p className="text-xs text-gray-500">
                <span className={ageDisplay.isPreterm ? 'text-lavender-600 font-medium' : ''}>
                  {ageDisplay.primary}
                </span>
                {' '}{ageDisplay.secondary}
              </p>
            </div>
          </div>
        </div>
      )}
    </aside>
  )
}
