"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { updateListingStatus, toggleListingActive, deleteListing } from "@/actions/listings"
import { Edit, Eye, EyeOff, Trash2 } from "lucide-react"

interface OwnerControlsProps {
  listingId: string
  currentStatus: string
  isActive: boolean
}

export function OwnerControls({ listingId, currentStatus, isActive }: OwnerControlsProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [optimisticStatus, setOptimisticStatus] = useState<string | null>(null)
  const [optimisticActive, setOptimisticActive] = useState<boolean | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)

  const status = optimisticStatus ?? currentStatus
  const active = optimisticActive ?? isActive

  const handleStatusChange = async (newStatus: string) => {
    if (loading || newStatus === status) return
    setLoading(true)
    setFeedback(null)
    setOptimisticStatus(newStatus)
    const res = await updateListingStatus(listingId, newStatus)
    if (res.success) {
      router.refresh()
    } else {
      setOptimisticStatus(null)
      setFeedback(res.error || "Could not update listing status.")
    }
    setLoading(false)
  }

  const handleToggleActive = async () => {
    if (loading) return
    setLoading(true)
    setFeedback(null)
    const res = await toggleListingActive(listingId)
    if (res.success && res.isActive !== undefined) {
      setOptimisticActive(res.isActive)
      router.refresh()
    } else {
      setFeedback(res.error || "Could not update listing visibility.")
    }
    setLoading(false)
  }

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this listing? This action cannot be undone.")) {
      return
    }
    setLoading(true)
    setFeedback(null)
    const res = await deleteListing(listingId)
    if (res.success) {
      router.push("/dashboard")
      router.refresh()
    } else {
      setFeedback(res.error || "Could not delete listing.")
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <h3 className="text-sm font-bold text-slate-900">Manage your listing</h3>
        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
          Owner controls
        </span>
      </div>

      {feedback && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs p-2.5 rounded-xl">
          {feedback}
        </div>
      )}

      {/* Primary actions */}
      <div className="grid grid-cols-2 gap-2">
        <Link
          href={`/listings/${listingId}/edit`}
          className="flex items-center justify-center gap-1.5 min-h-[40px] py-2 px-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold transition"
        >
          <Edit className="w-3.5 h-3.5" />
          <span>Edit details</span>
        </Link>

        <button
          type="button"
          onClick={handleToggleActive}
          disabled={loading}
          className="flex items-center justify-center gap-1.5 min-h-[40px] py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition cursor-pointer"
        >
          {active ? (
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
      </div>

      {/* Change status buttons */}
      <div>
        <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
          Update status
        </label>
        <div className="grid grid-cols-3 gap-1.5">
          {(["Available", "Reserved", "Sold"] as const).map((st) => (
            <button
              key={st}
              type="button"
              disabled={loading}
              onClick={() => handleStatusChange(st)}
              className={`h-9 px-2 rounded-xl text-xs font-semibold transition border cursor-pointer flex items-center justify-center ${
                status === st
                  ? "bg-amber-400 border-amber-400 text-slate-900 shadow-xs"
                  : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Delete button */}
      <div className="pt-2 border-t border-slate-100">
        <button
          type="button"
          onClick={handleDelete}
          disabled={loading}
          className="w-full min-h-[38px] text-rose-600 hover:bg-rose-50 text-xs font-semibold rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Delete listing</span>
        </button>
      </div>
    </div>
  )
}
