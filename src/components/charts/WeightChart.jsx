import { useMemo } from 'react'
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'
import { format, parseISO, subDays } from 'date-fns'
import useStore from '../../store/useStore'
import { formatWeightShort } from '../../utils/helpers'

export default function WeightChart({ days = 14 }) {
  const { weights, activeBabyId, getActiveBaby, weightUnit } = useStore()
  const baby = getActiveBaby()
  
  const data = useMemo(() => {
    const babyWeights = weights
      .filter((w) => w.babyId === activeBabyId)
      .sort((a, b) => {
        // Sort by date first, then by time
        const dateCompare = a.date.localeCompare(b.date)
        if (dateCompare !== 0) return dateCompare
        return (a.time || '').localeCompare(b.time || '')
      })
    
    // Get unique dates with the latest weight for each
    const weightsByDate = {}
    babyWeights.forEach((w) => {
      weightsByDate[w.date] = w.weight
    })
    
    // Fill in dates for the chart
    const chartData = []
    const today = new Date()
    
    for (let i = days - 1; i >= 0; i--) {
      const date = subDays(today, i)
      const dateStr = format(date, 'yyyy-MM-dd')
      chartData.push({
        date: dateStr,
        label: format(date, 'M/d'),
        weight: weightsByDate[dateStr] || null,
      })
    }
    
    return chartData
  }, [weights, activeBabyId, days])
  
  const hasData = data.some((d) => d.weight !== null)
  
  if (!hasData) {
    return (
      <div className="h-48 flex items-center justify-center text-gray-400">
        <p>No weight data yet</p>
      </div>
    )
  }
  
  // Calculate min/max for better Y axis
  const weightValues = data.filter((d) => d.weight).map((d) => d.weight)
  const minWeight = Math.min(...weightValues)
  const maxWeight = Math.max(...weightValues)
  const padding = Math.max((maxWeight - minWeight) * 0.1, 50)
  
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length && payload[0].value) {
      return (
        <div className="custom-tooltip">
          <p className="text-xs text-gray-500">{label}</p>
          <p className="font-display font-bold text-gray-800">
            {formatWeightShort(payload[0].value, weightUnit)}
          </p>
        </div>
      )
    }
    return null
  }
  
  return (
    <div className="h-48">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
          <XAxis 
            dataKey="label" 
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 10, fill: '#9CA3AF' }}
            interval="preserveStartEnd"
          />
          <YAxis 
            domain={[minWeight - padding, maxWeight + padding]}
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 10, fill: '#9CA3AF' }}
            tickFormatter={(v) => `${v}g`}
          />
          <Tooltip content={<CustomTooltip />} />
          {baby?.birthWeight && (
            <ReferenceLine 
              y={baby.birthWeight} 
              stroke="#d4bc98" 
              strokeDasharray="5 5"
              label={{ value: 'Birth', position: 'right', fontSize: 10, fill: '#9CA3AF' }}
            />
          )}
          <Line
            type="monotone"
            dataKey="weight"
            stroke="#a889c7"
            strokeWidth={3}
            dot={{ fill: '#a889c7', strokeWidth: 0, r: 4 }}
            activeDot={{ r: 6, fill: '#a889c7' }}
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
