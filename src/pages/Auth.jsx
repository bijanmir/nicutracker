import { useState } from 'react'
import { Heart, Mail, Lock, Eye, EyeOff, ArrowRight, Loader2 } from 'lucide-react'
import useAuthStore from '../store/useAuthStore'

export default function Auth() {
  const [mode, setMode] = useState('login') // 'login', 'signup', 'forgot'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState(null)
  
  const { signIn, signUp, resetPassword, loading, error, clearError } = useAuthStore()
  
  const handleSubmit = async (e) => {
    e.preventDefault()
    clearError()
    setMessage(null)
    
    if (mode === 'signup') {
      if (password !== confirmPassword) {
        setMessage({ type: 'error', text: 'Passwords do not match' })
        return
      }
      if (password.length < 6) {
        setMessage({ type: 'error', text: 'Password must be at least 6 characters' })
        return
      }
      
      const result = await signUp(email, password)
      if (result.success) {
        setMessage({ 
          type: 'success', 
          text: 'Check your email for a confirmation link!' 
        })
      }
    } else if (mode === 'login') {
      await signIn(email, password)
    } else if (mode === 'forgot') {
      const result = await resetPassword(email)
      if (result.success) {
        setMessage({ 
          type: 'success', 
          text: 'Password reset link sent to your email!' 
        })
      }
    }
  }
  
  const switchMode = (newMode) => {
    setMode(newMode)
    clearError()
    setMessage(null)
    setPassword('')
    setConfirmPassword('')
  }
  
  return (
    <div className="min-h-screen bg-cream-50 flex flex-col">
      {/* Header */}
      <div className="pt-12 pb-8 px-6 text-center">
        <div className="w-20 h-20 bg-gradient-to-br from-primary-400 to-primary-600 rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary-500/20">
          <Heart size={40} className="text-white" fill="white" />
        </div>
        <h1 className="font-display font-bold text-3xl text-gray-800 mb-2">
          NICUTrack
        </h1>
        <p className="text-gray-500">
          {mode === 'login' && 'Welcome back'}
          {mode === 'signup' && 'Create your account'}
          {mode === 'forgot' && 'Reset your password'}
        </p>
      </div>
      
      {/* Form */}
      <div className="flex-1 px-6 pb-8">
        <form onSubmit={handleSubmit} className="max-w-sm mx-auto space-y-4">
          {/* Email */}
          <div>
            <label className="label">Email</label>
            <div className="relative">
              <Mail size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-field pl-12"
                required
                autoComplete="email"
              />
            </div>
          </div>
          
          {/* Password */}
          {mode !== 'forgot' && (
            <div>
              <label className="label">Password</label>
              <div className="relative">
                <Lock size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input-field pl-12 pr-12"
                  required
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>
          )}
          
          {/* Confirm Password (signup only) */}
          {mode === 'signup' && (
            <div>
              <label className="label">Confirm Password</label>
              <div className="relative">
                <Lock size={20} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input-field pl-12"
                  required
                  autoComplete="new-password"
                />
              </div>
            </div>
          )}
          
          {/* Error/Success Message */}
          {(error || message) && (
            <div className={`p-4 rounded-2xl text-sm ${
              message?.type === 'success' 
                ? 'bg-sage-100 text-sage-700'
                : 'bg-primary-100 text-primary-700'
            }`}>
              {error || message?.text}
            </div>
          )}
          
          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            {loading ? (
              <Loader2 size={20} className="animate-spin" />
            ) : (
              <>
                {mode === 'login' && 'Sign In'}
                {mode === 'signup' && 'Create Account'}
                {mode === 'forgot' && 'Send Reset Link'}
                <ArrowRight size={20} />
              </>
            )}
          </button>
          
          {/* Forgot Password Link (login only) */}
          {mode === 'login' && (
            <button
              type="button"
              onClick={() => switchMode('forgot')}
              className="w-full text-sm text-gray-500 hover:text-primary-600 transition-colors"
            >
              Forgot your password?
            </button>
          )}
        </form>
      </div>
      
      {/* Mode Switcher */}
      <div className="px-6 pb-8 text-center">
        {mode === 'login' && (
          <p className="text-gray-500">
            Don't have an account?{' '}
            <button
              onClick={() => switchMode('signup')}
              className="text-primary-600 font-semibold hover:text-primary-700"
            >
              Sign Up
            </button>
          </p>
        )}
        {mode === 'signup' && (
          <p className="text-gray-500">
            Already have an account?{' '}
            <button
              onClick={() => switchMode('login')}
              className="text-primary-600 font-semibold hover:text-primary-700"
            >
              Sign In
            </button>
          </p>
        )}
        {mode === 'forgot' && (
          <p className="text-gray-500">
            Remember your password?{' '}
            <button
              onClick={() => switchMode('login')}
              className="text-primary-600 font-semibold hover:text-primary-700"
            >
              Sign In
            </button>
          </p>
        )}
      </div>
    </div>
  )
}
