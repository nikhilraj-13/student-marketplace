import Link from "next/link"
import { ListingCard, type ListingCardItem } from "@/components/ListingCard"
import { SearchX } from "lucide-react"

interface ListingGridProps {
  listings: ListingCardItem[]
  emptyMessage?: string
  clearHref?: string
}

export function ListingGrid({
  listings,
  emptyMessage = "No listings found matching your search or filters.",
  clearHref = "/",
}: ListingGridProps) {
  if (listings.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-16 px-4 bg-white rounded-2xl border border-dashed border-slate-300">
        <div className="w-14 h-14 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center mb-3">
          <SearchX className="w-7 h-7" />
        </div>
        <h3 className="text-base font-semibold text-slate-900">No items available</h3>
        <p className="text-sm text-slate-500 max-w-sm mt-1">{emptyMessage}</p>
        <Link
          href={clearHref}
          className="mt-4 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition"
        >
          Clear filters
        </Link>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5 gap-3.5 sm:gap-5 lg:gap-6">
      {listings.map((item) => (
        <ListingCard key={item.id} listing={item} />
      ))}
    </div>
  )
}
