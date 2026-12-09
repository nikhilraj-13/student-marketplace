import { Suspense } from "react"
import { redirect } from "next/navigation"
import Link from "next/link"
import { getCurrentUser } from "@/lib/session"
import { getUserEnquiries } from "@/lib/queries"
import { EnquiryRow } from "@/components/EnquiryRow"
import { ArrowLeft, MessageSquare, Inbox, Send } from "lucide-react"

export const metadata = {
  title: "Enquiries & Offers | CampusSwap",
  description: "Review and respond to messages, counter-offers, and buyer enquiries.",
}

export default function EnquiriesPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 w-full flex-1">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition mb-6"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to dashboard</span>
      </Link>

      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 rounded-2xl bg-amber-100 text-slate-900 flex items-center justify-center">
          <MessageSquare className="w-5 h-5 text-amber-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Enquiries & Offers</h1>
          <p className="text-xs text-slate-500">
            Communicate with buyers, review counter-offers, and manage transaction agreements.
          </p>
        </div>
      </div>

      <Suspense fallback={<EnquiriesSkeleton />}>
        <EnquiriesContent />
      </Suspense>
    </div>
  )
}

async function EnquiriesContent() {
  const user = await getCurrentUser()

  if (!user) {
    redirect("/login?callbackUrl=/dashboard/enquiries")
  }

  const { received, sent } = await getUserEnquiries(user.id)

  return (
    <div className="space-y-12">
      {/* 1. Received Enquiries Section (User is Seller) */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-2 mb-6 pb-4 border-b border-slate-100">
          <Inbox className="w-5 h-5 text-amber-500" />
          <h2 className="text-base font-bold text-slate-900">
            Enquiries Received on Your Listings ({received.length})
          </h2>
        </div>

        {received.length === 0 ? (
          <div className="text-center py-10 text-slate-500 text-xs">
            No enquiries received yet on your posted items.
          </div>
        ) : (
          <div className="space-y-4">
            {received.map((enq) => (
              <EnquiryRow key={enq.id} enquiry={enq} role="seller" />
            ))}
          </div>
        )}
      </div>

      {/* 2. Sent Enquiries Section (User is Buyer) */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-2 mb-6 pb-4 border-b border-slate-100">
          <Send className="w-5 h-5 text-indigo-500" />
          <h2 className="text-base font-bold text-slate-900">
            Enquiries You Sent to Sellers ({sent.length})
          </h2>
        </div>

        {sent.length === 0 ? (
          <div className="text-center py-10 text-slate-500 text-xs">
            You haven&apos;t sent any enquiries yet. Browse items and send an enquiry or offer!
          </div>
        ) : (
          <div className="space-y-4">
            {sent.map((enq) => (
              <EnquiryRow key={enq.id} enquiry={enq} role="buyer" />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function EnquiriesSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="h-64 bg-slate-200 rounded-3xl" />
      <div className="h-64 bg-slate-200 rounded-3xl" />
    </div>
  )
}
