'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { ArrowLeft, Phone, User, LogOut, ShoppingBag, Edit2, Check } from 'lucide-react'

export default function CustomerProfile() {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [name, setName] = useState('')
  const [editingName, setEditingName] = useState(false)
  const [newName, setNewName] = useState('')
  const [savingName, setSavingName] = useState(false)
  const [orderCount, setOrderCount] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/login'); return }
      setUser(user)

      const { data: userData } = await supabase
        .from('users')
        .select('name')
        .eq('id', user.id)
        .single()

      if (userData?.name) {
        setName(userData.name)
        setNewName(userData.name)
      }

      const { count } = await supabase
        .from('orders')
        .select('*', { count: 'exact', head: true })
        .eq('customer_id', user.id)

      setOrderCount(count || 0)
      setLoading(false)
    }
    init()
  }, [])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  const handleSaveName = async () => {
    if (!newName.trim()) return
    setSavingName(true)
    const { error } = await supabase
      .from('users')
      .update({ name: newName.trim() })
      .eq('id', user.id)

    if (!error) {
      setName(newName.trim())
      setEditingName(false)
    }
    setSavingName(false)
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
      <div className="bg-white border-b border-gray-100 px-6 py-4 flex items-center gap-4">
        <button
          onClick={() => router.push('/customer/dashboard')}
          className="w-9 h-9 rounded-2xl bg-gray-100 flex items-center justify-center"
        >
          <ArrowLeft size={18} />
        </button>
        <h1 className="font-bold text-gray-900 text-lg">My Profile</h1>
      </div>

      <div className="px-6 py-6 space-y-5">

        {/* Avatar Card */}
        <div className="card flex flex-col items-center text-center py-8">
          <div className="w-20 h-20 bg-[#6C3BFF] rounded-full flex items-center justify-center mb-3">
            <User size={36} color="white" />
          </div>

          {!editingName ? (
            <div className="flex items-center gap-2">
              <p className="font-bold text-gray-900 text-lg">{name || 'Add your name'}</p>
              <button onClick={() => setEditingName(true)}>
                <Edit2 size={14} className="text-gray-400" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 w-full px-4">
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Enter your name"
                className="input-field flex-1 text-center"
                autoFocus
              />
              <button
                className="w-10 h-10 bg-[#6C3BFF] rounded-2xl flex items-center justify-center flex-shrink-0"
                onClick={handleSaveName}
                disabled={savingName}
              >
                <Check size={18} color="white" />
              </button>
            </div>
          )}

          <p className="text-sm text-gray-500 mt-1">{user?.phone}</p>
          <span className="text-xs bg-[#6C3BFF]/10 text-[#6C3BFF] font-semibold px-3 py-1 rounded-full mt-2">
            Customer
          </span>
        </div>

        {/* Stats */}
        <div className="card flex items-center gap-4">
          <div className="w-12 h-12 bg-orange-100 rounded-2xl flex items-center justify-center">
            <ShoppingBag size={20} className="text-orange-500" />
          </div>
          <div>
            <p className="text-xs text-gray-400">Total Orders</p>
            <p className="font-bold text-gray-900 text-lg">{orderCount}</p>
          </div>
        </div>

        {/* Account Info */}
        <div className="card space-y-4">
          <p className="font-bold text-gray-900">Account Details</p>
          <div className="flex items-center gap-3">
            <Phone size={16} className="text-gray-400" />
            <div>
              <p className="text-xs text-gray-400">Mobile Number</p>
              <p className="text-sm font-semibold text-gray-800">{user?.phone}</p>
            </div>
          </div>
        </div>

        {/* Logout */}
        <button
          className="w-full flex items-center justify-center gap-2 bg-red-50 text-red-600 font-semibold py-3.5 rounded-2xl active:scale-95 transition-all"
          onClick={handleLogout}
        >
          <LogOut size={18} />
          Logout
        </button>

      </div>
    </div>
  )
}