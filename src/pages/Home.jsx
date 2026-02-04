import { format } from 'date-fns'
import { Heart, Plus } from 'lucide-react'
import useStore from '../store/useStore'
import DailySummaryCard from '../components/cards/DailySummaryCard'
import { RecentEntriesList } from '../components/cards/EntryCard'

export default function Home() {
  const { babies, openModal, getActiveBaby } = useStore()
  const baby = getActiveBaby()
  
  // Empty state - no babies added yet
  if (babies.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] px-6 text-center">
        <div className="w-20 h-20 bg-primary-100 rounded-3xl flex items-center justify-center mb-6">
          <Heart size={40} className="text-primary-500" />
        </div>
        <h2 className="font-display font-bold text-2xl text-gray-800 mb-2">
          Welcome to NICUTrack
        </h2>
        <p className="text-gray-500 mb-8 max-w-xs">
          Track your baby's daily progress with love. Add your baby to get started.
        </p>
        <button
          onClick={() => openModal('addBaby')}
          className="btn-primary flex items-center gap-2"
        >
          <Plus size={20} />
          Add Your Baby
        </button>
      </div>
    )
  }
  
  return (
    <div className="space-y-6 pb-4">
      {/* Date Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display font-bold text-xl text-gray-800">
            {format(new Date(), 'EEEE')}
          </h2>
          <p className="text-sm text-gray-500">
            {format(new Date(), 'MMMM d, yyyy')}
          </p>
        </div>
      </div>
      
      {/* Daily Summary Cards */}
      <DailySummaryCard />
      
      {/* Recent Entries */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display font-semibold text-gray-700">Recent</h3>
        </div>
        <div className="card">
          <RecentEntriesList />
        </div>
      </div>
    </div>
  )
}
