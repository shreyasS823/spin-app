'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { LogOut, Shirt, Plus, Loader2 } from 'lucide-react'

export default function PartnerDashboard() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [partner, setPartner] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [shopName, setShopName] = useState('')
  const [price, setPrice] = useState('')

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
        return
      }
      setUser(user)

      const { data } = await supabase
        .from('partners')
        .select('*')
        .eq('user_id', user.id)
        .single()

      if (data) setPartner(data)
      setLoading(false)
    }
    init()
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  const handleRegisterShop = async () => {
    if (!shopName.trim()) { setError('Please enter shop name'); return }
    if (!price || Number(price) <= 0) { setError('Please enter a valid price'); return }

    setSaving(true)
    setError('')

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { data, error } = await supabase.from('partners').insert({
          user_id: user.id,
          shop_name: shopName,
          price_per_cloth: Number(price),
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          is_active: true
        }).select().single()

        if (error) { setError(error.message); setSaving(false); return }
        setPartner(data)
        setSaving(false)
      },
      () => { setError('Please enable location access'); setSaving(false) }
    )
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
      <div className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[#FF6B35] rounded-xl flex items-center justify-center">
            <Shirt size={16} color="white" />
          </div>
          <span className="font-bold text-gray-900">SPIN Partner</span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => router.push('/partner/profile')}
            className="w-8 h-8 rounded-full bg-[#FF6B35]/10 flex items-center justify-center"
          >
            <span className="text-sm">👤</span>
          </button>
          <button onClick={handleLogout} className="flex items-center gap-1 text-sm text-gray-500">
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </div>

      <div className="px-6 py-6 space-y-5">
        {!partner && (
          <>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Welcome! 🏪</h1>
              <p className="text-gray-500 mt-1">Register your ironing shop to start receiving orders</p>
            </div>

            <div className="card space-y-4">
              <p className="font-bold text-gray-900">Shop Details</p>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Shop Name</label>
                <input
                  type="text"
                  placeholder="e.g. Chennai Iron Works"
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Price per Cloth (₹)</label>
                <input
                  type="number"
                  placeholder="e.g. 15"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="input-field"
                />
              </div>
              {error && <p className="text-sm text-red-500">{error}</p>}
              <button
                className="btn-primary flex items-center justify-center gap-2"
                onClick={handleRegisterShop}
                disabled={saving}
              >
                {saving ? <Loader2 size={20} className="animate-spin" /> : <><Plus size={18} />Register Shop</>}
              </button>
            </div>
          </>
        )}

        {partner && (
          <>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Hello! 👋</h1>
              <p className="text-gray-500 mt-1">Manage your orders</p>
            </div>

            <div className="card bg-[#FF6B35] text-white">
              <p className="text-sm opacity-80">Your Shop</p>
              <h2 className="text-xl font-bold mt-1">{partner.shop_name}</h2>
              <p className="text-sm opacity-80 mt-1">₹{partner.price_per_cloth} per cloth</p>
              <div className="mt-3 inline-flex items-center gap-2 bg-white/20 rounded-2xl px-3 py-1">
                <div className="w-2 h-2 rounded-full bg-green-400" />
                <span className="text-sm font-semibold">Active</span>
              </div>
            </div>

            <button
              className="btn-primary"
              onClick={() => router.push('/partner/orders')}
            >
              View Incoming Orders
            </button>
          </>
        )}
      </div>
    </div>
  )
}