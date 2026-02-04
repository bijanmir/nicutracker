import { useState, useMemo } from 'react'
import { format, subDays, addDays, isToday, parseISO } from 'date-fns'
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react'
import useStore from '../store/useStore'
import EntryCard from '../components/cards/EntryCard'

export default function History() {
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [filter, setFilter] = useState('all')
  const { weights, feeds, diapers, events, activeBabyId } = useStore()
  
  const dateStr = format(selectedDate, 'yyyy-MM-dd')
  
  const entries = useMemo(() => {
    const allEntries = []
    
    if (filter === 'all' || filter === 'weight') {
      allEntries.push(
        ...weights
          .filter((w) => w.babyId === activeBabyId && w.date === dateStr)
          .map((w) => ({ ...w, entryType: 'weight' }))
      )
    }
    
    if (filter === 'all' || filter === 'feed') {
      allEntries.push(
        ...feeds
          .filter((f) => f.babyId === activeBabyId && f.date === dateStr)
          .map((f) => ({ ...f, entryType: 'feed' }))
      )
    }
    
    if (filter === 'all' || filter === 'diaper') {
      allEntries.push(
        ...diapers
          .filter((d) => d.babyId === activeBabyId && d.date === dateStr)
          .map((d) => ({ ...d, entryType: 'diaper' }))
      )
    }
    
    if (filter === 'all' || filter === 'event') {
      allEntries.push(
        ...events
          .filter((e) => e.babyId === activeBabyId && e.date === dateStr)
          .map((e) => ({ ...e, entryType: 'event' }))
      )
    }
    
    return allEntries.sort((a, b) => {
      const timeA = a.time || '00:00'
      const timeB = b.time || '00:00'
      return timeB.localeCompare(timeA)
    })
  }, [weights, feeds, diapers, events, activeBabyId, dateStr, filter])
  
  const filters = [
    { id: 'all', label: 'All' },
    { id: 'weight', label: 'Weight' },
    { id: 'feed', label: 'Feeds' },
    { id: 'diaper', label: 'Diapers' },
    { id: 'event', label: 'Events' },
  ]
  
  const goToPrevDay = () => setSelectedDate(subDays(selectedDate, 1))
  const goToNextDay = () => setSelectedDate(addDays(selectedDate, 1))
  const goToToday = () => setSelectedDate(new Date())
  
  return (
    <div className="space-y-4 pb-4">
      {/* Date Navigation */}
      <div className="card">
        <div className="flex items-center justify-between">
          <button
            onClick={goToPrevDay}
            className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-gray-100 transition-all"
          >
            <ChevronLeft size={24} className="text-gray-600" />
          </button>
          
          <div className="text-center">
            <button 
              onClick={goToToday}
              className="flex items-center gap-2 hover:bg-gray-100 px-3 py-1 rounded-lg transition-all"
            >
              <Calendar size={16} className="text-gray-400" />
              <span className="font-display font-bold text-lg">
                {isToday(selectedDate) ? 'Today' : format(selectedDate, 'MMM d')}
              </span>
            </button>
            <p className="text-xs text-gray-500">
              {format(selectedDate, 'EEEE, MMMM d, yyyy')}
            </p>
          </div>
          
          <button
            onClick={goToNextDay}
            disabled={isToday(selectedDate)}
            className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
              isToday(selectedDate) 
                ? 'text-gray-300 cursor-not-allowed' 
                : 'hover:bg-gray-100 text-gray-600'
            }`}
          >
            <ChevronRight size={24} />
          </button>
        </div>
      </div>
      
      {/* Filters */}
      <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
        {filters.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
              filter === f.id
                ? 'bg-primary-500 text-white'
                : 'bg-white text-gray-600 hover:bg-gray-100'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>
      
      {/* Entries List */}
      <div className="card">
        {entries.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-500">No entries for this day</p>
            <p className="text-sm text-gray-400 mt-1">
              {filter !== 'all' && 'Try selecting "All" to see all entries'}
            </p>
          </div>
        ) : (
          <div className="space-y-1">
            {entries.map((entry) => (
              <EntryCard key={entry.id} entry={entry} />
            ))}
          </div>
        )}
      </div>
      
      {/* Summary for the day */}
      {entries.length > 0 && (
        <div className="bg-cream-100 rounded-2xl p-4">
          <h4 className="text-sm font-medium text-gray-600 mb-2">Day Summary</h4>
          <div className="grid grid-cols-4 gap-4 text-center">
            <div>
              <div className="font-display font-bold text-lg text-lavender-600">
                {entries.filter((e) => e.entryType === 'weight').length}
              </div>
              <div className="text-xs text-gray-500">Weights</div>
            </div>
            <div>
              <div className="font-display font-bold text-lg text-sage-600">
                {entries.filter((e) => e.entryType === 'feed').length}
              </div>
              <div className="text-xs text-gray-500">Feeds</div>
            </div>
            <div>
              <div className="font-display font-bold text-lg text-sky-600">
                {entries.filter((e) => e.entryType === 'diaper').length}
              </div>
              <div className="text-xs text-gray-500">Diapers</div>
            </div>
            <div>
              <div className="font-display font-bold text-lg text-primary-600">
                {entries.filter((e) => e.entryType === 'event').length}
              </div>
              <div className="text-xs text-gray-500">Events</div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
