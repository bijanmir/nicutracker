import { useState, useEffect } from 'react'
import useStore from '../../store/useStore'
import { getCurrentDate, getCurrentTime, eventTypeLabels, interventionLabels } from '../../utils/helpers'

export default function EventForm() {
  const { addEvent, updateEvent, deleteEvent, closeModal, showToast, editingEntry } = useStore()
  
  const [formData, setFormData] = useState({
    type: 'desat',
    duration: '',
    lowestValue: '',
    intervention: 'self-resolved',
    date: getCurrentDate(),
    time: getCurrentTime(),
    notes: '',
  })
  
  useEffect(() => {
    if (editingEntry) {
      setFormData({
        type: editingEntry.type || 'desat',
        duration: editingEntry.duration?.toString() || '',
        lowestValue: editingEntry.lowestValue?.toString() || '',
        intervention: editingEntry.intervention || 'self-resolved',
        date: editingEntry.date || getCurrentDate(),
        time: editingEntry.time || getCurrentTime(),
        notes: editingEntry.notes || '',
      })
    }
  }, [editingEntry])
  
  const handleSubmit = (e) => {
    e.preventDefault()
    
    const data = {
      type: formData.type,
      duration: formData.duration ? parseInt(formData.duration) : null,
      lowestValue: formData.lowestValue ? parseInt(formData.lowestValue) : null,
      intervention: formData.intervention,
      date: formData.date,
      time: formData.time,
      notes: formData.notes,
    }
    
    if (editingEntry) {
      updateEvent(editingEntry.id, data)
      showToast('Event updated!')
    } else {
      addEvent(data)
      showToast('Event recorded!')
    }
    closeModal()
  }
  
  const handleDelete = () => {
    if (editingEntry && confirm('Delete this event?')) {
      deleteEvent(editingEntry.id)
      showToast('Event deleted')
      closeModal()
    }
  }
  
  const eventTypes = Object.entries(eventTypeLabels)
  const interventions = Object.entries(interventionLabels)
  
  const getValueLabel = () => {
    switch (formData.type) {
      case 'desat':
        return 'Lowest O₂ Sat (%)'
      case 'brady':
        return 'Lowest Heart Rate (bpm)'
      case 'apnea':
        return 'Duration (seconds)'
      default:
        return 'Value'
    }
  }
  
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="label">Event Type</label>
        <div className="grid grid-cols-3 gap-2">
          {eventTypes.map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setFormData({ ...formData, type: value })}
              className={`py-3 px-3 rounded-xl text-sm font-medium transition-all ${
                formData.type === value
                  ? 'bg-primary-500 text-white'
                  : 'bg-cream-100 text-gray-600 hover:bg-cream-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">{getValueLabel()}</label>
          <input
            type="number"
            value={formData.lowestValue}
            onChange={(e) => setFormData({ ...formData, lowestValue: e.target.value })}
            className="input-field"
            placeholder={formData.type === 'desat' ? '85' : formData.type === 'brady' ? '80' : '10'}
            inputMode="numeric"
          />
        </div>
        <div>
          <label className="label">Duration (sec)</label>
          <input
            type="number"
            value={formData.duration}
            onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
            className="input-field"
            placeholder="10"
            inputMode="numeric"
          />
        </div>
      </div>
      
      <div>
        <label className="label">Intervention</label>
        <div className="grid grid-cols-2 gap-2">
          {interventions.map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setFormData({ ...formData, intervention: value })}
              className={`py-2 px-3 rounded-xl text-sm font-medium transition-all ${
                formData.intervention === value
                  ? 'bg-primary-500 text-white'
                  : 'bg-cream-100 text-gray-600 hover:bg-cream-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Date</label>
          <input
            type="date"
            value={formData.date}
            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            className="input-field"
          />
        </div>
        <div>
          <label className="label">Time</label>
          <input
            type="time"
            value={formData.time}
            onChange={(e) => setFormData({ ...formData, time: e.target.value })}
            className="input-field"
          />
        </div>
      </div>
      
      <div>
        <label className="label">Notes (optional)</label>
        <textarea
          value={formData.notes}
          onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
          className="input-field resize-none"
          rows={2}
          placeholder="What was happening, triggers, etc..."
        />
      </div>
      
      <div className="flex gap-3 pt-2">
        {editingEntry && (
          <button
            type="button"
            onClick={handleDelete}
            className="btn-secondary flex-1 text-primary-600"
          >
            Delete
          </button>
        )}
        <button type="submit" className="btn-primary flex-1">
          {editingEntry ? 'Update' : 'Save Event'}
        </button>
      </div>
    </form>
  )
}
