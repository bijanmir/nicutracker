import { useState, useEffect } from 'react'
import useStore from '../../store/useStore'
import { babyColors } from '../../utils/helpers'

export default function BabyForm() {
  const { addBaby, updateBaby, deleteBaby, closeModal, showToast, editingEntry, babies } = useStore()
  
  const [formData, setFormData] = useState({
    name: '',
    birthDate: '',
    birthWeight: '',
    gestationalAge: '',
    color: babyColors[0].value,
  })
  
  useEffect(() => {
    if (editingEntry) {
      setFormData({
        name: editingEntry.name || '',
        birthDate: editingEntry.birthDate || '',
        birthWeight: editingEntry.birthWeight?.toString() || '',
        gestationalAge: editingEntry.gestationalAge?.toString() || '',
        color: editingEntry.color || babyColors[0].value,
      })
    } else {
      // Auto-select a color not already used
      const usedColors = babies.map(b => b.color)
      const availableColor = babyColors.find(c => !usedColors.includes(c.value))
      if (availableColor) {
        setFormData(prev => ({ ...prev, color: availableColor.value }))
      }
    }
  }, [editingEntry, babies])
  
  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (!formData.name.trim()) {
      showToast('Please enter a name', 'error')
      return
    }
    
    const data = {
      name: formData.name.trim(),
      birthDate: formData.birthDate || null,
      birthWeight: formData.birthWeight ? parseInt(formData.birthWeight) : null,
      gestationalAge: formData.gestationalAge ? parseInt(formData.gestationalAge) : null,
      color: formData.color,
    }
    
    if (editingEntry) {
      updateBaby(editingEntry.id, data)
      showToast('Baby updated!')
    } else {
      addBaby(data)
      showToast(`Welcome, ${data.name}! 💕`)
    }
    closeModal()
  }
  
  const handleDelete = () => {
    if (editingEntry && confirm(`Delete ${editingEntry.name}? This will also delete all their entries.`)) {
      deleteBaby(editingEntry.id)
      showToast('Baby removed')
      closeModal()
    }
  }
  
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="text-center mb-6">
        <div 
          className="w-20 h-20 rounded-3xl mx-auto flex items-center justify-center text-white font-display font-bold text-3xl mb-3"
          style={{ backgroundColor: formData.color }}
        >
          {formData.name?.charAt(0) || '?'}
        </div>
        <p className="text-sm text-gray-500">Choose a color for {formData.name || 'your baby'}</p>
        <div className="flex justify-center gap-2 mt-3">
          {babyColors.map((color) => (
            <button
              key={color.value}
              type="button"
              onClick={() => setFormData({ ...formData, color: color.value })}
              className={`w-8 h-8 rounded-full transition-all ${
                formData.color === color.value ? 'ring-2 ring-offset-2 ring-gray-400 scale-110' : ''
              }`}
              style={{ backgroundColor: color.value }}
            />
          ))}
        </div>
      </div>
      
      <div>
        <label className="label">Baby's Name</label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className="input-field text-lg font-medium"
          placeholder="Enter name"
          autoFocus
        />
      </div>
      
      <div>
        <label className="label">Birth Date</label>
        <input
          type="date"
          value={formData.birthDate}
          onChange={(e) => setFormData({ ...formData, birthDate: e.target.value })}
          className="input-field"
        />
      </div>
      
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">Birth Weight (g)</label>
          <input
            type="number"
            value={formData.birthWeight}
            onChange={(e) => setFormData({ ...formData, birthWeight: e.target.value })}
            className="input-field"
            placeholder="750"
            inputMode="numeric"
          />
        </div>
        <div>
          <label className="label">Gestational Age (wks)</label>
          <input
            type="number"
            value={formData.gestationalAge}
            onChange={(e) => setFormData({ ...formData, gestationalAge: e.target.value })}
            className="input-field"
            placeholder="25"
            inputMode="numeric"
          />
        </div>
      </div>
      
      <div className="flex gap-3 pt-4">
        {editingEntry && babies.length > 1 && (
          <button
            type="button"
            onClick={handleDelete}
            className="btn-secondary flex-1 text-primary-600"
          >
            Delete
          </button>
        )}
        <button type="submit" className="btn-primary flex-1">
          {editingEntry ? 'Update' : 'Add Baby'}
        </button>
      </div>
    </form>
  )
}
