import { useState, useEffect } from 'react'
import useStore from '../../store/useStore'
import { getCurrentDate, getCurrentTime, formatWeight } from '../../utils/helpers'

export default function WeightForm() {
  const { addWeight, updateWeight, deleteWeight, closeModal, showToast, editingEntry, getLatestWeight } = useStore()
  const latestWeight = getLatestWeight()
  
  const [formData, setFormData] = useState({
    weight: '',
    date: getCurrentDate(),
    time: getCurrentTime(),
    notes: '',
  })
  
  useEffect(() => {
    if (editingEntry) {
      setFormData({
        weight: editingEntry.weight?.toString() || '',
        date: editingEntry.date || getCurrentDate(),
        time: editingEntry.time || getCurrentTime(),
        notes: editingEntry.notes || '',
      })
    }
  }, [editingEntry])
  
  const handleSubmit = (e) => {
    e.preventDefault()
    const weight = parseInt(formData.weight)
    
    if (!weight || weight <= 0) {
      showToast('Please enter a valid weight', 'error')
      return
    }
    
    const data = {
      weight,
      date: formData.date,
      time: formData.time,
      notes: formData.notes,
    }
    
    if (editingEntry) {
      updateWeight(editingEntry.id, data)
      showToast('Weight updated!')
    } else {
      addWeight(data)
      showToast('Weight recorded!')
    }
    closeModal()
  }
  
  const handleDelete = () => {
    if (editingEntry && confirm('Delete this weight entry?')) {
      deleteWeight(editingEntry.id)
      showToast('Weight deleted')
      closeModal()
    }
  }
  
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {latestWeight && !editingEntry && (
        <div className="bg-lavender-50 rounded-2xl p-4 mb-4">
          <p className="text-sm text-lavender-700">
            Last weight: <span className="font-semibold">{formatWeight(latestWeight.weight)}</span>
          </p>
        </div>
      )}
      
      <div>
        <label className="label">Weight (grams)</label>
        <input
          type="number"
          value={formData.weight}
          onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
          className="input-field text-2xl font-display font-bold text-center"
          placeholder="0"
          autoFocus
          inputMode="numeric"
        />
        {formData.weight && (
          <p className="text-center text-sm text-gray-500 mt-1">
            {formatWeight(parseInt(formData.weight))}
          </p>
        )}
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
          placeholder="Any notes about this weight..."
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
          {editingEntry ? 'Update' : 'Save Weight'}
        </button>
      </div>
    </form>
  )
}
