"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { removeFavoriteById } from "@/actions/favorites"
import { Trash2 } from "lucide-react"

export function FavoriteRemoveButton({ favoriteId }: { favoriteId: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const handleRemove = async () => {
    if (loading) return
    setLoading(true)
    await removeFavoriteById(favoriteId)
    router.refresh()
    setLoading(false)
  }

  return (
    <button
      type="button"
      onClick={handleRemove}
      disabled={loading}
      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-xl transition cursor-pointer"
    >
      <Trash2 className="w-3.5 h-3.5" />
      <span>{loading ? "Removing..." : "Remove from saved"}</span>
    </button>
  )
}
