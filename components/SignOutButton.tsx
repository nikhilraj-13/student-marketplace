"use client"

import { signOut } from "next-auth/react"
import { LogOut } from "lucide-react"

export function SignOutButton({ className = "" }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/login" })}
      className={`inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-red-600 transition cursor-pointer min-h-[38px] px-2.5 py-1.5 rounded-lg hover:bg-red-50 ${className}`}
      title="Log out"
    >
      <LogOut className="w-3.5 h-3.5" />
      <span className="hidden sm:inline">Log out</span>
    </button>
  )
}
