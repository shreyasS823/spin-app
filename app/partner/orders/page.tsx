'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { ArrowLeft, Loader2, CheckCircle, XCircle, Package, Truck } from 'lucide-react'

const STATUS_COLORS = {
  requested: 'bg-yellow-100 text-yellow-700',
  accepted: 'bg-blue-100 text-blue-700',
  picked_up: 'bg-purple-100 text-purple-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
}

const STATUS_LABELS = {
  requested: 'New Order',
  accepted: 'Accepted',
  picked_up: 'Picked Up',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

export default function PartnerOrders() {
  const router = useRouter()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(null)

  useEffect(() => {
    let channel: any = null
    let cancelled = false

    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return }

      const { data: partnerData } = await supabase
        .from('partners')
        .select('id')
        .eq('user_id', user.id)
        .single()

      if (!partnerData) { router.push('/partner/dashboard'); return }

      const { data: ordersData } = await supabase
        .from('orders')
        .select('*')
        .eq('partner_id', partnerData.id)
        .order('created_at', { ascending: false })

      if (cancelled) return

      setOrders(ordersData || [])
      setLoading(false)

      const channelName = `partner-orders-${partnerData.id}`

      // Remove any leftover channel with the same name first (fixes dev double-effect issue)
      const existing = supabase.getChannels().find(c => c.topic === `realtime:${channelName}`)
      if (existing) {
        supabase.removeChannel(existing)
      }

      if (cancelled) return

      channel = supabase
        .channel(channelName)
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'orders',
          filter: `partner_id=eq.${partnerData.id}`
        }, (payload) => {
          if (payload.eventType === 'INSERT') {
            setOrders(prev => [payload.new, ...prev])
          } else if (payload.eventType === 'UPDATE') {
            setOrders(prev => prev.map(o => o.id === payload.new.id ? payload.new : o))
          }
        })
        .subscribe()
    }

    init()

    return () => {
      cancelled = true
      if (channel) supabase.removeChannel(channel)
    }
  }, [])

  const updateOrderStatus = async (orderId, newStatus) => {
    setUpdating(orderId)
    const { error } = await supabase
      .from('orders')
      .update({ status: newStatus })
      .eq('id', orderId)

    if (error) alert(error.message)
    setUpdating(null)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F6FF]">
        <div className="w-8 h-8 border-4 border-[#FF6B35] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F7F6FF]">
      <div className="bg-white border-b border-gray-100 px-6 py-4 flex items-center gap-4">
        <button
          onClick={() => router.push('/partner/dashboard')}
          className="w-9 h-9 rounded-2xl bg-gray-100 flex items-center justify-center"
        >
          <ArrowLeft size={18} />
        </button>
        <h1 className="font-bold text-gray-900 text-lg">Incoming Orders</h1>
      </div>

      <div className="px-6 py-6">
        {orders.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-5xl mb-4">📭</p>
            <p className="font-bold text-gray-900">No orders yet</p>
            <p className="text-sm text-gray-500 mt-1">New orders will appear here in real-time</p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div key={order.id} className="card space-y-4">
                <div className="flex items-center justify-between">
                  <p className="font-mono text-sm text-gray-500">
                    #{order.id.slice(0, 8).toUpperCase()}
                  </p>
                  <span className={`text-xs font-semibold px-3 py-1 rounded-full ${STATUS_COLORS[order.status]}`}>
                    {STATUS_LABELS[order.status]}
                  </span>
                </div>

                <div className="flex justify-between">
                  <div>
                    <p className="text-xs text-gray-400">Clothes</p>
                    <p className="font-bold text-gray-900">{order.clothes_count} items</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-400">Amount</p>
                    <p className="font-bold text-[#FF6B35]">₹{order.total_amount}</p>
                  </div>
                </div>

                <div className="space-y-2 bg-gray-50 rounded-2xl p-3">
                  <div className="flex items-start gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-green-500 mt-1.5 flex-shrink-0" />
                    <p className="text-sm text-gray-600">{order.pickup_address}</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-500 mt-1.5 flex-shrink-0" />
                    <p className="text-sm text-gray-600">{order.delivery_address}</p>
                  </div>
                </div>

                {order.status === 'requested' && (
                  <div className="flex gap-3">
                    <button
                      className="flex-1 flex items-center justify-center gap-2 bg-red-50 text-red-600 font-semibold py-3 rounded-2xl active:scale-95 transition-all"
                      onClick={() => updateOrderStatus(order.id, 'cancelled')}
                      disabled={updating === order.id}
                    >
                      {updating === order.id ? <Loader2 size={16} className="animate-spin" /> : <XCircle size={16} />}
                      Reject
                    </button>
                    <button
                      className="flex-1 flex items-center justify-center gap-2 bg-[#6C3BFF] text-white font-semibold py-3 rounded-2xl active:scale-95 transition-all"
                      onClick={() => updateOrderStatus(order.id, 'accepted')}
                      disabled={updating === order.id}
                    >
                      {updating === order.id ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle size={16} />}
                      Accept
                    </button>
                  </div>
                )}

                {order.status === 'accepted' && (
                  <button
                    className="w-full flex items-center justify-center gap-2 bg-purple-600 text-white font-semibold py-3 rounded-2xl active:scale-95 transition-all"
                    onClick={() => updateOrderStatus(order.id, 'picked_up')}
                    disabled={updating === order.id}
                  >
                    {updating === order.id ? <Loader2 size={16} className="animate-spin" /> : <Package size={16} />}
                    Mark as Picked Up
                  </button>
                )}

                {order.status === 'picked_up' && (
                  <button
                    className="w-full flex items-center justify-center gap-2 bg-green-600 text-white font-semibold py-3 rounded-2xl active:scale-95 transition-all"
                    onClick={() => updateOrderStatus(order.id, 'delivered')}
                    disabled={updating === order.id}
                  >
                    {updating === order.id ? <Loader2 size={16} className="animate-spin" /> : <Truck size={16} />}
                    Mark as Delivered
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}