import { Scale, Utensils, Droplets, AlertTriangle, TrendingUp, TrendingDown, Minus } from 'lucide-react'
import useStore from '../../store/useStore'
import { formatWeight, formatWeightChange } from '../../utils/helpers'

export default function DailySummaryCard() {
  const { getTodayStats, getLatestWeight, getPreviousWeight, openModal, weightUnit } = useStore()
  const stats = getTodayStats()
  const latestWeight = getLatestWeight()
  const previousWeight = getPreviousWeight()
  
  const weightChange = latestWeight && previousWeight 
    ? latestWeight.weight - previousWeight.weight 
    : null
  
  const getTrendIcon = () => {
    if (!weightChange) return <Minus size={16} className="text-gray-400" />
    if (weightChange > 0) return <TrendingUp size={16} className="text-sage-500" />
    return <TrendingDown size={16} className="text-primary-500" />
  }
  
  const cards = [
    {
      id: 'weight',
      icon: Scale,
      label: 'Weight',
      value: latestWeight ? formatWeight(latestWeight.weight, weightUnit) : '—',
      subValue: weightChange ? formatWeightChange(latestWeight.weight, previousWeight.weight, weightUnit) : null,
      color: 'bg-lavender-100 text-lavender-600',
      trend: getTrendIcon(),
    },
    {
      id: 'feed',
      icon: Utensils,
      label: 'Feeds',
      value: stats.feedCount,
      subValue: `${stats.totalVolume} mL`,
      color: 'bg-sage-100 text-sage-600',
    },
    {
      id: 'diaper',
      icon: Droplets,
      label: 'Diapers',
      value: stats.wetDiapers + stats.dirtyDiapers,
      subValue: `${stats.wetDiapers}W / ${stats.dirtyDiapers}D`,
      color: 'bg-sky-100 text-sky-600',
    },
    {
      id: 'event',
      icon: AlertTriangle,
      label: 'Events',
      value: stats.eventCount,
      subValue: 'Today',
      color: stats.eventCount > 0 ? 'bg-primary-100 text-primary-600' : 'bg-gray-100 text-gray-500',
    },
  ]
  
  return (
    <div className="grid grid-cols-2 gap-3">
      {cards.map((card) => (
        <button
          key={card.id}
          onClick={() => openModal(card.id)}
          className="card-interactive text-left"
        >
          <div className="flex items-start justify-between mb-2">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${card.color}`}>
              <card.icon size={20} />
            </div>
            {card.trend}
          </div>
          <div className="stat-value">{card.value}</div>
          <div className="flex items-center gap-1 mt-1">
            <span className="stat-label">{card.label}</span>
            {card.subValue && (
              <span className="text-xs text-gray-400">• {card.subValue}</span>
            )}
          </div>
        </button>
      ))}
    </div>
  )
}
