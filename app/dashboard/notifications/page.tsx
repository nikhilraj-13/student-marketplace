import { Suspense } from "react"
import { redirect } from "next/navigation"
import Link from "next/link"
import { getCurrentUser } from "@/lib/session"
import { getUserNotifications } from "@/lib/queries"
import { NotificationItem } from "@/components/NotificationItem"
import { MarkAllReadButton } from "@/components/MarkAllReadButton"
import { ArrowLeft, Bell, BellOff } from "lucide-react"

export const metadata = {
  title: "Notifications | CampusSwap",
  description: "Stay updated on replies, offers, and item activity.",
}

export default function NotificationsPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 w-full flex-1">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition mb-6"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to dashboard</span>
      </Link>

      <Suspense fallback={<NotificationsSkeleton />}>
        <NotificationsContent />
      </Suspense>
    </div>
  )
}

async function NotificationsContent() {
  const user = await getCurrentUser()

  if (!user) {
    redirect("/login?callbackUrl=/dashboard/notifications")
  }

  const notifications = await getUserNotifications(user.id)
  const hasUnread = notifications.some((n) => !n.read)

  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-100 text-slate-900 flex items-center justify-center">
            <Bell className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Notifications</h1>
            <p className="text-xs text-slate-500">
              Updates about your enquiries, buyer responses, and item activity.
            </p>
          </div>
        </div>

        {hasUnread && <MarkAllReadButton />}
      </div>

      {notifications.length === 0 ? (
        <div className="text-center py-12 text-slate-500">
          <BellOff className="w-10 h-10 text-slate-300 mx-auto mb-2" />
          <h3 className="font-semibold text-slate-900 text-sm">No notifications yet</h3>
          <p className="text-xs text-slate-500 mt-1">
            When another student enquiries about your item or responds to an offer, you&apos;ll see it here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <NotificationItem key={n.id} notification={n} />
          ))}
        </div>
      )}
    </div>
  )
}

function NotificationsSkeleton() {
  return (
    <div className="bg-white rounded-3xl border border-slate-200 p-8 space-y-4 animate-pulse">
      <div className="h-10 bg-slate-200 rounded-2xl" />
      <div className="space-y-3">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-16 bg-slate-100 rounded-2xl" />
        ))}
      </div>
    </div>
  )
}
