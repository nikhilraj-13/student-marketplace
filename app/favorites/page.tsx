import { Suspense } from "react"
import { redirect } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { getCurrentUser } from "@/lib/session"
import { getUserFavorites } from "@/lib/queries"
import { ListingCard } from "@/components/ListingCard"
import { FavoriteRemoveButton } from "@/components/FavoriteRemoveButton"
import { formatPrice } from "@/lib/utils"
import { Heart, Tag, AlertCircle, ShoppingBag } from "lucide-react"

export const metadata = {
  title: "Saved Items | CampusSwap",
  description: "Your saved marketplace favorites and bookmarks.",
}

export default function FavoritesPage() {
  return (
    <div className="max-w-7xl 2xl:max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 w-full flex-1">
      <div className="flex items-center gap-2.5 mb-8">
        <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center">
          <Heart className="w-5 h-5 fill-rose-500" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Saved Items</h1>
          <p className="text-xs text-slate-500">Items you have bookmarked for later</p>
        </div>
      </div>

      <Suspense fallback={<FavoritesSkeleton />}>
        <FavoritesContent />
      </Suspense>
    </div>
  )
}

async function FavoritesContent() {
  const user = await getCurrentUser()

  if (!user) {
    redirect("/login?callbackUrl=/favorites")
  }

  const favorites = await getUserFavorites(user.id)

  if (favorites.length === 0) {
    return (
      <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-12 text-center max-w-md mx-auto my-8">
        <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-400 flex items-center justify-center mx-auto mb-4">
          <Heart className="w-7 h-7" />
        </div>
        <h3 className="text-base font-bold text-slate-900">No saved items yet</h3>
        <p className="text-xs text-slate-500 mt-1 mb-6">
          Click the heart icon on any product card while browsing to save items you are interested in.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl transition shadow-sm min-h-[40px]"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Browse marketplace</span>
        </Link>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5 gap-3.5 sm:gap-5 lg:gap-6">
      {favorites.map((fav) => {
        // Case 1: Listing was deleted from database
        if (!fav.listing) {
          return (
            <div
              key={fav.favoriteId}
              className="bg-slate-50 rounded-2xl border border-slate-200 p-5 flex flex-col justify-between opacity-80"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-xs text-rose-600 font-semibold">
                  <AlertCircle className="w-4 h-4" />
                  <span>No longer available</span>
                </div>
                <p className="text-xs text-slate-600 font-medium">
                  {fav.savedTitle
                    ? `"${fav.savedTitle}" has been deleted by the seller.`
                    : "This listing has been deleted by the seller."}
                </p>
              </div>
              <div className="pt-4 mt-4 border-t border-slate-200">
                <FavoriteRemoveButton favoriteId={fav.favoriteId} />
              </div>
            </div>
          )
        }

        const listing = fav.listing
        const isUnavailable = !listing.isActive || listing.status !== "Available"

        // Case 2: Listing is sold, reserved, or deactivated
        if (isUnavailable) {
          let reasonText = "No longer available"
          if (listing.status === "Sold") reasonText = "No longer available • Sold"
          else if (listing.status === "Reserved") reasonText = "No longer available • Reserved"
          else if (!listing.isActive) reasonText = "No longer available • Deactivated"

          return (
            <div
              key={fav.favoriteId}
              className="group relative flex flex-col h-full bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-2xs opacity-80"
            >
              <div className="relative aspect-[4/3] w-full bg-slate-100 overflow-hidden">
                {listing.imageUrl ? (
                  <Image
                    src={listing.imageUrl}
                    alt={listing.title}
                    fill
                    unoptimized={listing.imageUrl.startsWith("data:") || listing.imageUrl.endsWith(".svg")}
                    className="object-cover grayscale"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400">
                    <Tag className="w-8 h-8" />
                  </div>
                )}
                <div className="absolute inset-0 bg-slate-900/40 flex items-center justify-center p-3 text-center">
                  <span className="text-white text-xs font-bold px-2.5 py-1 rounded-full bg-slate-900/80 backdrop-blur-xs">
                    {reasonText}
                  </span>
                </div>
              </div>

              <div className="flex flex-col flex-1 p-3.5 sm:p-4 justify-between">
                <div>
                  <h4 className="font-semibold text-slate-800 text-xs sm:text-sm line-clamp-1">
                    {listing.title}
                  </h4>
                  <div className="text-xs font-bold text-slate-500 mt-1">
                    {formatPrice(listing.price, listing.type)}
                  </div>
                </div>

                <div className="pt-3 mt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <FavoriteRemoveButton favoriteId={fav.favoriteId} />
                  <Link
                    href={`/listings/${listing.id}`}
                    className="text-xs font-semibold text-slate-600 hover:text-slate-900 transition"
                  >
                    View &rarr;
                  </Link>
                </div>
              </div>
            </div>
          )
        }

        // Case 3: Standard active listing
        return (
          <ListingCard
            key={fav.favoriteId}
            listing={{
              ...listing,
              isFavorited: true,
            }}
          />
        )
      })}
    </div>
  )
}

function FavoritesSkeleton() {
  return (
    <div className="grid grid-cols-1 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5 gap-3.5 sm:gap-5 lg:gap-6 animate-pulse">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="aspect-[3/4] bg-slate-200 rounded-2xl" />
      ))}
    </div>
  )
}
