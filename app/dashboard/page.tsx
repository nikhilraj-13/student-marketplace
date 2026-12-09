import { Suspense } from "react"
import { redirect } from "next/navigation"
import Link from "next/link"
import { getCurrentUser } from "@/lib/session"
import { getDashboardData, getUserEnquiries } from "@/lib/queries"
import { DashboardTabs } from "@/components/DashboardTabs"
import { LayoutDashboard, Plus, Bell, User } from "lucide-react"

export const metadata = {
  title: "Student Dashboard | CampusSwap",
  description: "Manage your campus listings, received enquiries, and sent offers.",
}

interface DashboardPageProps {
  searchParams: Promise<{ tab?: string; filter?: string }>
}

export default function DashboardPage({ searchParams }: DashboardPageProps) {
  return (
    <div className="max-w-7xl 2xl:max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 w-full flex-1">
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardContent searchParams={searchParams} />
      </Suspense>
    </div>
  )
}

async function DashboardContent({ searchParams }: DashboardPageProps) {
  const user = await getCurrentUser()

  if (!user) {
    redirect("/login?callbackUrl=/dashboard")
  }

  const params = await searchParams
  const [{ stats, listings }, { received, sent }] = await Promise.all([
    getDashboardData(user.id),
    getUserEnquiries(user.id),
  ])

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Welcome header & shortcuts */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-semibold mb-2">
            <LayoutDashboard className="w-3.5 h-3.5 text-slate-500" />
            <span>Marketplace Hub</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Hello, {user.name}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Track your listings, accept or reject offers, and monitor enquiries in one place.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={`/sellers/${user.id}`}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs sm:text-sm rounded-xl transition min-h-[40px]"
          >
            <User className="w-4 h-4 text-slate-600" />
            <span>Public Profile</span>
          </Link>
          <Link
            href="/dashboard/notifications"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-xs sm:text-sm rounded-xl transition min-h-[40px]"
          >
            <Bell className="w-4 h-4 text-slate-600" />
            <span>Notifications</span>
          </Link>
          <Link
            href="/sell"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-amber-400 hover:bg-amber-500 text-slate-900 font-bold text-xs sm:text-sm rounded-xl transition shadow-xs min-h-[40px]"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Post new item</span>
          </Link>
        </div>
      </div>

      <DashboardTabs
        key={`${params.tab || "listings"}-${params.filter || "all"}`}
        listings={listings}
        receivedEnquiries={received}
        sentEnquiries={sent}
        initialTab={params.tab}
        initialFilter={params.filter}
        stats={stats}
      />
    </div>
  )
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-32 bg-slate-200 rounded-3xl" />
      <div className="grid grid-cols-2 sm:grid-cols-6 gap-4">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-24 bg-slate-200 rounded-2xl" />
        ))}
      </div>
      <div className="h-80 bg-slate-200 rounded-3xl" />
    </div>
  )
}
