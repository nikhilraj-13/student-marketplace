import { Suspense } from "react"
import { notFound } from "next/navigation"
import Link from "next/link"
import { getListingDetails, getSimilarListings } from "@/lib/queries"
import { formatPrice, formatDate, timeAgo } from "@/lib/utils"
import { StatusBadge } from "@/components/StatusBadge"
import { ImageGallery } from "@/components/ImageGallery"
import { FavoriteButton } from "@/components/FavoriteButton"
import { EnquiryForm } from "@/components/EnquiryForm"
import { OwnerControls } from "@/components/OwnerControls"
import { ListingCard } from "@/components/ListingCard"
import { WithdrawEnquiryButton } from "@/components/WithdrawEnquiryButton"
import { ShareListingButton } from "@/components/ShareListingButton"
import {
  ArrowLeft,
  Calendar,
  Mail,
  Phone,
  MessageCircle,
  Clock,
} from "lucide-react"

interface ListingDetailPageProps {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: ListingDetailPageProps) {
  const { id } = await params
  const listing = await getListingDetails(id)
  if (!listing) return { title: "Item Not Found | CampusSwap" }
  return {
    title: `${listing.title} | CampusSwap`,
    description: listing.description,
  }
}

export default function ListingDetailPage({ params }: ListingDetailPageProps) {
  return (
    <div className="max-w-7xl 2xl:max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 w-full flex-1">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition mb-6 min-h-[36px]"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to marketplace</span>
      </Link>

      <Suspense fallback={<ListingDetailSkeleton />}>
        <ListingDetailContent params={params} />
      </Suspense>
    </div>
  )
}

async function ListingDetailContent({ params }: ListingDetailPageProps) {
  const { id } = await params
  const listing = await getListingDetails(id)

  if (!listing) {
    notFound()
  }

  // Similar listings: same category, closest price, still available, excluding current item
  const similarListings = await getSimilarListings(listing.category, listing.id, listing.price)

  const isClosed = !listing.isActive || listing.status === "Sold"

  return (
    <div className="space-y-12">
      {/* Main product showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Product Media Gallery & Description */}
        <div className="lg:col-span-7 space-y-6">
          <ImageGallery
            images={listing.images}
            title={listing.title}
            category={listing.category}
            status={listing.status}
            type={listing.type}
            isActive={listing.isActive}
          />

          {/* Description section */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
            <h2 className="text-base sm:text-lg font-bold text-slate-900 mb-3">Item Description</h2>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
              {listing.description}
            </p>

            <div className="mt-6 pt-6 border-t border-slate-100 flex flex-wrap items-center gap-4 text-xs text-slate-500">
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-slate-400" />
                <span>Listed {timeAgo(listing.createdAt)}</span>
              </span>
              <span>•</span>
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-slate-400" />
                <span>{formatDate(listing.createdAt)}</span>
              </span>
            </div>
          </div>

          {/* Buyer's own earlier enquiries history on this item */}
          {listing.buyerEnquiries.length > 0 && (
            <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs">
              <h3 className="text-sm sm:text-base font-bold text-slate-900 mb-1 flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-amber-500" />
                <span>Your earlier enquiries on this item</span>
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                History of messages you submitted to the seller for this listing.
              </p>

              <div className="space-y-3">
                {listing.buyerEnquiries.map((enq) => (
                  <div
                    key={enq.id}
                    className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <StatusBadge status={enq.status} />
                        {enq.offerPrice && (
                          <span className="font-semibold text-slate-900">
                            Offered ₹{enq.offerPrice}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-slate-400 text-[11px]">{timeAgo(enq.createdAt)}</span>
                        {enq.status === "Pending" && (
                          <WithdrawEnquiryButton enquiryId={enq.id} />
                        )}
                      </div>
                    </div>

                    <p className="text-slate-700 bg-white p-2.5 rounded-xl border border-slate-100 leading-relaxed">
                      &ldquo;{enq.message}&rdquo;
                    </p>

                    {enq.reply && (
                      <div className="pl-3 border-l-2 border-amber-400 pt-1 text-slate-800 leading-relaxed">
                        <span className="font-semibold text-slate-900">Seller reply:</span> &ldquo;
                        {enq.reply}&rdquo;
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Pricing, Actions, Seller profile */}
        <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-20">
          {/* Main Card */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-5">
            {/* Category & Condition tags */}
            <div className="flex items-center gap-2 text-xs font-semibold">
              <span className="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg">
                {listing.category}
              </span>
              <span className="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-lg">
                Condition: {listing.condition}
              </span>
            </div>

            {/* Title */}
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
              {listing.title}
            </h1>

            {/* Price display */}
            <div className="flex items-baseline gap-3">
              <span className="text-3xl sm:text-4xl font-black text-slate-900">
                {formatPrice(listing.price, listing.type)}
              </span>
              {listing.type === "For Sale" && (
                <span className="text-xs text-slate-500 font-medium">negotiable with seller</span>
              )}
            </div>

            {/* Favorite & Share QR buttons */}
            <div className="pt-2 flex flex-col min-[380px]:flex-row gap-2.5">
              <FavoriteButton
                listingId={listing.id}
                initialFavorited={listing.isFavorited}
                variant="button"
                className="flex-1"
              />
              <ShareListingButton
                listingId={listing.id}
                listingTitle={listing.title}
              />
            </div>

            {/* Seller Info box */}
            <div className="pt-5 border-t border-slate-100">
              <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                Seller Information
              </h3>
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-2xl bg-amber-400 text-slate-900 font-bold flex items-center justify-center text-sm shadow-xs shrink-0">
                  {listing.seller.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/sellers/${listing.seller.id}`}
                    className="font-bold text-slate-900 text-sm hover:underline truncate block"
                  >
                    {listing.seller.name}
                  </Link>

                  {listing.seller.bio && (
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                      {listing.seller.bio}
                    </p>
                  )}

                  {listing.seller.contactPreference && (
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1 truncate">
                      <MessageCircle className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                      <span className="truncate">Prefers: {listing.seller.contactPreference}</span>
                    </div>
                  )}

                  {listing.seller.contactPreference === "email" && listing.seller.email && (
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5 truncate">
                      <Mail className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                      <span className="truncate">{listing.seller.email}</span>
                    </div>
                  )}

                  {listing.seller.contactPreference === "phone" && listing.seller.phone && (
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-0.5 truncate">
                      <Phone className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                      <span className="truncate">{listing.seller.phone}</span>
                    </div>
                  )}
                </div>
              </div>

              <Link
                href={`/sellers/${listing.seller.id}`}
                className="mt-4 w-full text-center text-xs font-semibold text-slate-700 bg-slate-50 hover:bg-slate-100 py-2.5 rounded-xl transition min-h-[40px] inline-flex items-center justify-center"
              >
                View seller&apos;s other listings &rarr;
              </Link>
            </div>
          </div>

          {/* Action Area: Owner Controls vs Closed State vs Enquiry Form */}
          {listing.isOwner ? (
            <OwnerControls
              listingId={listing.id}
              currentStatus={listing.status}
              isActive={listing.isActive}
            />
          ) : isClosed ? (
            <div className="bg-slate-100 border border-slate-200 rounded-3xl p-6 text-center text-slate-600">
              <h3 className="font-bold text-slate-900 text-sm">Listing Closed</h3>
              <p className="text-xs text-slate-500 mt-1">
                This item is marked as {listing.status.toLowerCase()} and is no longer accepting enquiries.
              </p>
            </div>
          ) : (
            <EnquiryForm
              listingId={listing.id}
              listingTitle={listing.title}
              listingType={listing.type}
              isLoggedIn={Boolean(listing.currentUserId)}
            />
          )}
        </div>
      </div>

      {/* Similar Listings */}
      {similarListings.length > 0 && (
        <div className="pt-8 border-t border-slate-200">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Similar items in {listing.category}</h2>
              <p className="text-xs text-slate-500">More items available from other students</p>
            </div>
          </div>
          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-5">
            {similarListings.map((item) => (
              <ListingCard key={item.id} listing={item} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function ListingDetailSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-pulse">
      <div className="lg:col-span-7 space-y-4">
        <div className="aspect-[4/3] bg-slate-200 rounded-3xl" />
        <div className="h-40 bg-slate-200 rounded-3xl" />
      </div>
      <div className="lg:col-span-5 space-y-6">
        <div className="h-96 bg-slate-200 rounded-3xl" />
      </div>
    </div>
  )
}
