import { useState } from 'react'
import { Baby, Download, Trash2, Info, Plus, ChevronRight, Heart, Scale, LogOut, User, AlertTriangle } from 'lucide-react'
import useStore from '../store/useStore'
import useAuthStore from '../store/useAuthStore'
import { formatWeight, babyColors, weightUnitOptions } from '../utils/helpers'

export default function Settings() {
  const { babies, exportData, clearAllData, deleteAccount, openModal, setCurrentPage, weightUnit, setWeightUnit, showToast } = useStore()
  const { user, signOut } = useAuthStore()
  const [showConfirmClear, setShowConfirmClear] = useState(false)
  const [showConfirmDelete, setShowConfirmDelete] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  
  const handleExport = () => {
    const data = exportData()
    const blob = new Blob([data], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `nicutrack-export-${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }
  
  const handleClearData = async () => {
    if (showConfirmClear) {
      setIsDeleting(true)
      await clearAllData()
      setIsDeleting(false)
      setShowConfirmClear(false)
      showToast('All data cleared', 'success')
    } else {
      setShowConfirmClear(true)
    }
  }
  
  const handleDeleteAccount = async () => {
    if (showConfirmDelete) {
      setIsDeleting(true)
      const result = await deleteAccount()
      if (!result.success) {
        showToast('Error deleting account', 'error')
        setIsDeleting(false)
        setShowConfirmDelete(false)
      }
      // If successful, the user will be signed out and redirected automatically
    } else {
      setShowConfirmDelete(true)
    }
  }
  
  const handleSignOut = async () => {
    await signOut()
    // Just clear local state, don't delete from Supabase
    useStore.setState({
      babies: [],
      activeBabyId: null,
      weights: [],
      feeds: [],
      diapers: [],
      events: [],
      dailyVitals: [],
    })
  }
  
  return (
    <div className="space-y-4 pb-4">
      <h2 className="font-display font-bold text-xl text-gray-800">Settings</h2>
      
      {/* Account Section */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <User size={20} className="text-gray-600" />
          <h3 className="font-semibold text-gray-800">Account</h3>
        </div>
        
        <div className="flex items-center gap-3 p-3 rounded-xl bg-cream-50 mb-3">
          <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center">
            <User size={20} className="text-primary-600" />
          </div>
          <div className="flex-1">
            <p className="font-medium text-gray-800 truncate">{user?.email || 'Unknown'}</p>
            <p className="text-sm text-gray-500">Signed in</p>
          </div>
        </div>
        
        <button
          onClick={handleSignOut}
          className="w-full flex items-center gap-3 p-3 rounded-xl bg-cream-50 hover:bg-cream-100 transition-all"
        >
          <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
            <LogOut size={20} className="text-gray-600" />
          </div>
          <div className="flex-1 text-left">
            <p className="font-medium text-gray-800">Sign Out</p>
            <p className="text-sm text-gray-500">Switch account or log out</p>
          </div>
          <ChevronRight size={20} className="text-gray-400" />
        </button>
      </div>
      
      {/* Babies Section */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <Baby size={20} className="text-gray-600" />
          <h3 className="font-semibold text-gray-800">Your Babies</h3>
        </div>
        
        <div className="space-y-2">
          {babies.length === 0 ? (
            <p className="text-gray-500 text-sm py-2">No babies added yet</p>
          ) : (
            babies.map((baby) => (
              <button
                key={baby.id}
                onClick={() => openModal('editBaby', baby)}
                className="w-full flex items-center gap-3 p-3 rounded-xl bg-cream-50 hover:bg-cream-100 transition-all"
              >
                <div 
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-display font-bold"
                  style={{ backgroundColor: baby.color }}
                >
                  {baby.name.charAt(0)}
                </div>
                <div className="flex-1 text-left">
                  <p className="font-medium text-gray-800">{baby.name}</p>
                  <p className="text-sm text-gray-500">
                    {baby.birthWeight && `${formatWeight(baby.birthWeight, weightUnit)}`}
                    {baby.gestationalAge && ` • ${baby.gestationalAge}w GA`}
                  </p>
                </div>
                <ChevronRight size={20} className="text-gray-400" />
              </button>
            ))
          )}
          
          <button
            onClick={() => openModal('addBaby')}
            className="w-full flex items-center gap-3 p-3 rounded-xl border-2 border-dashed border-gray-200 hover:border-primary-300 hover:bg-primary-50 transition-all"
          >
            <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
              <Plus size={20} className="text-gray-400" />
            </div>
            <span className="text-gray-600 font-medium">Add Baby</span>
          </button>
        </div>
      </div>
      
      {/* Preferences Section */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <Scale size={20} className="text-gray-600" />
          <h3 className="font-semibold text-gray-800">Preferences</h3>
        </div>
        
        <div className="space-y-4">
          <div>
            <label className="label">Weight Units</label>
            <div className="grid grid-cols-3 gap-2">
              {weightUnitOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => setWeightUnit(option.value)}
                  className={`py-3 px-3 rounded-xl text-sm font-medium transition-all ${
                    weightUnit === option.value
                      ? 'bg-primary-500 text-white shadow-md'
                      : 'bg-cream-100 text-gray-600 hover:bg-cream-200'
                  }`}
                >
                  {option.value === 'metric' && 'kg / g'}
                  {option.value === 'imperial' && 'lb / oz'}
                  {option.value === 'both' && 'Both'}
                </button>
              ))}
            </div>
            <p className="text-xs text-gray-400 mt-2">
              Example: {formatWeight(1500, weightUnit)}
            </p>
          </div>
        </div>
      </div>
      
      {/* Data Section */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <Download size={20} className="text-gray-600" />
          <h3 className="font-semibold text-gray-800">Your Data</h3>
        </div>
        
        <button
          onClick={handleExport}
          className="w-full flex items-center gap-3 p-3 rounded-xl bg-cream-50 hover:bg-cream-100 transition-all mb-2"
        >
          <div className="w-10 h-10 rounded-xl bg-sage-100 flex items-center justify-center">
            <Download size={20} className="text-sage-600" />
          </div>
          <div className="flex-1 text-left">
            <p className="font-medium text-gray-800">Export Data</p>
            <p className="text-sm text-gray-500">Download as JSON file</p>
          </div>
          <ChevronRight size={20} className="text-gray-400" />
        </button>
        
        <button
          onClick={handleClearData}
          disabled={isDeleting}
          className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${
            showConfirmClear 
              ? 'bg-primary-100 hover:bg-primary-200' 
              : 'bg-cream-50 hover:bg-cream-100'
          } ${isDeleting ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
            showConfirmClear ? 'bg-primary-200' : 'bg-primary-100'
          }`}>
            <Trash2 size={20} className="text-primary-600" />
          </div>
          <div className="flex-1 text-left">
            <p className={`font-medium ${showConfirmClear ? 'text-primary-700' : 'text-gray-800'}`}>
              {isDeleting ? 'Deleting...' : showConfirmClear ? 'Tap again to confirm' : 'Clear All Data'}
            </p>
            <p className="text-sm text-gray-500">
              {showConfirmClear ? 'This cannot be undone!' : 'Delete all entries but keep account'}
            </p>
          </div>
        </button>
        
        {showConfirmClear && (
          <button
            onClick={() => setShowConfirmClear(false)}
            className="w-full mt-2 py-2 text-sm text-gray-500 hover:text-gray-700"
          >
            Cancel
          </button>
        )}
      </div>
      
      {/* Danger Zone */}
      <div className="card border-2 border-red-100">
        <div className="flex items-center gap-2 mb-4">
          <AlertTriangle size={20} className="text-red-500" />
          <h3 className="font-semibold text-red-600">Danger Zone</h3>
        </div>
        
        <button
          onClick={handleDeleteAccount}
          disabled={isDeleting}
          className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${
            showConfirmDelete 
              ? 'bg-red-100 hover:bg-red-200' 
              : 'bg-red-50 hover:bg-red-100'
          } ${isDeleting ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
            showConfirmDelete ? 'bg-red-200' : 'bg-red-100'
          }`}>
            <Trash2 size={20} className="text-red-600" />
          </div>
          <div className="flex-1 text-left">
            <p className={`font-medium ${showConfirmDelete ? 'text-red-700' : 'text-red-600'}`}>
              {isDeleting ? 'Deleting...' : showConfirmDelete ? 'Tap again to DELETE FOREVER' : 'Delete Account'}
            </p>
            <p className="text-sm text-red-400">
              {showConfirmDelete ? 'All data will be permanently deleted!' : 'Permanently delete all data and account'}
            </p>
          </div>
        </button>
        
        {showConfirmDelete && (
          <button
            onClick={() => setShowConfirmDelete(false)}
            className="w-full mt-2 py-2 text-sm text-gray-500 hover:text-gray-700"
          >
            Cancel
          </button>
        )}
      </div>
      
      {/* About Section */}
      <div className="card">
        <div className="flex items-center gap-2 mb-4">
          <Info size={20} className="text-gray-600" />
          <h3 className="font-semibold text-gray-800">About</h3>
        </div>
        
        <div className="text-center py-4">
          <div className="w-16 h-16 bg-primary-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <Heart size={32} className="text-primary-500" />
          </div>
          <h4 className="font-display font-bold text-lg text-gray-800">NICUTrack</h4>
          <p className="text-sm text-gray-500 mb-2">Version 1.0.0</p>
          <p className="text-sm text-gray-600 max-w-xs mx-auto">
            Made with love for NICU parents. Track your baby's journey, one day at a time.
          </p>
        </div>
        
        <div className="border-t border-gray-100 pt-4 mt-4">
          <p className="text-xs text-gray-400 text-center">
            Your data is securely stored and synced to your account.
          </p>
        </div>
      </div>
    </div>
  )
}