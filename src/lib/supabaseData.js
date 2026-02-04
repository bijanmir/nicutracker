import { supabase } from '../lib/supabase'

// Helper to convert camelCase to snake_case
const toSnakeCase = (obj) => {
  const result = {}
  for (const key in obj) {
    const snakeKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`)
    result[snakeKey] = obj[key]
  }
  return result
}

// Helper to convert snake_case to camelCase
const toCamelCase = (obj) => {
  const result = {}
  for (const key in obj) {
    const camelKey = key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase())
    result[camelKey] = obj[key]
  }
  return result
}

// =============================================
// PROFILES
// =============================================
export const fetchProfile = async (userId) => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()
  
  if (error && error.code !== 'PGRST116') throw error // PGRST116 = no rows
  return data ? toCamelCase(data) : null
}

export const updateProfile = async (userId, updates) => {
  const { data, error } = await supabase
    .from('profiles')
    .update(toSnakeCase(updates))
    .eq('id', userId)
    .select()
    .single()
  
  if (error) throw error
  return toCamelCase(data)
}

// =============================================
// BABIES
// =============================================
export const fetchBabies = async (userId) => {
  const { data, error } = await supabase
    .from('babies')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: true })
  
  if (error) throw error
  return data.map(toCamelCase)
}

export const createBaby = async (userId, baby) => {
  const { data, error } = await supabase
    .from('babies')
    .insert({
      user_id: userId,
      name: baby.name,
      birth_date: baby.birthDate,
      birth_weight: baby.birthWeight,
      gestational_age: baby.gestationalAge,
      color: baby.color,
    })
    .select()
    .single()
  
  if (error) throw error
  return toCamelCase(data)
}

export const updateBaby = async (babyId, updates) => {
  const { data, error } = await supabase
    .from('babies')
    .update(toSnakeCase(updates))
    .eq('id', babyId)
    .select()
    .single()
  
  if (error) throw error
  return toCamelCase(data)
}

export const deleteBaby = async (babyId) => {
  const { error } = await supabase
    .from('babies')
    .delete()
    .eq('id', babyId)
  
  if (error) throw error
}

// =============================================
// WEIGHTS
// =============================================
export const fetchWeights = async (userId) => {
  const { data, error } = await supabase
    .from('weights')
    .select('*')
    .eq('user_id', userId)
    .order('date', { ascending: false })
  
  if (error) throw error
  return data.map(toCamelCase)
}

export const createWeight = async (userId, babyId, weight) => {
  const { data, error } = await supabase
    .from('weights')
    .insert({
      user_id: userId,
      baby_id: babyId,
      weight: weight.weight,
      date: weight.date,
      time: weight.time,
      notes: weight.notes,
    })
    .select()
    .single()
  
  if (error) throw error
  return toCamelCase(data)
}

export const updateWeight = async (weightId, updates) => {
  const { data, error } = await supabase
    .from('weights')
    .update(toSnakeCase(updates))
    .eq('id', weightId)
    .select()
    .single()
  
  if (error) throw error
  return toCamelCase(data)
}

export const deleteWeight = async (weightId) => {
  const { error } = await supabase
    .from('weights')
    .delete()
    .eq('id', weightId)
  
  if (error) throw error
}

// =============================================
// FEEDS
// =============================================
export const fetchFeeds = async (userId) => {
  const { data, error } = await supabase
    .from('feeds')
    .select('*')
    .eq('user_id', userId)
    .order('date', { ascending: false })
  
  if (error) throw error
  return data.map(toCamelCase)
}

export const createFeed = async (userId, babyId, feed) => {
  const { data, error } = await supabase
    .from('feeds')
    .insert({
      user_id: userId,
      baby_id: babyId,
      date: feed.date,
      time: feed.time,
      volume_ml: feed.volumeMl,
      duration_min: feed.durationMin,
      method: feed.method,
      by_mouth_ml: feed.byMouthMl,
      tolerance: feed.tolerance,
      notes: feed.notes,
    })
    .select()
    .single()
  
  if (error) throw error
  return toCamelCase(data)
}

export const updateFeed = async (feedId, updates) => {
  const { data, error } = await supabase
    .from('feeds')
    .update(toSnakeCase(updates))
    .eq('id', feedId)
    .select()
    .single()
  
  if (error) throw error
  return toCamelCase(data)
}

export const deleteFeed = async (feedId) => {
  const { error } = await supabase
    .from('feeds')
    .delete()
    .eq('id', feedId)
  
  if (error) throw error
}

// =============================================
// DIAPERS
// =============================================
export const fetchDiapers = async (userId) => {
  const { data, error } = await supabase
    .from('diapers')
    .select('*')
    .eq('user_id', userId)
    .order('date', { ascending: false })
  
  if (error) throw error
  return data.map(toCamelCase)
}

export const createDiaper = async (userId, babyId, diaper) => {
  const { data, error } = await supabase
    .from('diapers')
    .insert({
      user_id: userId,
      baby_id: babyId,
      date: diaper.date,
      time: diaper.time,
      type: diaper.type,
      stool_amount: diaper.stoolAmount,
      notes: diaper.notes,
    })
    .select()
    .single()
  
  if (error) throw error
  return toCamelCase(data)
}

export const updateDiaper = async (diaperId, updates) => {
  const { data, error } = await supabase
    .from('diapers')
    .update(toSnakeCase(updates))
    .eq('id', diaperId)
    .select()
    .single()
  
  if (error) throw error
  return toCamelCase(data)
}

export const deleteDiaper = async (diaperId) => {
  const { error } = await supabase
    .from('diapers')
    .delete()
    .eq('id', diaperId)
  
  if (error) throw error
}

// =============================================
// EVENTS
// =============================================
export const fetchEvents = async (userId) => {
  const { data, error } = await supabase
    .from('events')
    .select('*')
    .eq('user_id', userId)
    .order('date', { ascending: false })
  
  if (error) throw error
  return data.map(toCamelCase)
}

export const createEvent = async (userId, babyId, event) => {
  const { data, error } = await supabase
    .from('events')
    .insert({
      user_id: userId,
      baby_id: babyId,
      date: event.date,
      time: event.time,
      type: event.type,
      duration: event.duration,
      lowest_value: event.lowestValue,
      intervention: event.intervention,
      notes: event.notes,
    })
    .select()
    .single()
  
  if (error) throw error
  return toCamelCase(data)
}

export const updateEvent = async (eventId, updates) => {
  const { data, error } = await supabase
    .from('events')
    .update(toSnakeCase(updates))
    .eq('id', eventId)
    .select()
    .single()
  
  if (error) throw error
  return toCamelCase(data)
}

export const deleteEvent = async (eventId) => {
  const { error } = await supabase
    .from('events')
    .delete()
    .eq('id', eventId)
  
  if (error) throw error
}

// =============================================
// LOAD ALL DATA FOR USER
// =============================================
export const loadAllData = async (userId) => {
  try {
    const [profile, babies, weights, feeds, diapers, events] = await Promise.all([
      fetchProfile(userId),
      fetchBabies(userId),
      fetchWeights(userId),
      fetchFeeds(userId),
      fetchDiapers(userId),
      fetchEvents(userId),
    ])
    
    return {
      profile,
      babies,
      weights,
      feeds,
      diapers,
      events,
    }
  } catch (error) {
    console.error('Error loading data:', error)
    throw error
  }
}
