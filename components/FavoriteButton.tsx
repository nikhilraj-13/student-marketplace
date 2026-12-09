"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toggleFavorite } from "@/actions/favorites"
import { Heart } from "lucide-react"
import { cn } from "@/lib/utils"

interface FavoriteButtonProps {
  listingId: string
  initialFavorited?: boolean
  variant?: "icon" | "button"
  className?: string
}

export function FavoriteButton({
  listingId,
  initialFavorited = false,
  variant = "icon",
  className,
}: FavoriteButtonProps) {
  const router = useRouter()
  const [favorited, setFavorited] = useState(initialFavorited)
  const [loading, setLoading] = useState(false)

  const handleToggle = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    if (loading) return
    setLoading(true)

    // Optimistic toggle
    const nextState = !favorited
    setFavorited(nextState)

    const result = await toggleFavorite(listingId)

    if (!result.success) {
      // Revert if error
      setFavorited(!nextState)
      if (result.error?.includes("log in")) {
        router.push("/login")
      }
    } else if (result.favorited !== undefined) {
      setFavorited(result.favorited)
      router.refresh()
    }

    setLoading(false)
  }

  if (variant === "button") {
    return (
      <button
        type="button"
        onClick={handleToggle}
        disabled={loading}
        className={cn(
          "inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border text-sm font-semibold transition cursor-pointer shadow-sm",
          favorited
            ? "bg-rose-50 border-rose-200 text-rose-600 hover:bg-rose-100"
            : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900",
          className
        )}
      >
        <Heart
          className={cn(
            "w-4 h-4 transition-transform active:scale-125",
            favorited ? "fill-rose-500 text-rose-500" : "text-slate-400"
          )}
        />
        <span>{favorited ? "Saved to favorites" : "Save to favorites"}</span>
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={loading}
      aria-label={favorited ? "Remove from favorites" : "Add to favorites"}
      className={cn(
        "w-9 h-9 rounded-full backdrop-blur-md bg-white/90 hover:bg-white text-slate-700 hover:text-rose-500 transition shadow-sm cursor-pointer flex items-center justify-center",
        className
      )}
    >
      <Heart
        className={cn(
          "w-4 h-4 transition-transform active:scale-125",
          favorited ? "fill-rose-500 text-rose-500" : "text-slate-600"
        )}
      />
    </button>
  )
}
