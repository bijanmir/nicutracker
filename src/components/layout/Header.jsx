import { Settings } from 'lucide-react'
import useStore from '../../store/useStore'
import BabySwitcher from './BabySwitcher'
import { formatDate, calculateDaysInNICU, getAgeDisplay } from '../../utils/helpers'

export default function Header() {
  const { setCurrentPage, getActiveBaby, babies } = useStore()
  const activeBaby = getActiveBaby()
  const ageDisplay = activeBaby ? getAgeDisplay(activeBaby.birthDate, activeBaby.gestationalAge) : null
  
  return (
    <header className="bg-white border-b border-gray-100 safe-top">
      <div className="px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div 
              className="w-10 h-10 rounded-2xl flex items-center justify-center text-white font-display font-bold text-lg"
              style={{ backgroundColor: activeBaby?.color || '#df6459' }}
            >
              {activeBaby?.name?.charAt(0) || 'N'}
            </div>
            <div>
              <h1 className="font-display font-bold text-lg text-gray-800">
                {activeBaby?.name || 'NICUTrack'}
              </h1>
              {activeBaby && ageDisplay && (
                <p className="text-xs text-gray-500">
                  Day {calculateDaysInNICU(activeBaby.birthDate)} • 
                  <span className={ageDisplay.isPreterm ? ' text-lavender-600 font-medium' : ''}>
                    {' '}{ageDisplay.primary}
                  </span>
                  <span className="text-gray-400"> {ageDisplay.secondary}</span>
                </p>
              )}
            </div>
          </div>
          
          <button 
            onClick={() => setCurrentPage('settings')}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all"
          >
            <Settings size={22} />
          </button>
        </div>
        
        {babies.length > 1 && (
          <div className="mt-3">
            <BabySwitcher />
          </div>
        )}
      </div>
    </header>
  )
}
