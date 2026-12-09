"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from "@/actions/notifications"
import { timeAgo } from "@/lib/utils"
import { Bell, CheckCheck } from "lucide-react"

interface NotificationPreview {
  id: string
  text: string
  link: string
  read: boolean
  createdAt: Date | string
}

interface NotificationBellProps {
  unreadCount: number
  notifications: NotificationPreview[]
}

export function NotificationBell({
  unreadCount: initialUnreadCount,
  notifications: initialNotifications,
}: NotificationBellProps) {
  const router = useRouter()
  const containerRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [readIds, setReadIds] = useState<string[]>([])
  const [markedAll, setMarkedAll] = useState(false)
  const [busy, setBusy] = useState(false)

  const items = initialNotifications.map((n) => ({
    ...n,
    read: markedAll || n.read || readIds.includes(n.id),
  }))

  const unreadCount = markedAll
    ? 0
    : Math.max(
        0,
        initialUnreadCount -
          readIds.filter((id) => {
            const found = initialNotifications.find((n) => n.id === id)
            return found ? !found.read : true
          }).length
      )

  // Close popover when clicking outside or pressing Escape
  useEffect(() => {
    if (!open) return
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false)
    }
    document.addEventListener("mousedown", handlePointerDown)
    document.addEventListener("keydown", handleKeyDown)
    return () => {
      document.removeEventListener("mousedown", handlePointerDown)
      document.removeEventListener("keydown", handleKeyDown)
    }
  }, [open])

  const handleOpenItem = async (item: NotificationPreview) => {
    setOpen(false)
    if (!item.read) {
      setReadIds((prev) => (prev.includes(item.id) ? prev : [...prev, item.id]))
      await markNotificationAsRead(item.id)
      router.refresh()
    }
  }

  const handleMarkAll = async () => {
    if (busy || unreadCount === 0) return
    setBusy(true)
    setMarkedAll(true)
    await markAllNotificationsAsRead()
    router.refresh()
    setBusy(false)
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ""}`}
        aria-expanded={open}
        className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition min-w-[40px] min-h-[40px] flex items-center justify-center cursor-pointer"
        title="Notifications"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 flex items-center justify-center min-w-[18px] h-[18px] px-1 text-[10px] font-bold text-white bg-red-500 rounded-full">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl border border-slate-200 shadow-xl z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-slate-900">Notifications</span>
              {unreadCount > 0 && (
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                  {unreadCount} new
                </span>
              )}
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAll}
                disabled={busy}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Mark all read</span>
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
            {items.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">
                No notifications yet. Activity on your enquiries and offers will appear here.
              </div>
            ) : (
              items.map((item) => (
                <Link
                  key={item.id}
                  href={item.link}
                  onClick={() => handleOpenItem(item)}
                  className={`block px-4 py-3 hover:bg-slate-50 transition ${
                    !item.read ? "bg-amber-50/40" : "bg-white"
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <span
                      className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${
                        !item.read ? "bg-amber-500" : "bg-transparent"
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-slate-800 font-medium leading-snug">
                        {item.text}
                      </p>
                      <span className="text-[10px] text-slate-400 mt-1 block">
                        {timeAgo(item.createdAt)}
                      </span>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>

          <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 text-center">
            <Link
              href="/dashboard/notifications"
              onClick={() => setOpen(false)}
              className="text-xs font-semibold text-slate-700 hover:text-slate-900"
            >
              View all notifications &rarr;
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
