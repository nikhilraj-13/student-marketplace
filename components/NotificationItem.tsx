"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { markNotificationAsRead } from "@/actions/notifications"
import { timeAgo } from "@/lib/utils"
import { Bell, Check, ExternalLink } from "lucide-react"

interface NotificationItemProps {
  notification: {
    id: string
    text: string
    link: string
    read: boolean
    createdAt: Date | string
  }
}

export function NotificationItem({ notification }: NotificationItemProps) {
  const router = useRouter()
  const [read, setRead] = useState(notification.read)

  const handleMarkRead = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (read) return
    setRead(true)
    await markNotificationAsRead(notification.id)
    router.refresh()
  }

  return (
    <div
      className={`p-4 rounded-2xl border transition flex items-start justify-between gap-3 sm:gap-4 ${
        read
          ? "bg-white border-slate-200 text-slate-700"
          : "bg-amber-50/40 border-amber-200 text-slate-900 shadow-xs"
      }`}
    >
      <div className="flex items-start gap-3 min-w-0">
        <div
          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
            read ? "bg-slate-100 text-slate-400" : "bg-amber-400 text-slate-900"
          }`}
        >
          <Bell className="w-4 h-4" />
        </div>

        <div className="space-y-1 min-w-0">
          <p className="text-xs sm:text-sm font-medium leading-snug">{notification.text}</p>
          <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
            <span>{timeAgo(notification.createdAt)}</span>
            <span>•</span>
            <Link
              href={notification.link}
              onClick={() => {
                if (!read) {
                  setRead(true)
                  markNotificationAsRead(notification.id)
                }
              }}
              className="text-slate-900 hover:underline font-semibold inline-flex items-center gap-1 min-h-[30px]"
            >
              <span>View details</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </div>

      {!read && (
        <button
          type="button"
          onClick={handleMarkRead}
          className="shrink-0 min-w-[36px] min-h-[36px] p-1.5 text-xs text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition flex items-center justify-center cursor-pointer"
          title="Mark as read"
        >
          <Check className="w-4 h-4" />
        </button>
      )}
    </div>
  )
}
