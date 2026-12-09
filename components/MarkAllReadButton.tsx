"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { markAllNotificationsAsRead } from "@/actions/notifications"
import { CheckCheck } from "lucide-react"

export function MarkAllReadButton() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const handleMarkAll = async () => {
    if (loading) return
    setLoading(true)
    await markAllNotificationsAsRead()
    router.refresh()
    setLoading(false)
  }

  return (
    <button
      type="button"
      onClick={handleMarkAll}
      disabled={loading}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition cursor-pointer"
    >
      <CheckCheck className="w-3.5 h-3.5 text-slate-500" />
      <span>{loading ? "Updating..." : "Mark all as read"}</span>
    </button>
  )
}
