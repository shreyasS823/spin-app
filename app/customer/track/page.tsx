'use client'

import { Suspense } from 'react'
import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { ArrowLeft, Loader2 } from 'lucide-react'

const ORDER_STEPS = [
  { status: 'requested', label: 'Order Placed', description: 'Your order has been placed', emoji: '📋' },
  { status: 'accepted', label: 'Order Accepted', description: 'Partner accepted your order', emoji: '✅' },
  { status: 'picked_up', label: 'Picked Up', description: 'Clothes picked up for ironing', emoji: '👕' },
  { status: 'delivered', label: 'Delivered', description: 'Clothes delivered back to you', emoji: '🎉' },
]

function TrackContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const orderId = searchParams.get('orderId')

  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!orderId) return

    const fetchOrder = async () => {
      const { data } = await supabase
        .from('orders')
        .select('*')
        .eq('id', orderId)
        .single()

      if (data) { setOrder(data); setLoading(false) }
    }

    fetchOrder()

    const subscription = supabase
      .channel('order-tracking')
      .on('postgres_changes', {
        event: 'UPDATE',
        schema: 'public',
        table: 'orders',
        filter: `id=eq.${orderId}`
      }, (payload) => {
        setOrder(payload.new)
      })
      .subscribe()

    return () => { supabase.removeChannel(subscription) }
  }, [orderId])

  const getCurrentStep = () => {
    return ORDER_STEPS.findIndex(step => step.status === order?.status)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F6FF]">
        <div className="w-8 h-8 border-4 border-[#6C3BFF] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const currentStep = getCurrentStep()

  return (
    <div className="min-h-screen bg-[#F7F6FF]">
      <div className="bg-white border-b border-gray-100 px-6 py-4 flex items-center gap-4">
        <button
          onClick={() => router.push('/customer/dashboard')}
          className="w-9 h-9 rounded-2xl bg-gray-100 flex items-center justify-center"
        >
          <ArrowLeft size={18} />
        </button>
        <h1 className="font-bold text-gray-900 text-lg">Track Order</h1>
      </div>

      <div className="px-6 py-6 space-y-5">
        <div className="card">
          <p className="text-xs text-gray-400 mb-1">Order ID</p>
          <p className="font-mono text-sm text-gray-700">{orderId?.slice(0, 8).toUpperCase()}...</p>
          <div className="mt-3 flex justify-between">
            <div>
              <p className="text-xs text-gray-400">Clothes</p>
              <p className="font-bold text-gray-900">{order?.clothes_count} items</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-400">Total</p>
              <p className="font-bold text-[#6C3BFF]">₹{order?.total_amount}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <p className="font-bold text-gray-900 mb-6">Order Status</p>
          <div className="space-y-0">
            {ORDER_STEPS.map((step, index) => {
              const isCompleted = index <= currentStep
              const isCurrent = index === currentStep
              const isLast = index === ORDER_STEPS.length - 1

              return (
                <div key={step.status} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className={`w-10 h-10 rounded-2xl flex items-center justify-center text-lg flex-shrink-0 ${
                      isCompleted ? 'bg-[#6C3BFF]' : 'bg-gray-100'
                    }`}>
                      {isCurrent && order?.status !== 'delivered' ? (
                        <Loader2 size={18} color="white" className="animate-spin" />
                      ) : (
                        <span>{step.emoji}</span>
                      )}
                    </div>
                    {!isLast && (
                      <div className={`w-0.5 h-8 mt-1 ${
                        index < currentStep ? 'bg-[#6C3BFF]' : 'bg-gray-200'
                      }`} />
                    )}
                  </div>
                  <div className="pb-8">
                    <p className={`font-semibold ${isCompleted ? 'text-gray-900' : 'text-gray-400'}`}>
                      {step.label}
                    </p>
                    <p className={`text-sm mt-0.5 ${isCompleted ? 'text-gray-500' : 'text-gray-300'}`}>
                      {step.description}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="card space-y-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-3 h-3 rounded-full bg-green-500" />
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Pickup</p>
            </div>
            <p className="text-sm text-gray-700 pl-5">{order?.pickup_address}</p>
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-3 h-3 rounded-full bg-red-500" />
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Delivery</p>
            </div>
            <p className="text-sm text-gray-700 pl-5">{order?.delivery_address}</p>
          </div>
        </div>

        {order?.status === 'delivered' && (
          <button
            className="btn-primary"
            onClick={() => router.push(`/customer/payment?orderId=${orderId}&amount=${order?.total_amount}`)}
          >
            Pay ₹{order?.total_amount} Now
          </button>
        )}

        <button
          className="w-full text-center text-sm text-[#6C3BFF] font-semibold py-3"
          onClick={() => router.push('/customer/dashboard')}
        >
          Back to Home
        </button>
      </div>
    </div>
  )
}

export default function TrackPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-[#F7F6FF]">
        <div className="w-8 h-8 border-4 border-[#6C3BFF] border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <TrackContent />
    </Suspense>
  )
}