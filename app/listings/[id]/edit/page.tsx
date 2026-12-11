import { Suspense } from "react"
import { redirect, notFound } from "next/navigation"
import { getCurrentUser } from "@/lib/session"
import { prisma } from "@/lib/prisma"
import { isValidObjectId } from "@/lib/utils"
import { ListingForm } from "@/components/ListingForm"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

interface EditListingPageProps {
  params: Promise<{ id: string }>
}

export const metadata = {
  title: "Edit Listing | CampusSwap",
}

export default function EditListingPage({ params }: EditListingPageProps) {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-10 w-full">
      <Suspense fallback={<div className="h-48 bg-slate-50 rounded-xl animate-pulse" />}>
        <EditListingContent params={params} />
      </Suspense>
    </div>
  )
}

async function EditListingContent({ params }: EditListingPageProps) {
  const { id } = await params
  const user = await getCurrentUser()

  if (!user) {
    redirect(`/login?callbackUrl=/listings/${id}/edit`)
  }

  if (!isValidObjectId(id)) {
    notFound()
  }

  const listing = await prisma.listing.findUnique({
    where: { id },
    include: { images: { orderBy: { order: "asc" } } },
  })

  if (!listing) {
    notFound()
  }

  // Permission check: only the seller can edit
  if (listing.sellerId !== user.id) {
    redirect(`/listings/${id}`)
  }

  return (
    <>
      <Link
        href={`/listings/${id}`}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition mb-4 sm:mb-6 min-h-[40px]"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to listing</span>
      </Link>

      <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-8 lg:p-10 shadow-xs">
        <div className="border-b border-slate-100 pb-5 sm:pb-6 mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Edit listing</h1>
          <p className="text-sm text-slate-500 mt-1">
            Update your item details, price, or change its availability status.
          </p>
        </div>

        <ListingForm
          initialData={{
            id: listing.id,
            title: listing.title,
            description: listing.description,
            price: listing.price,
            category: listing.category,
            condition: listing.condition,
            type: listing.type,
            status: listing.status,
            imageUrls: listing.images.map((img) => img.url),
          }}
          isEditing={true}
        />
      </div>
    </>
  )
}
