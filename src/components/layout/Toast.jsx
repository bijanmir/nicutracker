import { Check, AlertCircle, X } from 'lucide-react'
import useStore from '../../store/useStore'

export default function Toast() {
  const { toast } = useStore()
  
  if (!toast) return null
  
  const icons = {
    success: <Check size={18} className="text-sage-600" />,
    error: <AlertCircle size={18} className="text-primary-600" />,
    info: <AlertCircle size={18} className="text-sky-600" />,
  }
  
  const bgColors = {
    success: 'bg-sage-50 border-sage-200',
    error: 'bg-primary-50 border-primary-200',
    info: 'bg-sky-50 border-sky-200',
  }
  
  return (
    <div className="fixed top-4 left-4 right-4 z-50 animate-slide-up">
      <div className={`flex items-center gap-3 px-4 py-3 rounded-2xl border shadow-soft ${bgColors[toast.type] || bgColors.success}`}>
        {icons[toast.type] || icons.success}
        <span className="text-sm font-medium text-gray-700 flex-1">{toast.message}</span>
      </div>
    </div>
  )
}
