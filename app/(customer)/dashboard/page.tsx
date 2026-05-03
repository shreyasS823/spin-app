'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { LogOut, MapPin, Shirt } from 'lucide-react'

export default function CustomerDashboard() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const getUser = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) {
        router.push('/login')
        return
      }
      setUser(user)
      setLoading(false)
    }
    getUser()
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7F6FF]">
        <div className="w-8 h-8 border-4 border-[#6C3BFF] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F7F6FF]">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-[#6C3BFF] rounded-xl flex items-center justify-center">
            <Shirt size={16} color="white" />
          </div>
          <span className="font-bold text-gray-900">SPIN</span>
        </div>
        <button onClick={handleLogout} className="flex items-center gap-1 text-sm text-gray-500">
          <LogOut size={16} />
          Logout
        </button>
      </div>

      {/* Content */}
      <div className="px-6 py-8">
        <h1 className="text-2xl font-bold text-gray-900">Hello! 👋</h1>
        <p className="text-gray-500 mt-1">Ready to get your clothes ironed?</p>

        {/* Book Now Card */}
        <div className="mt-8 bg-[#6C3BFF] rounded-3xl p-6 text-white">
          <p className="text-sm font-medium opacity-80">Quick Book</p>
          <h2 className="text-xl font-bold mt-1">Find nearby ironing shops</h2>
          <div className="flex items-center gap-2 mt-2 opacity-80">
            <MapPin size={14} />
            <span className="text-sm">Chennai</span>
          </div>
          <button className="mt-4 bg-white text-[#6C3BFF] font-semibold px-6 py-2.5 rounded-2xl text-sm active:scale-95 transition-all">
            Book Now
          </button>
        </div>

        {/* Coming soon */}
        <div className="mt-6 card text-center py-10">
          <p className="text-4xl mb-3">🚀</p>
          <p className="font-semibold text-gray-900">More features coming soon!</p>
          <p className="text-sm text-gray-500 mt-1">Maps, booking & tracking in next steps</p>
        </div>
      </div>
    </div>
  )
}