'use client'

import { Suspense } from 'react'
import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { ArrowLeft, Shirt, Loader2, Plus, Minus } from 'lucide-react'

function BookingContent() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const shopId = searchParams.get('shopId')
  const shopName = searchParams.get('shopName')
  const price = Number(searchParams.get('price'))

  const [clothesCount, setClothesCount] = useState(1)
  const [pickupAddress, setPickupAddress] = useState('')
  const [deliveryAddress, setDeliveryAddress] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const totalAmount = clothesCount * price

  const handlePlaceOrder = async () => {
    if (!pickupAddress.trim()) { setError('Please enter pickup address'); return }
    if (!deliveryAddress.trim()) { setError('Please enter delivery address'); return }

    setLoading(true)
    setError('')

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }

    const { data, error } = await supabase.from('orders').insert({
      customer_id: user.id,
      partner_id: shopId,
      clothes_count: clothesCount,
      pickup_address: pickupAddress,
      delivery_address: deliveryAddress,
      total_amount: totalAmount,
      status: 'requested'
    }).select().single()

    if (error) { setError(error.message); setLoading(false); return }

    router.push(`/customer/track?orderId=${data.id}`)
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
        <h1 className="font-bold text-gray-900 text-lg">Place Order</h1>
      </div>

      <div className="px-6 py-6 space-y-5">
        <div className="card flex items-center gap-4">
          <div className="w-12 h-12 bg-[#6C3BFF]/10 rounded-2xl flex items-center justify-center text-xl">👔</div>
          <div>
            <p className="font-bold text-gray-900">{shopName}</p>
            <p className="text-sm text-[#6C3BFF] font-semibold">₹{price} per cloth</p>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-2 mb-4">
            <Shirt size={18} className="text-[#6C3BFF]" />
            <p className="font-bold text-gray-900">Number of Clothes</p>
          </div>
          <div className="flex items-center justify-between">
            <button
              className="w-10 h-10 rounded-2xl bg-gray-100 flex items-center justify-center active:scale-95 transition-all"
              onClick={() => setClothesCount(Math.max(1, clothesCount - 1))}
            >
              <Minus size={18} />
            </button>
            <span className="text-3xl font-bold text-gray-900">{clothesCount}</span>
            <button
              className="w-10 h-10 rounded-2xl bg-[#6C3BFF] flex items-center justify-center active:scale-95 transition-all"
              onClick={() => setClothesCount(clothesCount + 1)}
            >
              <Plus size={18} color="white" />
            </button>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-3 h-3 rounded-full bg-green-500" />
            <p className="font-bold text-gray-900">Pickup Address</p>
          </div>
          <textarea
            placeholder="Enter your pickup address..."
            value={pickupAddress}
            onChange={(e) => setPickupAddress(e.target.value)}
            className="input-field resize-none h-20 text-sm"
          />
        </div>

        <div className="card">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-3 h-3 rounded-full bg-red-500" />
            <p className="font-bold text-gray-900">Delivery Address</p>
          </div>
          <textarea
            placeholder="Enter your delivery address..."
            value={deliveryAddress}
            onChange={(e) => setDeliveryAddress(e.target.value)}
            className="input-field resize-none h-20 text-sm"
          />
        </div>

        <div className="card bg-[#6C3BFF]/5 border-[#6C3BFF]/20">
          <p className="font-bold text-gray-900 mb-3">Order Summary</p>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">{clothesCount} clothes × ₹{price}</span>
              <span className="font-semibold">₹{totalAmount}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Pickup & Delivery</span>
              <span className="font-semibold text-green-600">Free</span>
            </div>
            <div className="border-t border-gray-200 pt-2 flex justify-between">
              <span className="font-bold text-gray-900">Total</span>
              <span className="font-bold text-[#6C3BFF] text-lg">₹{totalAmount}</span>
            </div>
          </div>
        </div>

        {error && <p className="text-sm text-red-500 text-center">{error}</p>}

        <button
          className="btn-primary flex items-center justify-center gap-2"
          onClick={handlePlaceOrder}
          disabled={loading}
        >
          {loading ? <Loader2 size={20} className="animate-spin" /> : `Place Order • ₹${totalAmount}`}
        </button>
      </div>
    </div>
  )
}

export default function BookingPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-[#F7F6FF]">
        <div className="w-8 h-8 border-4 border-[#6C3BFF] border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <BookingContent />
    </Suspense>
  )
}