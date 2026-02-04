import { useState, useMemo } from 'react'
import { format, subDays, differenceInDays, parseISO } from 'date-fns'
import { TrendingUp, TrendingDown, Minus, Scale, Utensils, AlertTriangle } from 'lucide-react'
import useStore from '../store/useStore'
import WeightChart from '../components/charts/WeightChart'
import FeedChart from '../components/charts/FeedChart'
import { formatWeight, formatWeightChange } from '../utils/helpers'

export default function Trends() {
  const [range, setRange] = useState(14)
  const { weights, feeds, events, activeBabyId, getActiveBaby, weightUnit } = useStore()
  const baby = getActiveBaby()
  
  const ranges = [
    { value: 7, label: '7 days' },
    { value: 14, label: '14 days' },
    { value: 30, label: '30 days' },
    { value: 0, label: 'All' },
  ]
  
  const stats = useMemo(() => {
    const babyWeights = weights
      .filter((w) => w.babyId === activeBabyId)
      .sort((a, b) => new Date(a.date) - new Date(b.date))
    
    const babyFeeds = feeds.filter((f) => f.babyId === activeBabyId)
    const babyEvents = events.filter((e) => e.babyId === activeBabyId)
    
    // Filter by range if not "all"
    const cutoffDate = range > 0 ? subDays(new Date(), range) : null
    const filteredWeights = cutoffDate 
      ? babyWeights.filter((w) => new Date(w.date) >= cutoffDate)
      : babyWeights
    const filteredFeeds = cutoffDate
      ? babyFeeds.filter((f) => new Date(f.date) >= cutoffDate)
      : babyFeeds
    const filteredEvents = cutoffDate
      ? babyEvents.filter((e) => new Date(e.date) >= cutoffDate)
      : babyEvents
    
    // Weight stats
    const latestWeight = babyWeights[babyWeights.length - 1]
    const earliestInRange = filteredWeights[0]
    const weightGain = latestWeight && earliestInRange 
      ? latestWeight.weight - earliestInRange.weight 
      : null
    
    const daysBetween = latestWeight && earliestInRange
      ? differenceInDays(new Date(latestWeight.date), new Date(earliestInRange.date))
      : null
    const avgDailyGain = weightGain && daysBetween > 0 
      ? Math.round(weightGain / daysBetween) 
      : null
    
    // Feed stats
    const feedsByDate = {}
    filteredFeeds.forEach((f) => {
      if (!feedsByDate[f.date]) feedsByDate[f.date] = 0
      feedsByDate[f.date] += f.volumeMl || 0
    })
    const feedDays = Object.keys(feedsByDate).length
    const totalFeedVolume = Object.values(feedsByDate).reduce((a, b) => a + b, 0)
    const avgDailyVolume = feedDays > 0 ? Math.round(totalFeedVolume / feedDays) : 0
    
    // Event stats
    const eventsByDate = {}
    filteredEvents.forEach((e) => {
      if (!eventsByDate[e.date]) eventsByDate[e.date] = 0
      eventsByDate[e.date]++
    })
    const eventDays = Object.keys(eventsByDate).length
    const totalEvents = filteredEvents.length
    const avgEventsPerDay = eventDays > 0 ? (totalEvents / eventDays).toFixed(1) : 0
    
    // Event breakdown
    const desats = filteredEvents.filter((e) => e.type === 'desat').length
    const bradys = filteredEvents.filter((e) => e.type === 'brady').length
    const apneas = filteredEvents.filter((e) => e.type === 'apnea').length
    
    return {
      latestWeight: latestWeight?.weight,
      weightGain,
      avgDailyGain,
      birthWeight: baby?.birthWeight,
      weightSinceBirth: latestWeight && baby?.birthWeight 
        ? latestWeight.weight - baby.birthWeight 
        : null,
      avgDailyVolume,
      totalFeeds: filteredFeeds.length,
      totalEvents,
      avgEventsPerDay,
      desats,
      bradys,
      apneas,
    }
  }, [weights, feeds, events, activeBabyId, range, baby])
  
  const getTrendIcon = (value) => {
    if (!value) return <Minus size={16} className="text-gray-400" />
    if (value > 0) return <TrendingUp size={16} className="text-sage-500" />
    return <TrendingDown size={16} className="text-primary-500" />
  }
  
  if (!baby) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <p className="text-gray-500">Add a baby to see trends</p>
      </div>
    )
  }
  
  return (
    <div className="space-y-4 pb-4">
      {/* Range Selector */}
      <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
        {ranges.map((r) => (
          <button
            key={r.value}
            onClick={() => setRange(r.value)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
              range === r.value
                ? 'bg-primary-500 text-white'
                : 'bg-white text-gray-600 hover:bg-gray-100'
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>
      
      {/* Weight Section */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-lavender-100 flex items-center justify-center">
            <Scale size={18} className="text-lavender-600" />
          </div>
          <h3 className="font-display font-semibold text-gray-800">Weight Progress</h3>
        </div>
        
        <WeightChart days={range || 90} />
        
        <div className="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-gray-100">
          <div className="text-center">
            <div className="flex items-center justify-center gap-1">
              <span className="font-display font-bold text-lg text-gray-800">
                {stats.latestWeight ? formatWeight(stats.latestWeight, weightUnit) : '—'}
              </span>
            </div>
            <div className="text-xs text-gray-500">Current</div>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-1">
              {getTrendIcon(stats.weightGain)}
              <span className="font-display font-bold text-lg text-gray-800">
                {stats.weightGain ? formatWeightChange(stats.latestWeight, stats.latestWeight - stats.weightGain, weightUnit) : '—'}
              </span>
            </div>
            <div className="text-xs text-gray-500">Period Gain</div>
          </div>
          <div className="text-center">
            <div className="font-display font-bold text-lg text-gray-800">
              {stats.avgDailyGain ? `${stats.avgDailyGain}g/day` : '—'}
            </div>
            <div className="text-xs text-gray-500">Avg/Day</div>
          </div>
        </div>
        
        {stats.weightSinceBirth && (
          <div className="mt-3 bg-lavender-50 rounded-xl p-3 text-center">
            <span className="text-sm text-lavender-700">
              <span className="font-semibold">{formatWeightChange(stats.latestWeight, stats.birthWeight, weightUnit)}</span> since birth ({formatWeight(stats.birthWeight, weightUnit)})
            </span>
          </div>
        )}
      </div>
      
      {/* Feeds Section */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-sage-100 flex items-center justify-center">
            <Utensils size={18} className="text-sage-600" />
          </div>
          <h3 className="font-display font-semibold text-gray-800">Feed Volume</h3>
        </div>
        
        <FeedChart days={range || 30} />
        
        <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-gray-100">
          <div className="text-center">
            <div className="font-display font-bold text-lg text-gray-800">
              {stats.avgDailyVolume} mL
            </div>
            <div className="text-xs text-gray-500">Avg Daily Volume</div>
          </div>
          <div className="text-center">
            <div className="font-display font-bold text-lg text-gray-800">
              {stats.totalFeeds}
            </div>
            <div className="text-xs text-gray-500">Total Feeds</div>
          </div>
        </div>
      </div>
      
      {/* Events Section */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-lg bg-primary-100 flex items-center justify-center">
            <AlertTriangle size={18} className="text-primary-600" />
          </div>
          <h3 className="font-display font-semibold text-gray-800">Events Summary</h3>
        </div>
        
        <div className="grid grid-cols-4 gap-2">
          <div className="bg-cream-100 rounded-xl p-3 text-center">
            <div className="font-display font-bold text-xl text-gray-800">
              {stats.totalEvents}
            </div>
            <div className="text-xs text-gray-500">Total</div>
          </div>
          <div className="bg-sky-50 rounded-xl p-3 text-center">
            <div className="font-display font-bold text-xl text-sky-600">
              {stats.desats}
            </div>
            <div className="text-xs text-gray-500">Desats</div>
          </div>
          <div className="bg-primary-50 rounded-xl p-3 text-center">
            <div className="font-display font-bold text-xl text-primary-600">
              {stats.bradys}
            </div>
            <div className="text-xs text-gray-500">Bradys</div>
          </div>
          <div className="bg-lavender-50 rounded-xl p-3 text-center">
            <div className="font-display font-bold text-xl text-lavender-600">
              {stats.apneas}
            </div>
            <div className="text-xs text-gray-500">Apneas</div>
          </div>
        </div>
        
        <div className="mt-3 text-center">
          <span className="text-sm text-gray-500">
            Average <span className="font-semibold text-gray-700">{stats.avgEventsPerDay}</span> events per day
          </span>
        </div>
      </div>
    </div>
  )
}
