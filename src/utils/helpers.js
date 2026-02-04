import { format, formatDistanceToNow, differenceInDays, parseISO, isToday, isYesterday } from 'date-fns'

// Date formatting
export const formatDate = (date) => {
  const d = typeof date === 'string' ? parseISO(date) : date
  if (isToday(d)) return 'Today'
  if (isYesterday(d)) return 'Yesterday'
  return format(d, 'MMM d, yyyy')
}

export const formatTime = (time) => {
  if (!time) return ''
  const [hours, minutes] = time.split(':')
  const h = parseInt(hours)
  const ampm = h >= 12 ? 'PM' : 'AM'
  const hour12 = h % 12 || 12
  return `${hour12}:${minutes} ${ampm}`
}

export const formatDateTime = (date, time) => {
  return `${formatDate(date)} at ${formatTime(time)}`
}

export const formatRelativeTime = (dateString) => {
  return formatDistanceToNow(parseISO(dateString), { addSuffix: true })
}

export const getCurrentDate = () => {
  return format(new Date(), 'yyyy-MM-dd')
}

export const getCurrentTime = () => {
  return format(new Date(), 'HH:mm')
}

// Weight conversion constants
const GRAMS_PER_LB = 453.592
const GRAMS_PER_KG = 1000
const LBS_PER_KG = 2.20462

// Convert grams to other units
export const gramsToLbs = (grams) => grams / GRAMS_PER_LB
export const gramsToKg = (grams) => grams / GRAMS_PER_KG
export const gramsToOz = (grams) => (grams / GRAMS_PER_LB) * 16

// Weight formatting with unit preference
export const formatWeight = (grams, unit = 'metric') => {
  if (!grams && grams !== 0) return '—'
  
  if (unit === 'imperial') {
    const lbs = gramsToLbs(grams)
    const wholeLbs = Math.floor(lbs)
    const oz = Math.round((lbs - wholeLbs) * 16)
    return `${wholeLbs} lb ${oz} oz`
  }
  
  if (unit === 'both') {
    const kg = gramsToKg(grams)
    const lbs = gramsToLbs(grams)
    return `${kg.toFixed(2)} kg (${lbs.toFixed(1)} lb)`
  }
  
  // Default: metric
  if (grams >= 1000) {
    return `${(grams / 1000).toFixed(2)} kg`
  }
  return `${grams} g`
}

// Short weight format for cards
export const formatWeightShort = (grams, unit = 'metric') => {
  if (!grams && grams !== 0) return '—'
  
  if (unit === 'imperial') {
    const lbs = gramsToLbs(grams)
    return `${lbs.toFixed(1)} lb`
  }
  
  // Metric
  if (grams >= 1000) {
    return `${(grams / 1000).toFixed(2)} kg`
  }
  return `${grams}g`
}

export const formatWeightChange = (current, previous, unit = 'metric') => {
  if (!current || !previous) return null
  const change = current - previous
  const sign = change >= 0 ? '+' : ''
  
  if (unit === 'imperial') {
    const changeOz = gramsToOz(Math.abs(change))
    if (changeOz < 16) {
      return `${sign}${(change >= 0 ? '' : '-')}${changeOz.toFixed(1)} oz`
    }
    const changeLbs = gramsToLbs(change)
    return `${sign}${changeLbs.toFixed(2)} lb`
  }
  
  return `${sign}${change}g`
}

// Gestational age calculation - improved
export const calculateGestationalAge = (birthDate, gestationalAgeAtBirth) => {
  if (!birthDate || !gestationalAgeAtBirth) return null
  
  const birth = parseISO(birthDate)
  const daysOld = differenceInDays(new Date(), birth)
  const totalDaysGestation = (gestationalAgeAtBirth * 7) + daysOld
  const weeks = Math.floor(totalDaysGestation / 7)
  const days = totalDaysGestation % 7
  
  return { weeks, days, totalDays: totalDaysGestation }
}

export const calculateCorrectedAge = (birthDate, gestationalAgeAtBirth) => {
  const ga = calculateGestationalAge(birthDate, gestationalAgeAtBirth)
  if (!ga) return null
  
  // Still preterm (< 40 weeks)
  if (ga.weeks < 40) {
    return `${ga.weeks}w ${ga.days}d GA`
  }
  
  // Term or beyond - show corrected age
  const correctedDays = ga.totalDays - (40 * 7)
  const correctedWeeks = Math.floor(correctedDays / 7)
  const correctedDaysRemainder = correctedDays % 7
  
  if (correctedWeeks < 12) {
    return `${correctedWeeks}w ${correctedDaysRemainder}d corrected`
  }
  
  const months = Math.floor(correctedWeeks / 4.33)
  return `${months}mo corrected`
}

// Get both GA and corrected age for display
export const getAgeDisplay = (birthDate, gestationalAgeAtBirth) => {
  const ga = calculateGestationalAge(birthDate, gestationalAgeAtBirth)
  if (!ga) return { primary: null, secondary: null }
  
  // Still preterm
  if (ga.weeks < 40) {
    const weeksToTerm = 40 - ga.weeks
    return {
      primary: `${ga.weeks}w ${ga.days}d`,
      secondary: `${weeksToTerm}w to term`,
      isPreterm: true
    }
  }
  
  // Term or beyond
  const correctedDays = ga.totalDays - (40 * 7)
  const correctedWeeks = Math.floor(correctedDays / 7)
  const correctedDaysRemainder = correctedDays % 7
  
  return {
    primary: correctedWeeks < 12 
      ? `${correctedWeeks}w ${correctedDaysRemainder}d` 
      : `${Math.floor(correctedWeeks / 4.33)}mo`,
    secondary: 'corrected age',
    isPreterm: false
  }
}

export const calculateDaysInNICU = (birthDate) => {
  if (!birthDate) return 0
  return differenceInDays(new Date(), parseISO(birthDate))
}

// Feed helpers
export const feedMethodLabels = {
  NG: 'NG Tube',
  OG: 'OG Tube',
  bottle: 'Bottle',
  breast: 'Breast',
}

export const toleranceLabels = {
  good: 'Good tolerance',
  'spit-up': 'Spit up',
  emesis: 'Emesis',
  residual: 'Residual',
}

// Event helpers
export const eventTypeLabels = {
  desat: 'Desaturation',
  brady: 'Bradycardia',
  apnea: 'Apnea',
}

export const eventTypeColors = {
  desat: 'text-sky-600 bg-sky-100',
  brady: 'text-primary-600 bg-primary-100',
  apnea: 'text-lavender-600 bg-lavender-100',
}

export const interventionLabels = {
  'self-resolved': 'Self-resolved',
  stimulation: 'Stimulation',
  'increased-o2': 'Increased O₂',
  bagging: 'Bagging',
}

// Diaper helpers
export const diaperTypeLabels = {
  wet: 'Wet',
  dirty: 'Dirty',
  both: 'Wet & Dirty',
  dry: 'Dry',
}

export const diaperTypeColors = {
  wet: 'text-sky-600 bg-sky-100',
  dirty: 'text-amber-600 bg-amber-100',
  both: 'text-sage-600 bg-sage-100',
  dry: 'text-gray-600 bg-gray-100',
}

// Respiratory support
export const respiratorySupportOptions = [
  'Room air',
  'Nasal cannula',
  'High flow',
  'CPAP',
  'BIPAP',
  'Ventilator',
]

// Color palette for multiple babies
export const babyColors = [
  { name: 'Coral', value: '#df6459', bg: 'bg-primary-500' },
  { name: 'Lavender', value: '#a889c7', bg: 'bg-lavender-500' },
  { name: 'Sage', value: '#788a61', bg: 'bg-sage-500' },
  { name: 'Sky', value: '#4c95b0', bg: 'bg-sky-500' },
  { name: 'Amber', value: '#d97706', bg: 'bg-amber-500' },
]

// Weight unit options
export const weightUnitOptions = [
  { value: 'metric', label: 'Metric (kg, g)' },
  { value: 'imperial', label: 'Imperial (lb, oz)' },
  { value: 'both', label: 'Both' },
]

// Validation
export const validateWeight = (weight) => {
  const w = parseInt(weight)
  return !isNaN(w) && w > 0 && w < 10000
}

export const validateVolume = (volume) => {
  const v = parseInt(volume)
  return !isNaN(v) && v >= 0 && v < 1000
}
