import { Scale, Utensils, Baby, AlertTriangle, ChevronRight } from 'lucide-react'
import useStore from '../../store/useStore'
import { 
  formatTime, 
  formatWeight, 
  formatRelativeTime,
  feedMethodLabels,
  diaperTypeLabels,
  diaperTypeColors,
  eventTypeLabels,
  eventTypeColors,
} from '../../utils/helpers'

const getEntryConfig = (weightUnit) => ({
  weight: {
    icon: Scale,
    color: 'bg-lavender-100 text-lavender-600',
    getTitle: (entry) => formatWeight(entry.weight, weightUnit),
    getSubtitle: (entry) => entry.notes || 'Weight recorded',
  },
  feed: {
    icon: Utensils,
    color: 'bg-sage-100 text-sage-600',
    getTitle: (entry) => `${entry.volumeMl} mL`,
    getSubtitle: (entry) => {
      const parts = [feedMethodLabels[entry.method] || entry.method]
      if (entry.byMouthMl) parts.push(`${entry.byMouthMl} mL PO`)
      return parts.join(' • ')
    },
  },
  diaper: {
    icon: Baby,
    color: 'bg-sky-100 text-sky-600',
    getTitle: (entry) => diaperTypeLabels[entry.type] || entry.type,
    getSubtitle: (entry) => {
      if (entry.stoolAmount) return `${entry.stoolAmount} stool`
      return entry.notes || 'Diaper changed'
    },
    getBadge: (entry) => ({
      text: diaperTypeLabels[entry.type],
      color: diaperTypeColors[entry.type],
    }),
  },
  event: {
    icon: AlertTriangle,
    color: 'bg-primary-100 text-primary-600',
    getTitle: (entry) => eventTypeLabels[entry.type] || entry.type,
    getSubtitle: (entry) => {
      const parts = []
      if (entry.lowestValue) {
        if (entry.type === 'desat') parts.push(`${entry.lowestValue}%`)
        else if (entry.type === 'brady') parts.push(`${entry.lowestValue} bpm`)
      }
      if (entry.duration) parts.push(`${entry.duration}s`)
      if (entry.intervention && entry.intervention !== 'self-resolved') {
        parts.push(entry.intervention)
      }
      return parts.join(' • ') || 'Event recorded'
    },
    getBadge: (entry) => ({
      text: eventTypeLabels[entry.type],
      color: eventTypeColors[entry.type],
    }),
  },
})

export default function EntryCard({ entry }) {
  const { openModal, weightUnit } = useStore()
  const entryConfig = getEntryConfig(weightUnit)
  const config = entryConfig[entry.entryType]
  
  if (!config) return null
  
  const Icon = config.icon
  const badge = config.getBadge?.(entry)
  
  const handleClick = () => {
    openModal(entry.entryType, entry)
  }
  
  return (
    <button
      onClick={handleClick}
      className="w-full flex items-center gap-3 p-3 rounded-2xl bg-white hover:bg-gray-50 active:bg-gray-100 transition-all text-left"
    >
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${config.color}`}>
        <Icon size={20} />
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-gray-800 truncate">
            {config.getTitle(entry)}
          </span>
          {badge && (
            <span className={`badge ${badge.color}`}>
              {badge.text}
            </span>
          )}
        </div>
        <p className="text-sm text-gray-500 truncate">
          {config.getSubtitle(entry)}
        </p>
      </div>
      
      <div className="flex items-center gap-1 flex-shrink-0">
        <span className="text-xs text-gray-400">
          {formatTime(entry.time)}
        </span>
        <ChevronRight size={16} className="text-gray-300" />
      </div>
    </button>
  )
}

export function RecentEntriesList() {
  const { getRecentEntries } = useStore()
  const entries = getRecentEntries(10)
  
  if (entries.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">No entries yet today</p>
        <p className="text-sm text-gray-400 mt-1">Tap + to add your first entry</p>
      </div>
    )
  }
  
  return (
    <div className="space-y-1">
      {entries.map((entry) => (
        <EntryCard key={entry.id} entry={entry} />
      ))}
    </div>
  )
}
