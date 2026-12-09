import { Suspense } from "react"
import { notFound } from "next/navigation"
import Link from "next/link"
import { getSellerWithListings } from "@/lib/queries"
import { ListingCard } from "@/components/ListingCard"
import { formatDate } from "@/lib/utils"
import {
  ArrowLeft,
  Mail,
  Phone,
  MessageCircle,
  Calendar,
  ShoppingBag,
  History,
} from "lucide-react"

interface SellerProfilePageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: SellerProfilePageProps) {
  const { id } = await params
  const data = await getSellerWithListings(id)
  if (!data) return { title: "Seller Not Found | CampusSwap" }
  return {
    title: `${data.seller.name}'s Profile | CampusSwap`,
    description: `Marketplace listings by ${data.seller.name} on CampusSwap.`,
  }
}

export default function SellerProfilePage({ params }: SellerProfilePageProps) {
  return (
    <div className="max-w-7xl 2xl:max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 w-full flex-1">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition mb-6 min-h-[36px]"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to marketplace</span>
      </Link>

      <Suspense fallback={<SellerProfileSkeleton />}>
        <SellerProfileContent params={params} />
      </Suspense>
    </div>
  )
}

async function SellerProfileContent({ params }: SellerProfilePageProps) {
  const { id } = await params
  const data = await getSellerWithListings(id)

  if (!data) {
    notFound()
  }

  const { seller, activeListings, historyListings, isSelf } = data

  return (
    <div className="space-y-10">
      {/* Seller Header Profile Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <div className="w-16 h-16 rounded-3xl bg-amber-400 text-slate-900 font-black text-2xl flex items-center justify-center shadow-xs shrink-0">
            {seller.name.slice(0, 2).toUpperCase()}
          </div>

          <div className="flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{seller.name}</h1>
              {isSelf && (
                <Link
                  href="/dashboard"
                  className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-900 text-white hover:bg-slate-800 transition"
                >
                  Manage in Dashboard
                </Link>
              )}
            </div>

            {seller.bio && (
              <p className="text-sm text-slate-600 max-w-2xl leading-relaxed">{seller.bio}</p>
            )}

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-600">
              {seller.contactPreference && (
                <div className="flex items-center gap-1.5">
                  <MessageCircle className="w-4 h-4 text-slate-400" />
                  <span>Contact: {seller.contactPreference}</span>
                </div>
              )}
              {seller.contactPreference === "email" && seller.email && (
                <div className="flex items-center gap-1.5">
                  <Mail className="w-4 h-4 text-slate-400" />
                  <span>{seller.email}</span>
                </div>
              )}
              {seller.contactPreference === "phone" && seller.phone && (
                <div className="flex items-center gap-1.5">
                  <Phone className="w-4 h-4 text-slate-400" />
                  <span>{seller.phone}</span>
                </div>
              )}
              <div className="flex items-center gap-1.5 text-slate-400">
                <Calendar className="w-4 h-4 text-slate-400" />
                <span>Joined {formatDate(seller.createdAt)}</span>
              </div>
            </div>
          </div>

          {/* Counts overview */}
          <div className="flex items-center gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 sm:border-l border-slate-100 sm:pl-6 w-full sm:w-auto">
            <div className="text-center px-2">
              <span className="block text-xl font-extrabold text-slate-900">
                {activeListings.length}
              </span>
              <span className="text-[11px] text-slate-500 font-medium">Active</span>
            </div>
            <div className="h-8 w-px bg-slate-200" />
            <div className="text-center px-2">
              <span className="block text-xl font-extrabold text-slate-900">
                {historyListings.length}
              </span>
              <span className="text-[11px] text-slate-500 font-medium">Past Items</span>
            </div>
          </div>
        </div>
      </div>

      {/* Active Listings Section */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <ShoppingBag className="w-4 h-4 text-slate-700" />
          <h2 className="text-lg font-bold text-slate-900">
            Active Listings ({activeListings.length})
          </h2>
        </div>

        {activeListings.length === 0 ? (
          <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-8 text-center text-xs text-slate-500">
            This seller does not currently have any active items available.
          </div>
        ) : (
          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5 gap-3.5 sm:gap-5 lg:gap-6">
            {activeListings.map((item) => (
              <ListingCard key={item.id} listing={item} />
            ))}
          </div>
        )}
      </div>

      {/* Listing History Section (Sold or Inactive) */}
      {historyListings.length > 0 && (
        <div className="pt-6 border-t border-slate-200">
          <div className="flex items-center gap-2 mb-4">
            <History className="w-4 h-4 text-slate-400" />
            <h2 className="text-base font-bold text-slate-700">
              Listing History ({historyListings.length})
            </h2>
          </div>

          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5 gap-3.5 sm:gap-5 lg:gap-6">
            {historyListings.map((item) => (
              <ListingCard key={item.id} listing={item} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function SellerProfileSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-36 bg-slate-200 rounded-3xl" />
      <div className="grid grid-cols-1 min-[420px]:grid-cols-2 md:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="aspect-[3/4] bg-slate-200 rounded-2xl" />
        ))}
      </div>
    </div>
  )
}
