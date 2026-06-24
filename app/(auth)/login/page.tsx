'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Shirt, ArrowRight, Loader2 } from 'lucide-react'
import clsx from 'clsx'
import { supabase } from '@/lib/supabase'


function Logo() {
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="w-20 h-20 bg-[#6C3BFF] rounded-3xl flex items-center justify-center shadow-lg shadow-[#6C3BFF]/30">
        <Shirt size={40} color="white" />
      </div>
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">SPIN</h1>
        <p className="text-sm text-gray-500 mt-1">Smart Pickup Ironing Network</p>
      </div>
    </div>
  )
}

function PhoneStep({ phone, setPhone, onSubmit, loading, error }) {
  const handleChange = (e) => {
    const val = e.target.value.replace(/\D/g, '').slice(0, 10)
    setPhone(val)
  }
  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Mobile Number</label>
        <div className="relative">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-2 text-gray-600 font-medium select-none">
            <span className="text-lg">🇮🇳</span>
            <span className="text-sm">+91</span>
            <div className="w-px h-5 bg-gray-200 ml-1" />
          </div>
          <input
            type="tel"
            inputMode="numeric"
            placeholder="98765 43210"
            value={phone}
            onChange={handleChange}
            className="input-field pl-24 tracking-widest"
            autoFocus
          />
        </div>
        {error && <p className="text-xs text-red-500 mt-2">{error}</p>}
        <p className="text-xs text-gray-400 mt-2 pl-1">We'll send a 6-digit OTP to verify your number</p>
      </div>
      <button
        className="btn-primary flex items-center justify-center gap-2"
        onClick={onSubmit}
        disabled={phone.length !== 10 || loading}
      >
        {loading ? <Loader2 size={20} className="animate-spin" /> : <>Get OTP <ArrowRight size={18} /></>}
      </button>
    </div>
  )
}

function OTPStep({ phone, otp, setOtp, onVerify, onResend, loading, countdown, error }) {
  const handleChange = (e) => {
    const val = e.target.value.replace(/\D/g, '').slice(0, 6)
    setOtp(val)
  }
  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <p className="text-sm text-gray-500">OTP sent to</p>
        <p className="font-semibold text-gray-800">+91 {phone}</p>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Enter 6-digit OTP</label>
        <input
          type="tel"
          inputMode="numeric"
          placeholder="• • • • • •"
          value={otp}
          onChange={handleChange}
          maxLength={6}
          className="input-field text-center text-2xl tracking-[1rem] font-bold"
          autoFocus
        />
        {error && <p className="text-xs text-red-500 mt-2">{error}</p>}
      </div>
      <button
        className="btn-primary flex items-center justify-center gap-2"
        onClick={onVerify}
        disabled={otp.length !== 6 || loading}
      >
        {loading ? <Loader2 size={20} className="animate-spin" /> : 'Verify & Continue'}
      </button>
      <div className="text-center">
        {countdown > 0 ? (
          <p className="text-sm text-gray-400">Resend OTP in <span className="font-semibold text-[#6C3BFF]">{countdown}s</span></p>
        ) : (
          <button className="text-sm text-[#6C3BFF] font-semibold hover:underline" onClick={onResend}>Resend OTP</button>
        )}
      </div>
    </div>
  )
}

function RoleStep({ onSelectRole, loading }) {
  return (
    <div className="space-y-4">
      <div className="text-center mb-6">
        <h2 className="text-xl font-bold text-gray-900">Who are you?</h2>
        <p className="text-sm text-gray-500 mt-1">Choose your role to continue</p>
      </div>
      <button
        className="w-full card flex items-center gap-4 hover:border-[#6C3BFF] hover:shadow-md transition-all duration-200 text-left active:scale-[0.98]"
        onClick={() => onSelectRole('customer')}
        disabled={loading}
      >
        <div className="w-14 h-14 bg-[#6C3BFF]/10 rounded-2xl flex items-center justify-center flex-shrink-0 text-2xl">👕</div>
        <div>
          <p className="font-bold text-gray-900">Customer</p>
          <p className="text-sm text-gray-500 mt-0.5">Book ironing pickup & delivery</p>
        </div>
        {loading ? <Loader2 size={18} className="text-gray-300 ml-auto animate-spin" /> : <ArrowRight size={18} className="text-gray-300 ml-auto" />}
      </button>
      <button
        className="w-full card flex items-center gap-4 hover:border-[#FF6B35] hover:shadow-md transition-all duration-200 text-left active:scale-[0.98]"
        onClick={() => onSelectRole('partner')}
        disabled={loading}
      >
        <div className="w-14 h-14 bg-[#FF6B35]/10 rounded-2xl flex items-center justify-center flex-shrink-0 text-2xl">🏪</div>
        <div>
          <p className="font-bold text-gray-900">Partner</p>
          <p className="text-sm text-gray-500 mt-0.5">I run an ironing shop</p>
        </div>
        {loading ? <Loader2 size={18} className="text-gray-300 ml-auto animate-spin" /> : <ArrowRight size={18} className="text-gray-300 ml-auto" />}
      </button>
    </div>
  )
}

export default function LoginPage() {
  const router = useRouter()
  const [step, setStep] = useState('phone')
  const [phone, setPhone] = useState('')
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)
  const [countdown, setCountdown] = useState(0)
  const [error, setError] = useState('')

  const [checkingSession, setCheckingSession] = useState(true)

  useEffect(() => {
    const checkSession = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data: userData } = await supabase
          .from('users')
          .select('role')
          .eq('id', user.id)
          .single()

        if (userData?.role === 'partner') {
          router.push('/partner/dashboard')
          return
        } else if (userData?.role === 'customer') {
          router.push('/customer/dashboard')
          return
        }
      }
      setCheckingSession(false)
    }
    checkSession()
  }, [])
  const startCountdown = () => {
    setCountdown(30)
    const timer = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) { clearInterval(timer); return 0 }
        return c - 1
      })
    }, 1000)
  }

  const handleSendOTP = async () => {
    setLoading(true)
    setError('')
    const { error } = await supabase.auth.signInWithOtp({ phone: `+91${phone}` })
    if (error) {
      setError(error.message)
    } else {
      setStep('otp')
      startCountdown()
    }
    setLoading(false)
  }

  const handleVerifyOTP = async () => {
    setLoading(true)
    setError('')
    const { data, error } = await supabase.auth.verifyOtp({
      phone: `+91${phone}`,
      token: otp,
      type: 'sms'
    })
    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }
    const { data: userData } = await supabase
      .from('users')
      .select('role')
      .eq('id', data.user.id)
      .single()

    if (userData?.role === 'partner') {
      router.push('/partner/dashboard')
    } else if (userData?.role === 'customer') {
      router.push('/customer/dashboard')
    } else {
      setStep('role')
    }
    setLoading(false)
  }

  const handleResend = async () => {
    setLoading(true)
    setError('')
    await supabase.auth.signInWithOtp({ phone: `+91${phone}` })
    setLoading(false)
    startCountdown()
    setOtp('')
  }

  const handleSelectRole = async (role: string) => {
    setLoading(true)
    setError('')
    const { data: { user } } = await supabase.auth.getUser()
    const { error } = await supabase.from('users').upsert({
      id: user.id,
      phone: `+91${phone}`,
      role: role
    })
    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }
    if (role === 'partner') {
      router.push('/partner/dashboard')
    } else {
      router.push('/customer/dashboard')
    }
    setLoading(false)
  }

  if (checkingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F6FF]">
        <div className="w-8 h-8 border-4 border-[#6C3BFF] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }
  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6FF]">
      <div className="h-2 bg-gradient-to-r from-[#6C3BFF] to-[#FF6B35]" />
      <div className="flex-1 flex flex-col justify-center px-6 py-10">
        <div className="mb-10"><Logo /></div>
        <div className="flex justify-center gap-2 mb-8">
          {['phone', 'otp', 'role'].map((s, i) => (
            <div
              key={s}
              className={clsx(
                'rounded-full transition-all duration-300',
                step === s ? 'w-6 h-2 bg-[#6C3BFF]'
                  : i < ['phone', 'otp', 'role'].indexOf(step) ? 'w-2 h-2 bg-[#6C3BFF]/40'
                  : 'w-2 h-2 bg-gray-200'
              )}
            />
          ))}
        </div>
        <div className="card shadow-sm">
          {step === 'phone' && <PhoneStep phone={phone} setPhone={setPhone} onSubmit={handleSendOTP} loading={loading} error={error} />}
          {step === 'otp' && <OTPStep phone={phone} otp={otp} setOtp={setOtp} onVerify={handleVerifyOTP} onResend={handleResend} loading={loading} countdown={countdown} error={error} />}
          {step === 'role' && <RoleStep onSelectRole={handleSelectRole} loading={loading} />}
        </div>
        <p className="text-center text-xs text-gray-400 mt-8 px-4">
          By continuing, you agree to SPIN's Terms of Service and Privacy Policy
        </p>
      </div>
      <div className="text-center pb-6">
        <span className="text-xs text-gray-400">📍 Currently serving Chennai</span>
      </div>
    </div>
  )
}