import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

// Utility to merge Tailwind classes cleanly
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Format price with item type support (Free, Exchange, or Currency)
export function formatPrice(price: number | null | undefined, type: string = "For Sale"): string {
  if (type === "Free") {
    return "Free"
  }
  if (type === "Exchange") {
    return "Exchange"
  }
  if (price === null || price === undefined) {
    return "₹0"
  }
  return `₹${price.toLocaleString("en-IN")}`
}

// Format a date into a clean human-readable date
export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date
  return d.toLocaleDateString("en-IN", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

// Validate 24-character hex MongoDB ObjectId strings before querying Prisma
export function isValidObjectId(id: string | null | undefined): id is string {
  return typeof id === "string" && /^[0-9a-fA-F]{24}$/.test(id)
}

// Convert timestamp into friendly relative time (e.g. "2 hours ago")
export function timeAgo(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date
  const now = new Date()
  const seconds = Math.floor((now.getTime() - d.getTime()) / 1000)

  if (seconds < 60) return "just now"
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days}d ago`
  return formatDate(d)
}
