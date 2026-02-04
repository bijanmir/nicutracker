import { useState, useEffect } from 'react'
import useStore from '../../store/useStore'
import { getCurrentDate, getCurrentTime, feedMethodLabels, toleranceLabels } from '../../utils/helpers'

export default function FeedForm() {
  const { addFeed, updateFeed, deleteFeed, closeModal, showToast, editingEntry } = useStore()
  
  const [formData, setFormData] = useState({
    volumeMl: '',
    method: 'NG',
    byMouthMl: '',
    durationMin: '',
    tolerance: 'good',
    date: getCurrentDate(),
    time: getCurrentTime(),
    notes: '',
  })
  
  useEffect(() => {
    if (editingEntry) {
      setFormData({
        volumeMl: editingEntry.volumeMl?.toString() || '',
        method: editingEntry.method || 'NG',
        byMouthMl: editingEntry.byMouthMl?.toString() || '',
        durationMin: editingEntry.durationMin?.toString() || '',
        tolerance: editingEntry.tolerance || 'good',
        date: editingEntry.date || getCurrentDate(),
        time: editingEntry.time || getCurrentTime(),
        notes: editingEntry.notes || '',
      })
    }
  }, [editingEntry])
  
  const handleSubmit = (e) => {
    e.preventDefault()
    const volumeMl = parseInt(formData.volumeMl)
    
    if (!volumeMl || volumeMl < 0) {
      showToast('Please enter a valid volume', 'error')
      return
    }
    
    const data = {
      volumeMl,
      method: formData.method,
      byMouthMl: formData.byMouthMl ? parseInt(formData.byMouthMl) : 0,
      durationMin: formData.durationMin ? parseInt(formData.durationMin) : null,
      tolerance: formData.tolerance,
      date: formData.date,
      time: formData.time,
      notes: formData.notes,
    }
    
    if (editingEntry) {
      updateFeed(editingEntry.id, data)
      showToast('Feed updated!')
    } else {
      addFeed(data)
      showToast('Feed recorded!')
    }
    closeModal()
  }
  
  const handleDelete = () => {
    if (editingEntry && confirm('Delete this feed entry?')) {
      deleteFeed(editingEntry.id)
      showToast('Feed deleted')
      closeModal()
    }
  }
  
  const methods = Object.entries(feedMethodLabels)
  const tolerances = Object.entries(toleranceLabels)
  
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="label">Total Volume (mL)</label>
        <input
          type="number"
          value={formData.volumeMl}
          onChange={(e) => setFormData({ ...formData, volumeMl: e.target.value })}
          className="input-field text-2xl font-display font-bold text-center"
          placeholder="0"
          autoFocus
          inputMode="numeric"
        />
      </div>
      
      <div>
        <label className="label">Method</label>
        <div className="grid grid-cols-4 gap-2">
          {methods.map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setFormData({ ...formData, method: value })}
              className={`py-2 px-3 rounded-xl text-sm font-medium transition-all ${
                formData.method === value
                  ? 'bg-sage-500 text-white'
                  : 'bg-cream-100 text-gray-600 hover:bg-cream-200'
              }`}
            >
              {value}
            </button>
          ))}
        </div>
      </div>
      
      {(formData.method === 'bottle' || formData.method === 'breast') && (
        <div>
          <label className="label">Duration (minutes)</label>
          <input
            type="number"
            value={formData.durationMin}
            onChange={(e) => setFormData({ ...formData, durationMin: e.target.value })}
            className="input-field"
            placeholder="0"
            inputMode="numeric"
          />
        </div>
      )}
      
      {(formData.method === 'NG' || formData.method === 'OG') && (
        <div>
          <label className="label">By Mouth (mL) - if any</label>
          <input
            type="number"
            value={formData.byMouthMl}
            onChange={(e) => setFormData({ ...formData, byMouthMl: e.target.value })}
            className="input-field"
            placeholder="0"
            inputMode="numeric"
          />
        </div>
      )}
      
      <div>
        <label className="label">Tolerance</label>
        <div className="grid grid-cols-2 gap-2">
          {tolerances.map(([value, label]) => (
            <button
              key={value}
              type="button"
              onClick={() => setFormData({ ...formData, tolerance: value })}
              className={`py-2 px-3 rounded-xl text-sm font-medium transition-all ${
                formData.tolerance === value
                  ? 'bg-sage-500 text-white'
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
          placeholder="Any notes about this feed..."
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
          {editingEntry ? 'Update' : 'Save Feed'}
        </button>
      </div>
    </form>
  )
}
