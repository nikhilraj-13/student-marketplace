"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { formatPrice } from "@/lib/utils"
import { FavoriteButton } from "@/components/FavoriteButton"
import { StatusBadge } from "@/components/StatusBadge"
import { MessageCircle, BookOpen, Laptop, Armchair, PenTool, Package } from "lucide-react"

export interface ListingCardItem {
  id: string
  title: string
  description: string
  price: number | null
  category: string
  condition: string
  type: string
  status: string
  isActive?: boolean
  imageUrl: string | null
  createdAt: Date | string
  seller: {
    id: string
    name: string
    contactPreference?: string | null
  }
  isFavorited?: boolean
}

function getCategoryThumbnailIcon(cat: string) {
  switch (cat) {
    case "Books":
      return <BookOpen className="w-8 h-8 text-amber-600" />
    case "Electronics":
      return <Laptop className="w-8 h-8 text-blue-600" />
    case "Furniture":
      return <Armchair className="w-8 h-8 text-emerald-600" />
    case "Stationery":
      return <PenTool className="w-8 h-8 text-purple-600" />
    default:
      return <Package className="w-8 h-8 text-slate-600" />
  }
}

interface ListingCardProps {
  listing: ListingCardItem
}

export function ListingCard({ listing }: ListingCardProps) {
  const [imageError, setImageError] = useState(false)
  const isAvailable = listing.status === "Available" && listing.isActive !== false

  return (
    <div
      className={`group relative flex flex-col h-full bg-white rounded-2xl border border-slate-200/90 overflow-hidden hover:shadow-md hover:border-slate-300 transition-all ${
        !isAvailable ? "opacity-80" : ""
      }`}
    >
      {/* Image container */}
      <div className="relative aspect-[4/3] w-full bg-slate-100 overflow-hidden shrink-0">
        {listing.imageUrl && !imageError ? (
          <Image
            src={listing.imageUrl}
            alt={listing.title}
            fill
            unoptimized={listing.imageUrl.startsWith("data:") || listing.imageUrl.endsWith(".svg")}
            onError={() => setImageError(true)}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-slate-50 to-slate-100 text-slate-500 p-4">
            <div className="w-12 h-12 rounded-2xl bg-white shadow-2xs border border-slate-200/80 flex items-center justify-center mb-1.5">
              {getCategoryThumbnailIcon(listing.category)}
            </div>
            <span className="text-xs font-bold text-slate-800 tracking-tight">{listing.category}</span>
            <span className="text-[10px] text-slate-400 font-medium">Campus Item</span>
          </div>
        )}

        {/* Favorite button top right */}
        <div className="absolute top-2.5 right-2.5 z-10">
          <FavoriteButton
            listingId={listing.id}
            initialFavorited={listing.isFavorited}
            variant="icon"
          />
        </div>

        {/* Top left status badges */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 items-start z-10">
          {listing.status !== "Available" ? (
            <StatusBadge status={listing.status} />
          ) : listing.type !== "For Sale" ? (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-400 text-slate-900 shadow-xs">
              {listing.type}
            </span>
          ) : null}
        </div>
      </div>

      {/* Card Details */}
      <div className="flex flex-col flex-1 p-3.5 sm:p-4 justify-between">
        <div>
          {/* Category & Condition tags */}
          <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-semibold text-slate-500 mb-1.5 sm:mb-2">
            <span className="bg-slate-100 px-2 py-0.5 rounded-md text-slate-700 truncate max-w-[90px] sm:max-w-none">
              {listing.category}
            </span>
            <span>•</span>
            <span className="text-slate-500 truncate">{listing.condition}</span>
          </div>

          {/* Title with strictly aligned 2-line height */}
          <Link
            href={`/listings/${listing.id}`}
            className="font-semibold text-slate-900 text-xs sm:text-sm leading-snug line-clamp-2 h-9 sm:h-10 hover:text-amber-600 transition block"
            title={listing.title}
          >
            {listing.title}
          </Link>
        </div>

        {/* Price & Seller Info footer pinned to bottom */}
        <div className="mt-auto pt-3 border-t border-slate-100 space-y-2">
          {/* Price */}
          <div
            className={`font-black text-sm sm:text-base md:text-lg tracking-tight ${
              listing.type === "Free"
                ? "text-emerald-600"
                : listing.type === "Exchange"
                ? "text-indigo-600"
                : "text-slate-900"
            }`}
          >
            {formatPrice(listing.price, listing.type)}
          </div>

          {/* Seller line */}
          <div className="flex items-center justify-between text-[11px] sm:text-xs text-slate-500 pt-0.5">
            <Link
              href={`/sellers/${listing.seller.id}`}
              className="hover:text-slate-900 font-medium truncate max-w-[80px] sm:max-w-[130px]"
            >
              {listing.seller.name}
            </Link>
            {listing.seller.contactPreference && (
              <span className="flex items-center gap-1 text-[10px] sm:text-[11px] text-slate-400 truncate ml-1">
                <MessageCircle className="w-3 h-3 shrink-0" />
                <span className="truncate max-w-[80px] sm:max-w-none">
                  {listing.seller.contactPreference}
                </span>
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
