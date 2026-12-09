import Link from "next/link"
import { connection } from "next/server"
import { auth } from "@/lib/auth"
import {
  getRecentNotifications,
  getUnreadNotificationsCount,
} from "@/lib/queries"
import { SignOutButton } from "@/components/SignOutButton"
import { NotificationBell } from "@/components/NotificationBell"
import {
  Bell,
  Heart,
  LayoutDashboard,
  Plus,
  ShoppingBag,
  LogIn,
} from "lucide-react"

export async function Header() {
  await connection()
  const session = await auth()
  const user = session?.user

  const [unreadCount, recentNotifications] = user?.id
    ? await Promise.all([
        getUnreadNotificationsCount(user.id),
        getRecentNotifications(user.id, 6),
      ])
    : [0, []]
  const initials = (user?.name || user?.email || "CS").slice(0, 2).toUpperCase()

  return (
    <>
      {/* Top Navbar for all screens */}
      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-sm border-b border-slate-200 shadow-2xs">
        <div className="max-w-7xl 2xl:max-w-screen-2xl mx-auto px-3.5 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 sm:gap-4">
          {/* Brand / Logo */}
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-9 h-9 rounded-xl bg-slate-900 text-amber-400 font-black flex items-center justify-center text-base tracking-tighter group-hover:scale-105 transition-transform shadow-xs">
              CS
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-base sm:text-lg text-slate-900 leading-tight tracking-tight">
                Campus<span className="text-amber-500">Swap</span>
              </span>
              <span className="text-[10px] text-slate-500 font-medium tracking-wide hidden min-[360px]:inline">
                Student Marketplace
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <Link
              href="/"
              className="flex items-center gap-1.5 hover:text-slate-900 transition py-1"
            >
              <ShoppingBag className="w-4 h-4 text-slate-400" />
              <span>Browse</span>
            </Link>
            <Link
              href="/favorites"
              className="flex items-center gap-1.5 hover:text-slate-900 transition py-1"
            >
              <Heart className="w-4 h-4 text-slate-400" />
              <span>Saved</span>
            </Link>
            {user && (
              <Link
                href="/dashboard"
                className="flex items-center gap-1.5 hover:text-slate-900 transition py-1"
              >
                <LayoutDashboard className="w-4 h-4 text-slate-400" />
                <span>Dashboard</span>
              </Link>
            )}
          </nav>

          {/* Right side controls */}
          <div className="flex items-center gap-1.5 sm:gap-3">
            {user ? (
              <>
                {/* Notification Bell Dropdown */}
                <NotificationBell
                  unreadCount={unreadCount}
                  notifications={recentNotifications}
                />

                {/* Sell CTA (Desktop & Tablet) */}
                <Link
                  href="/sell"
                  className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 bg-amber-400 hover:bg-amber-500 text-slate-900 font-bold text-xs sm:text-sm rounded-xl shadow-xs transition min-h-[40px]"
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  <span>Sell item</span>
                </Link>

                {/* Logged-in User Badge & Log Out */}
                <div className="flex items-center gap-1.5 sm:gap-2.5 sm:pl-2.5 sm:border-l sm:border-slate-200">
                  <Link
                    href={`/sellers/${user.id}`}
                    className="flex items-center gap-2 px-2 py-1 rounded-xl hover:bg-slate-100 transition max-w-[140px] sm:max-w-[190px]"
                    title="View your public seller profile"
                  >
                    <div className="w-8 h-8 rounded-full bg-amber-400 text-slate-900 font-extrabold text-xs flex items-center justify-center shrink-0">
                      {initials}
                    </div>
                    <div className="flex flex-col text-left min-w-0">
                      <span className="text-xs font-semibold text-slate-900 leading-tight truncate">
                        {user.name || "Student"}
                      </span>
                      {user.email && (
                        <span className="text-[10px] text-slate-500 leading-tight truncate hidden sm:block">
                          {user.email}
                        </span>
                      )}
                    </div>
                  </Link>
                  <SignOutButton />
                </div>
              </>
            ) : (
              <div className="flex items-center gap-1.5 sm:gap-2">
                <Link
                  href="/login"
                  className="text-xs sm:text-sm font-medium text-slate-700 hover:text-slate-900 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-lg hover:bg-slate-100 transition min-h-[36px] flex items-center justify-center"
                >
                  Log in
                </Link>
                <Link
                  href="/register"
                  className="text-xs sm:text-sm font-semibold bg-slate-900 text-white hover:bg-slate-800 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl shadow-xs transition min-h-[36px] flex items-center justify-center"
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar (Visible only on < md screens) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 px-2 sm:px-4 py-1.5 flex items-center justify-around shadow-lg">
        <Link
          href="/"
          className="flex flex-col items-center gap-0.5 py-1 px-2.5 text-slate-600 hover:text-slate-900 transition min-w-[44px] min-h-[44px] justify-center"
        >
          <ShoppingBag className="w-5 h-5" />
          <span className="text-[10px] font-medium">Browse</span>
        </Link>

        <Link
          href="/favorites"
          className="flex flex-col items-center gap-0.5 py-1 px-2.5 text-slate-600 hover:text-slate-900 transition min-w-[44px] min-h-[44px] justify-center"
        >
          <Heart className="w-5 h-5" />
          <span className="text-[10px] font-medium">Saved</span>
        </Link>

        <Link
          href="/sell"
          className="flex flex-col items-center -mt-4 group min-w-[48px]"
        >
          <div className="w-12 h-12 rounded-full bg-amber-400 group-hover:bg-amber-500 text-slate-900 font-bold flex items-center justify-center shadow-md transition-transform group-hover:scale-105 border-2 border-white">
            <Plus className="w-6 h-6 stroke-[2.5]" />
          </div>
          <span className="text-[10px] font-bold text-slate-900 mt-0.5">Sell</span>
        </Link>

        <Link
          href={user ? "/dashboard" : "/login?callbackUrl=/dashboard"}
          className="flex flex-col items-center gap-0.5 py-1 px-2.5 text-slate-600 hover:text-slate-900 transition min-w-[44px] min-h-[44px] justify-center"
        >
          <LayoutDashboard className="w-5 h-5" />
          <span className="text-[10px] font-medium">Dashboard</span>
        </Link>

        {user ? (
          <Link
            href="/dashboard/notifications"
            className="relative flex flex-col items-center gap-0.5 py-1 px-2.5 text-slate-600 hover:text-slate-900 transition min-w-[44px] min-h-[44px] justify-center"
          >
            <div className="relative">
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex items-center justify-center min-w-[14px] h-[14px] px-0.5 text-[8px] font-bold text-white bg-red-500 rounded-full">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </div>
            <span className="text-[10px] font-medium">Alerts</span>
          </Link>
        ) : (
          <Link
            href="/login"
            className="flex flex-col items-center gap-0.5 py-1 px-2.5 text-slate-600 hover:text-slate-900 transition min-w-[44px] min-h-[44px] justify-center"
          >
            <LogIn className="w-5 h-5" />
            <span className="text-[10px] font-medium">Log in</span>
          </Link>
        )}
      </nav>
    </>
  )
}
