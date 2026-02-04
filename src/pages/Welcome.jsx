import { Heart, Baby, Users, Sparkles, ArrowRight } from 'lucide-react'
import useStore from '../store/useStore'

export default function Welcome() {
  const { loadDemoData, setHasSeenOnboarding, openModal } = useStore()
  
  const handleStartFresh = () => {
    setHasSeenOnboarding(true)
    openModal('addBaby')
  }
  
  const handleTryDemo = () => {
    loadDemoData(false)
  }
  
  const handleTryTwinsDemo = () => {
    loadDemoData(true)
  }
  
  return (
    <div className="min-h-screen bg-gradient-to-b from-cream-50 to-primary-50 flex flex-col">
      {/* Hero Section */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        {/* Logo */}
        <div className="w-20 h-20 bg-gradient-to-br from-primary-400 to-primary-600 rounded-3xl flex items-center justify-center shadow-xl shadow-primary-500/30 mb-6">
          <Heart size={40} className="text-white" fill="white" />
        </div>
        
        <h1 className="font-display font-bold text-3xl text-gray-800 text-center mb-2">
          Welcome to NICUTrack
        </h1>
        <p className="text-gray-500 text-center max-w-xs mb-8">
          Track your baby's NICU journey with love. Every gram gained, every feed, every milestone.
        </p>
        
        {/* Feature Pills */}
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {['Weight', 'Feeds', 'Diapers', 'Events', 'Trends'].map((feature) => (
            <span 
              key={feature}
              className="px-3 py-1.5 bg-white rounded-full text-sm font-medium text-gray-600 shadow-sm"
            >
              {feature}
            </span>
          ))}
        </div>
        
        {/* CTA Buttons */}
        <div className="w-full max-w-sm space-y-3">
          {/* Primary CTA */}
          <button
            onClick={handleStartFresh}
            className="w-full flex items-center justify-center gap-3 py-4 px-6 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-2xl shadow-lg shadow-primary-500/30 hover:shadow-xl hover:shadow-primary-500/40 transition-all duration-300 hover:-translate-y-0.5 active:translate-y-0"
          >
            <Baby size={22} />
            <span className="font-semibold text-lg">Add Your Baby</span>
            <ArrowRight size={20} className="ml-auto" />
          </button>
          
          {/* Divider */}
          <div className="flex items-center gap-4 py-2">
            <div className="flex-1 h-px bg-gray-200" />
            <span className="text-sm text-gray-400">or try a demo</span>
            <div className="flex-1 h-px bg-gray-200" />
          </div>
          
          {/* Demo Options */}
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={handleTryDemo}
              className="flex flex-col items-center gap-2 py-4 px-4 bg-white rounded-2xl shadow-md hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 border border-gray-100"
            >
              <div className="w-12 h-12 bg-lavender-100 rounded-xl flex items-center justify-center">
                <Sparkles size={24} className="text-lavender-600" />
              </div>
              <span className="font-semibold text-gray-700">Single Baby</span>
              <span className="text-xs text-gray-400">26 weeker demo</span>
            </button>
            
            <button
              onClick={handleTryTwinsDemo}
              className="flex flex-col items-center gap-2 py-4 px-4 bg-white rounded-2xl shadow-md hover:shadow-lg transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 border border-gray-100"
            >
              <div className="w-12 h-12 bg-sage-100 rounded-xl flex items-center justify-center">
                <Users size={24} className="text-sage-600" />
              </div>
              <span className="font-semibold text-gray-700">Twins</span>
              <span className="text-xs text-gray-400">28 weeker demo</span>
            </button>
          </div>
        </div>
      </div>
      
      {/* Footer */}
      <div className="px-6 py-6 text-center">
        <p className="text-xs text-gray-400">
          Your data stays on your device. Private and secure.
        </p>
      </div>
    </div>
  )
}
