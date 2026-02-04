import { useMemo } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { format, subDays } from 'date-fns'
import useStore from '../../store/useStore'

export default function FeedChart({ days = 7 }) {
  const { feeds, activeBabyId } = useStore()
  
  const data = useMemo(() => {
    const babyFeeds = feeds.filter((f) => f.babyId === activeBabyId)
    
    // Group feeds by date
    const feedsByDate = {}
    babyFeeds.forEach((f) => {
      if (!feedsByDate[f.date]) {
        feedsByDate[f.date] = { total: 0, count: 0, byMouth: 0 }
      }
      feedsByDate[f.date].total += f.volumeMl || 0
      feedsByDate[f.date].byMouth += f.byMouthMl || 0
      feedsByDate[f.date].count++
    })
    
    // Build chart data
    const chartData = []
    const today = new Date()
    
    for (let i = days - 1; i >= 0; i--) {
      const date = subDays(today, i)
      const dateStr = format(date, 'yyyy-MM-dd')
      const dayData = feedsByDate[dateStr] || { total: 0, count: 0, byMouth: 0 }
      
      chartData.push({
        date: dateStr,
        label: format(date, 'EEE'),
        fullLabel: format(date, 'M/d'),
        total: dayData.total,
        byMouth: dayData.byMouth,
        count: dayData.count,
      })
    }
    
    return chartData
  }, [feeds, activeBabyId, days])
  
  const hasData = data.some((d) => d.total > 0)
  
  if (!hasData) {
    return (
      <div className="h-48 flex items-center justify-center text-gray-400">
        <p>No feed data yet</p>
      </div>
    )
  }
  
  const maxTotal = Math.max(...data.map((d) => d.total))
  
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      const d = payload[0].payload
      return (
        <div className="custom-tooltip">
          <p className="text-xs text-gray-500">{d.fullLabel}</p>
          <p className="font-display font-bold text-gray-800">
            {d.total} mL
          </p>
          <p className="text-xs text-gray-500">
            {d.count} feeds{d.byMouth > 0 && ` • ${d.byMouth} mL PO`}
          </p>
        </div>
      )
    }
    return null
  }
  
  return (
    <div className="h-48">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
          <XAxis 
            dataKey="label" 
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 10, fill: '#9CA3AF' }}
          />
          <YAxis 
            domain={[0, Math.ceil(maxTotal * 1.1)]}
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 10, fill: '#9CA3AF' }}
            tickFormatter={(v) => `${v}`}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(0,0,0,0.05)' }} />
          <Bar dataKey="total" radius={[6, 6, 0, 0]}>
            {data.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={entry.total > 0 ? '#96a67f' : '#E5E7EB'} 
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
