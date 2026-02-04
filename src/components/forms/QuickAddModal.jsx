import { X, Scale, Utensils, Baby, AlertTriangle, ChevronLeft } from 'lucide-react'
import { useState } from 'react'
import useStore from '../../store/useStore'
import WeightForm from './WeightForm'
import FeedForm from './FeedForm'
import DiaperForm from './DiaperForm'
import EventForm from './EventForm'
import BabyForm from './BabyForm'

export default function QuickAddModal() {
  const { isModalOpen, modalType, closeModal, editingEntry } = useStore()
  const [activeForm, setActiveForm] = useState(null)
  
  if (!isModalOpen) return null
  
  // Modal panel classes - bottom sheet on mobile, side panel on desktop
  const panelClasses = `
    absolute bg-white overflow-y-auto
    bottom-0 left-0 right-0 rounded-t-3xl max-h-[90vh]
    lg:top-0 lg:right-0 lg:bottom-0 lg:left-auto lg:rounded-none lg:rounded-l-3xl lg:w-[480px] lg:max-h-full
    modal-content
  `
  
  // Show baby form directly if that's the modal type
  if (modalType === 'addBaby' || modalType === 'editBaby') {
    return (
      <div className="fixed inset-0 z-50">
        <div className="modal-backdrop absolute inset-0 bg-black/40" onClick={closeModal} />
        <div className={panelClasses}>
          <div className="sticky top-0 bg-white px-4 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-display font-bold text-lg">
              {modalType === 'editBaby' ? 'Edit Baby' : 'Add Your Baby'}
            </h2>
            <button 
              onClick={closeModal}
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100"
            >
              <X size={20} />
            </button>
          </div>
          <div className="p-4 pb-8">
            <BabyForm />
          </div>
        </div>
      </div>
    )
  }
  
  // Direct form editing
  if (modalType === 'weight' || modalType === 'feed' || modalType === 'diaper' || modalType === 'event') {
    const formComponents = {
      weight: WeightForm,
      feed: FeedForm,
      diaper: DiaperForm,
      event: EventForm,
    }
    const FormComponent = formComponents[modalType]
    const titles = {
      weight: editingEntry ? 'Edit Weight' : 'Add Weight',
      feed: editingEntry ? 'Edit Feed' : 'Add Feed',
      diaper: editingEntry ? 'Edit Diaper' : 'Add Diaper',
      event: editingEntry ? 'Edit Event' : 'Add Event',
    }
    
    return (
      <div className="fixed inset-0 z-50">
        <div className="modal-backdrop absolute inset-0 bg-black/40" onClick={closeModal} />
        <div className={panelClasses}>
          <div className="sticky top-0 bg-white px-4 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-display font-bold text-lg">{titles[modalType]}</h2>
            <button 
              onClick={closeModal}
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100"
            >
              <X size={20} />
            </button>
          </div>
          <div className="p-4 pb-8">
            <FormComponent />
          </div>
        </div>
      </div>
    )
  }
  
  // Quick add selection
  const formOptions = [
    { id: 'weight', icon: Scale, label: 'Weight', color: 'bg-lavender-100 text-lavender-600' },
    { id: 'feed', icon: Utensils, label: 'Feed', color: 'bg-sage-100 text-sage-600' },
    { id: 'diaper', icon: Baby, label: 'Diaper', color: 'bg-sky-100 text-sky-600' },
    { id: 'event', icon: AlertTriangle, label: 'Event', color: 'bg-primary-100 text-primary-600' },
  ]
  
  const formComponents = {
    weight: WeightForm,
    feed: FeedForm,
    diaper: DiaperForm,
    event: EventForm,
  }
  
  const FormComponent = activeForm ? formComponents[activeForm] : null
  
  const handleBack = () => setActiveForm(null)
  
  return (
    <div className="fixed inset-0 z-50">
      <div 
        className="modal-backdrop absolute inset-0 bg-black/40" 
        onClick={() => {
          if (activeForm) {
            setActiveForm(null)
          } else {
            closeModal()
          }
        }} 
      />
      <div className={panelClasses}>
        <div className="sticky top-0 bg-white px-4 py-4 border-b border-gray-100 flex items-center justify-between">
          {activeForm ? (
            <button 
              onClick={handleBack}
              className="flex items-center gap-1 text-gray-600 hover:text-gray-800"
            >
              <ChevronLeft size={20} />
              <span className="font-medium">Back</span>
            </button>
          ) : (
            <h2 className="font-display font-bold text-lg">Quick Add</h2>
          )}
          <button 
            onClick={closeModal}
            className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-gray-100"
          >
            <X size={20} />
          </button>
        </div>
        
        <div className="p-4 pb-8">
          {!activeForm ? (
            <div className="grid grid-cols-2 gap-3">
              {formOptions.map((option) => (
                <button
                  key={option.id}
                  onClick={() => setActiveForm(option.id)}
                  className="card-interactive flex flex-col items-center justify-center py-6 gap-3"
                >
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${option.color}`}>
                    <option.icon size={28} />
                  </div>
                  <span className="font-medium text-gray-700">{option.label}</span>
                </button>
              ))}
            </div>
          ) : (
            <>
              <h2 className="font-display font-bold text-lg mb-4">
                Add {activeForm.charAt(0).toUpperCase() + activeForm.slice(1)}
              </h2>
              <FormComponent onBack={handleBack} />
            </>
          )}
        </div>
      </div>
    </div>
  )
}