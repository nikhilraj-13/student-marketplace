"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  deleteListing,
  toggleListingActive,
  updateListingStatus,
} from "@/actions/listings"
import { CheckCircle2, Edit, Eye, EyeOff, Trash2 } from "lucide-react"

interface DashboardQuickActionsProps {
  listingId: string
  status: string
  isActive: boolean
}

export function DashboardQuickActions({
  listingId,
  status,
  isActive,
}: DashboardQuickActionsProps) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  const handleMarkSold = async () => {
    if (busy || status === "Sold") return
    setBusy(true)
    setError("")
    const res = await updateListingStatus(listingId, "Sold")
    if (res.success) {
      router.refresh()
    } else {
      setError(res.error || "Could not mark item as sold.")
    }
    setBusy(false)
  }

  const handleToggleActive = async () => {
    if (busy) return
    setBusy(true)
    setError("")
    const res = await toggleListingActive(listingId)
    if (res.success) {
      router.refresh()
    } else {
      setError(res.error || "Could not update visibility.")
    }
    setBusy(false)
  }

  const handleDelete = async () => {
    if (busy) return
    if (!confirm("Delete this listing permanently? Saved favorites will show 'No longer available'.")) {
      return
    }
    setBusy(true)
    setError("")
    const res = await deleteListing(listingId)
    if (res.success) {
      router.refresh()
    } else {
      setError(res.error || "Could not delete listing.")
    }
    setBusy(false)
  }

  return (
    <div className="space-y-1.5">
      <div className="flex flex-wrap items-center gap-1.5">
        <Link
          href={`/listings/${listingId}/edit`}
          className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[36px] bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl transition"
        >
          <Edit className="w-3.5 h-3.5" />
          <span>Edit</span>
        </Link>

        {status !== "Sold" && (
          <button
            type="button"
            onClick={handleMarkSold}
            disabled={busy}
            className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[36px] bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-semibold rounded-xl transition cursor-pointer disabled:opacity-60"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Mark sold</span>
          </button>
        )}

        <button
          type="button"
          onClick={handleToggleActive}
          disabled={busy}
          className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[36px] bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition cursor-pointer disabled:opacity-60"
        >
          {isActive ? (
            <>
              <EyeOff className="w-3.5 h-3.5" />
              <span>Deactivate</span>
            </>
          ) : (
            <>
              <Eye className="w-3.5 h-3.5" />
              <span>Reactivate</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleDelete}
          disabled={busy}
          className="inline-flex items-center gap-1 px-3 py-1.5 min-h-[36px] bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-semibold rounded-xl transition cursor-pointer disabled:opacity-60"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Delete</span>
        </button>
      </div>

      {error && <p className="text-[11px] text-rose-600 font-medium">{error}</p>}
    </div>
  )
}
