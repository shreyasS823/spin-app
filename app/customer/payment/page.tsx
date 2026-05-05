'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { ArrowLeft, Loader2, CheckCircle } from 'lucide-react'

declare global {
  interface Window {
    Razorpay: any
  }
}

export default function PaymentPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const orderId = searchParams.get('orderId')
  const amount = Number(searchParams.get('amount'))

  const [loading, setLoading] = useState(false)
  const [paid, setPaid] = useState(false)
  const [user, setUser] = useState(null)

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return }
      setUser(user)
    }
    getUser()

    // Load Razorpay script
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.async = true
    document.body.appendChild(script)
  }, [])

  const handlePayment = async () => {
    setLoading(true)

    // Save payment as pending in DB
    const { data: payment } = await supabase.from('payments').insert({
      order_id: orderId,
      amount: amount,
      status: 'pending'
    }).select().single()

    // Open Razorpay
    const options = {
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || 'rzp_test_placeholder',
      amount: amount * 100, // in paise
      currency: 'INR',
      name: 'SPIN',
      description: 'Ironing Service Payment',
      order_id: undefined,
      handler: async (response) => {
        // Payment successful
        await supabase.from('payments').update({
          status: 'paid',
          razorpay_payment_id: response.razorpay_payment_id
        }).eq('id', payment.id)

        setPaid(true)
        setLoading(false)
      },
      prefill: {
        contact: user?.phone || ''
      },
      theme: {
        color: '#6C3BFF'
      },
      modal: {
        ondismiss: () => {
          setLoading(false)
        }
      }
    }

    const rzp = new window.Razorpay(options)
    rzp.open()
    setLoading(false)
  }

  if (paid) {
    return (
      <div className="min-h-screen bg-[#F7F6FF] flex flex-col items-center justify-center px-6">
        <div className="card text-center w-full space-y-4">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle size={40} className="text-green-500" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Payment Done! 🎉</h1>
          <p className="text-gray-500">Your payment of ₹{amount} was successful!</p>
          <button
            className="btn-primary"
            onClick={() => router.push('/customer/dashboard')}
          >
            Back to Home
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F7F6FF]">
      <div className="bg-white border-b border-gray-100 px-6 py-4 flex items-center gap-4">
        <button
          onClick={() => router.back()}
          className="w-9 h-9 rounded-2xl bg-gray-100 flex items-center justify-center"
        >
          <ArrowLeft size={18} />
        </button>
        <h1 className="font-bold text-gray-900 text-lg">Payment</h1>
      </div>

      <div className="px-6 py-6 space-y-5">

        <div className="card text-center space-y-2">
          <p className="text-gray-500 text-sm">Amount to Pay</p>
          <p className="text-5xl font-bold text-[#6C3BFF]">₹{amount}</p>
          <p className="text-xs text-gray-400">Ironing Service Charges</p>
        </div>

        <div className="card space-y-3">
          <p className="font-bold text-gray-900">Order Details</p>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Order ID</span>
            <span className="font-mono font-semibold">{orderId?.slice(0, 8).toUpperCase()}...</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Payment Method</span>
            <span className="font-semibold">Razorpay</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Status</span>
            <span className="font-semibold text-yellow-600">Pending</span>
          </div>
        </div>

        <div className="card bg-[#6C3BFF]/5 border-[#6C3BFF]/20 flex items-center gap-3">
          <div className="text-2xl">🔒</div>
          <div>
            <p className="text-sm font-semibold text-gray-900">Secure Payment</p>
            <p className="text-xs text-gray-500">Powered by Razorpay — 100% secure</p>
          </div>
        </div>

        <button
          className="btn-primary flex items-center justify-center gap-2"
          onClick={handlePayment}
          disabled={loading}
        >
          {loading ? (
            <Loader2 size={20} className="animate-spin" />
          ) : (
            `Pay ₹${amount} Now`
          )}
        </button>

        <p className="text-center text-xs text-gray-400">
          UPI • Cards • Net Banking • Wallets accepted
        </p>

      </div>
    </div>
  )
}