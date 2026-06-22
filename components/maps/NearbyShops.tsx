'use client'

import { useEffect, useState } from 'react'
import { MapPin, Star } from 'lucide-react'

interface Shop {
  id: string
  shop_name: string
  price_per_cloth: number
  lat: number
  lng: number
  distance?: number
}

interface NearbyShopsProps {
  onSelectShop: (shop: Shop) => void
}

function getDistance(lat1: number, lng1: number, lat2: number, lng2: number) {
  const R = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLng = (lng2 - lng1) * Math.PI / 180
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng/2) * Math.sin(dLng/2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a))
  return R * c
}

export default function NearbyShops({ onSelectShop }: NearbyShopsProps) {
  const [shops, setShops] = useState<Shop[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [sortBy, setSortBy] = useState<'distance' | 'price'>('distance')

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const userLat = pos.coords.latitude
          const userLng = pos.coords.longitude

          const { supabase } = await import('@/lib/supabase')
          const { data, error } = await supabase
            .from('partners')
            .select('*')
            .eq('is_active', true)

          if (error) {
            setError('Could not load shops')
            setLoading(false)
            return
          }

          const nearby = (data || [])
            .map(shop => ({
              ...shop,
              distance: getDistance(userLat, userLng, shop.lat, shop.lng)
            }))
            .filter(shop => shop.distance <= 3)

          setShops(nearby)
          setLoading(false)
        },
        () => {
          setError('Please enable location access')
          setLoading(false)
        }
      )
    } else {
      setError('Location not supported on this device')
      setLoading(false)
    }
  }, [])

  const sortedShops = [...shops].sort((a, b) => {
    if (sortBy === 'price') return a.price_per_cloth - b.price_per_cloth
    return (a.distance || 0) - (b.distance || 0)
  })

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-12 gap-3">
        <div className="w-8 h-8 border-4 border-[#6C3BFF] border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-gray-500">Finding shops near you...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-4xl mb-3">📍</p>
        <p className="font-semibold text-gray-900">Location needed</p>
        <p className="text-sm text-gray-500 mt-1">{error}</p>
      </div>
    )
  }

  if (shops.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-4xl mb-3">🔍</p>
        <p className="font-semibold text-gray-900">No shops nearby</p>
        <p className="text-sm text-gray-500 mt-1">No ironing shops found within 3km</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Sort toggle */}
      <div className="flex gap-2">
        <button
          className={`flex-1 text-sm font-semibold py-2 rounded-2xl transition-all ${
            sortBy === 'distance' ? 'bg-[#6C3BFF] text-white' : 'bg-gray-100 text-gray-600'
          }`}
          onClick={() => setSortBy('distance')}
        >
          Nearest First
        </button>
        <button
          className={`flex-1 text-sm font-semibold py-2 rounded-2xl transition-all ${
            sortBy === 'price' ? 'bg-[#6C3BFF] text-white' : 'bg-gray-100 text-gray-600'
          }`}
          onClick={() => setSortBy('price')}
        >
          Cheapest First
        </button>
      </div>

      {/* Shop list */}
      <div className="space-y-3">
        {sortedShops.map((shop) => (
          <button
            key={shop.id}
            className="w-full card flex items-center gap-4 hover:border-[#6C3BFF] hover:shadow-md transition-all duration-200 text-left active:scale-[0.98]"
            onClick={() => onSelectShop(shop)}
          >
            <div className="w-12 h-12 bg-[#6C3BFF]/10 rounded-2xl flex items-center justify-center flex-shrink-0 text-xl">
              👔
            </div>
            <div className="flex-1">
              <p className="font-bold text-gray-900">{shop.shop_name}</p>
              <div className="flex items-center gap-3 mt-1">
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <MapPin size={10} />
                  <span>{shop.distance?.toFixed(1)} km away</span>
                </div>
                <div className="flex items-center gap-1 text-xs text-gray-500">
                  <Star size={10} className="text-yellow-400 fill-yellow-400" />
                  <span>4.5</span>
                </div>
              </div>
            </div>
            <div className="text-right">
              <p className="font-bold text-[#6C3BFF]">₹{shop.price_per_cloth}</p>
              <p className="text-xs text-gray-400">per cloth</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}