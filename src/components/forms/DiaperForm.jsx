import { useState, useEffect } from 'react'
import { Droplets, Circle, CircleDot } from 'lucide-react'
import useStore from '../../store/useStore'
import { getCurrentDate, getCurrentTime, diaperTypeLabels } from '../../utils/helpers'

export default function DiaperForm() {
  const { addDiaper, updateDiaper, deleteDiaper, closeModal, showToast, editingEntry } = useStore()
  
  const [formData, setFormData] = useState({
    type: 'wet',
    stoolAmount: 'moderate',
    date: getCurrentDate(),
    time: getCurrentTime(),
    notes: '',
  })
  
  useEffect(() => {
    if (editingEntry) {
      setFormData({
        type: editingEntry.type || 'wet',
        stoolAmount: editingEntry.stoolAmount || 'moderate',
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
      stoolAmount: (formData.type === 'dirty' || formData.type === 'both') ? formData.stoolAmount : null,
      date: formData.date,
      time: formData.time,
      notes: formData.notes,
    }
    
    if (editingEntry) {
      updateDiaper(editingEntry.id, data)
      showToast('Diaper updated!')
    } else {
      addDiaper(data)
      showToast('Diaper recorded!')
    }
    closeModal()
  }
  
  const handleDelete = () => {
    if (editingEntry && confirm('Delete this diaper entry?')) {
      deleteDiaper(editingEntry.id)
      showToast('Diaper deleted')
      closeModal()
    }
  }
  
  const diaperTypes = [
    { value: 'wet', label: 'Wet', icon: Droplets, color: 'bg-sky-100 text-sky-600 border-sky-200' },
    { value: 'dirty', label: 'Dirty', icon: Circle, color: 'bg-amber-100 text-amber-600 border-amber-200' },
    { value: 'both', label: 'Both', icon: CircleDot, color: 'bg-sage-100 text-sage-600 border-sage-200' },
    { value: 'dry', label: 'Dry', icon: Circle, color: 'bg-gray-100 text-gray-500 border-gray-200' },
  ]
  
  const stoolAmounts = ['small', 'moderate', 'large']
  
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="label">Diaper Type</label>
        <div className="grid grid-cols-2 gap-3">
          {diaperTypes.map((type) => (
            <button
              key={type.value}
              type="button"
              onClick={() => setFormData({ ...formData, type: type.value })}
              className={`flex items-center gap-3 p-4 rounded-2xl border-2 transition-all ${
                formData.type === type.value
                  ? type.color + ' border-current'
                  : 'bg-cream-50 border-transparent hover:border-gray-200'
              }`}
            >
              <type.icon size={24} />
              <span className="font-medium">{type.label}</span>
            </button>
          ))}
        </div>
      </div>
      
      {(formData.type === 'dirty' || formData.type === 'both') && (
        <div>
          <label className="label">Stool Amount</label>
          <div className="grid grid-cols-3 gap-2">
            {stoolAmounts.map((amount) => (
              <button
                key={amount}
                type="button"
                onClick={() => setFormData({ ...formData, stoolAmount: amount })}
                className={`py-2 px-3 rounded-xl text-sm font-medium capitalize transition-all ${
                  formData.stoolAmount === amount
                    ? 'bg-amber-500 text-white'
                    : 'bg-cream-100 text-gray-600 hover:bg-cream-200'
                }`}
              >
                {amount}
              </button>
            ))}
          </div>
        </div>
      )}
      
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
          placeholder="Any notes..."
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
          {editingEntry ? 'Update' : 'Save Diaper'}
        </button>
      </div>
    </form>
  )
}
