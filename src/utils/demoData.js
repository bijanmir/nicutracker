import { v4 as uuidv4 } from 'uuid'
import { format, subDays, addHours } from 'date-fns'

// Realistic NICU weight gain: 15-30g per day after initial loss
const generateWeights = (babyId, birthDate, birthWeight, daysOfData) => {
  const weights = []
  let currentWeight = birthWeight
  
  // Initial weight loss (first 3-5 days, lose up to 10%)
  const lossPhase = Math.min(4, daysOfData)
  const dailyLoss = (birthWeight * 0.08) / lossPhase
  
  for (let day = 0; day < daysOfData; day++) {
    const date = format(subDays(new Date(), daysOfData - 1 - day), 'yyyy-MM-dd')
    
    if (day < lossPhase) {
      // Weight loss phase
      currentWeight -= dailyLoss + (Math.random() * 10 - 5)
    } else {
      // Weight gain phase: 15-30g per day
      currentWeight += 15 + Math.random() * 15
    }
    
    // Add some daily variation
    const variation = Math.random() * 10 - 5
    const weight = Math.round(Math.max(currentWeight + variation, birthWeight * 0.9))
    
    weights.push({
      id: uuidv4(),
      babyId,
      date,
      time: '08:00',
      weight,
      notes: day === 0 ? 'Birth weight' : '',
      createdAt: new Date(date + 'T08:00:00').toISOString(),
    })
  }
  
  return weights
}

// Generate feeds: starts small, increases over time
const generateFeeds = (babyId, daysOfData, gestationalAge) => {
  const feeds = []
  const feedsPerDay = 8 // Every 3 hours
  
  // Starting volume depends on gestational age and day of life
  // Micro preemies start at 1-2ml, increase slowly
  const startingVolume = gestationalAge < 28 ? 2 : gestationalAge < 32 ? 5 : 10
  
  for (let day = 0; day < daysOfData; day++) {
    const date = format(subDays(new Date(), daysOfData - 1 - day), 'yyyy-MM-dd')
    
    // Volume increases over time
    const dayVolume = Math.min(startingVolume + (day * 3), 60) // Cap at 60ml
    
    for (let feed = 0; feed < feedsPerDay; feed++) {
      const hour = feed * 3 // 0, 3, 6, 9, 12, 15, 18, 21
      const time = `${hour.toString().padStart(2, '0')}:00`
      
      // Vary volume slightly
      const volume = Math.round(dayVolume + (Math.random() * 4 - 2))
      
      // Method progression: mostly NG early, more PO later
      const poChance = Math.min(0.1 + (day * 0.03), 0.5)
      const method = Math.random() < poChance ? 'bottle' : 'NG'
      const byMouthMl = method === 'bottle' ? volume : 
        (Math.random() < 0.3 ? Math.round(volume * Math.random() * 0.5) : 0)
      
      // Tolerance - mostly good, occasional issues
      const tolerances = ['good', 'good', 'good', 'good', 'spit-up', 'residual']
      const tolerance = tolerances[Math.floor(Math.random() * tolerances.length)]
      
      feeds.push({
        id: uuidv4(),
        babyId,
        date,
        time,
        volumeMl: volume,
        method,
        byMouthMl,
        tolerance,
        durationMin: method === 'bottle' ? 15 + Math.floor(Math.random() * 20) : null,
        notes: '',
        createdAt: new Date(date + 'T' + time + ':00').toISOString(),
      })
    }
  }
  
  return feeds
}

// Generate diapers: 6-8 per day
const generateDiapers = (babyId, daysOfData) => {
  const diapers = []
  
  for (let day = 0; day < daysOfData; day++) {
    const date = format(subDays(new Date(), daysOfData - 1 - day), 'yyyy-MM-dd')
    const diapersToday = 6 + Math.floor(Math.random() * 3) // 6-8 per day
    
    for (let d = 0; d < diapersToday; d++) {
      const hour = Math.floor((24 / diapersToday) * d) + Math.floor(Math.random() * 2)
      const time = `${hour.toString().padStart(2, '0')}:${Math.floor(Math.random() * 60).toString().padStart(2, '0')}`
      
      const types = ['wet', 'wet', 'wet', 'dirty', 'both']
      const type = types[Math.floor(Math.random() * types.length)]
      
      const stoolAmounts = ['small', 'moderate', 'large']
      const stoolAmount = (type === 'dirty' || type === 'both') 
        ? stoolAmounts[Math.floor(Math.random() * stoolAmounts.length)]
        : null
      
      diapers.push({
        id: uuidv4(),
        babyId,
        date,
        time,
        type,
        stoolAmount,
        notes: '',
        createdAt: new Date(date + 'T' + time + ':00').toISOString(),
      })
    }
  }
  
  return diapers
}

// Generate events (desats, bradys, apneas) - decrease over time
const generateEvents = (babyId, daysOfData, gestationalAge) => {
  const events = []
  
  // More events for younger gestational age
  const baseEventsPerDay = gestationalAge < 28 ? 8 : gestationalAge < 32 ? 4 : 2
  
  for (let day = 0; day < daysOfData; day++) {
    const date = format(subDays(new Date(), daysOfData - 1 - day), 'yyyy-MM-dd')
    
    // Events decrease over time as baby matures
    const eventsToday = Math.max(0, Math.floor(baseEventsPerDay - (day * 0.3) + (Math.random() * 2 - 1)))
    
    for (let e = 0; e < eventsToday; e++) {
      const hour = Math.floor(Math.random() * 24)
      const minute = Math.floor(Math.random() * 60)
      const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
      
      const types = ['desat', 'desat', 'brady', 'apnea']
      const type = types[Math.floor(Math.random() * types.length)]
      
      let lowestValue
      if (type === 'desat') {
        lowestValue = 70 + Math.floor(Math.random() * 18) // 70-88%
      } else if (type === 'brady') {
        lowestValue = 60 + Math.floor(Math.random() * 40) // 60-100 bpm
      }
      
      const duration = 5 + Math.floor(Math.random() * 25) // 5-30 seconds
      
      const interventions = ['self-resolved', 'self-resolved', 'stimulation', 'increased-o2']
      const intervention = interventions[Math.floor(Math.random() * interventions.length)]
      
      events.push({
        id: uuidv4(),
        babyId,
        date,
        time,
        type,
        duration,
        lowestValue,
        intervention,
        notes: '',
        createdAt: new Date(date + 'T' + time + ':00').toISOString(),
      })
    }
  }
  
  return events
}

// Generate complete demo data
export const generateDemoData = () => {
  const daysOfData = 21 // 3 weeks of data
  
  // Create demo baby - 26 weeker born 3 weeks ago
  const baby = {
    id: uuidv4(),
    name: 'Demo Baby',
    birthDate: format(subDays(new Date(), daysOfData - 1), 'yyyy-MM-dd'),
    birthWeight: 820, // grams (typical for 26 weeker)
    gestationalAge: 26,
    color: '#a889c7', // Lavender
    createdAt: new Date().toISOString(),
  }
  
  return {
    babies: [baby],
    activeBabyId: baby.id,
    weights: generateWeights(baby.id, baby.birthDate, baby.birthWeight, daysOfData),
    feeds: generateFeeds(baby.id, daysOfData, baby.gestationalAge),
    diapers: generateDiapers(baby.id, daysOfData),
    events: generateEvents(baby.id, daysOfData, baby.gestationalAge),
    dailyVitals: [],
  }
}

// Generate demo data for twins (more interesting demo)
export const generateTwinsDemoData = () => {
  const daysOfData = 21
  const birthDate = format(subDays(new Date(), daysOfData - 1), 'yyyy-MM-dd')
  
  const babyA = {
    id: uuidv4(),
    name: 'Baby A (Olivia)',
    birthDate,
    birthWeight: 980,
    gestationalAge: 28,
    color: '#df6459', // Coral
    createdAt: new Date().toISOString(),
  }
  
  const babyB = {
    id: uuidv4(),
    name: 'Baby B (Emma)',
    birthDate,
    birthWeight: 850,
    gestationalAge: 28,
    color: '#a889c7', // Lavender
    createdAt: new Date().toISOString(),
  }
  
  return {
    babies: [babyA, babyB],
    activeBabyId: babyA.id,
    weights: [
      ...generateWeights(babyA.id, babyA.birthDate, babyA.birthWeight, daysOfData),
      ...generateWeights(babyB.id, babyB.birthDate, babyB.birthWeight, daysOfData),
    ],
    feeds: [
      ...generateFeeds(babyA.id, daysOfData, babyA.gestationalAge),
      ...generateFeeds(babyB.id, daysOfData, babyB.gestationalAge),
    ],
    diapers: [
      ...generateDiapers(babyA.id, daysOfData),
      ...generateDiapers(babyB.id, daysOfData),
    ],
    events: [
      ...generateEvents(babyA.id, daysOfData, babyA.gestationalAge),
      ...generateEvents(babyB.id, daysOfData, babyB.gestationalAge),
    ],
    dailyVitals: [],
  }
}

export default generateDemoData
