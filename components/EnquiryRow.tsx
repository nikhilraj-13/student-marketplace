"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { respondToEnquiry, withdrawEnquiry } from "@/actions/enquiries"
import { StatusBadge } from "@/components/StatusBadge"
import { formatPrice, timeAgo } from "@/lib/utils"
import { Check, X, Tag, CornerDownRight } from "lucide-react"

interface EnquiryItem {
  id: string
  message: string
  offerPrice: number | null
  status: string
  reply: string | null
  createdAt: Date | string
  listing: {
    id: string
    title: string
    price: number | null
    type: string
    status: string
    imageUrl: string | null
    seller?: {
      id: string
      name: string
      contactPreference?: string | null
    }
  }
  buyer?: {
    id: string
    name: string
    contactPreference?: string | null
  }
}

interface EnquiryRowProps {
  enquiry: EnquiryItem
  role: "seller" | "buyer"
}

export function EnquiryRow({ enquiry, role }: EnquiryRowProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [showReplyInput, setShowReplyInput] = useState(false)
  const [actionType, setActionType] = useState<"Accepted" | "Rejected">("Accepted")
  const [replyText, setReplyText] = useState("")

  const handleSellerRespond = async (status: "Accepted" | "Rejected") => {
    setError("")
    setActionType(status)
    setShowReplyInput(true)
  }

  const handleConfirmSellerResponse = async () => {
    if (loading) return
    setLoading(true)
    setError("")

    const res = await respondToEnquiry({
      enquiryId: enquiry.id,
      status: actionType,
      reply: replyText,
    })

    if (res.success) {
      setShowReplyInput(false)
      router.refresh()
    } else {
      setError(res.error || "Failed to update enquiry")
    }
    setLoading(false)
  }

  const handleWithdraw = async () => {
    if (!confirm("Are you sure you want to withdraw this enquiry?")) return
    setLoading(true)
    setError("")
    const res = await withdrawEnquiry(enquiry.id)
    if (res.success) {
      router.refresh()
    } else {
      setError(res.error || "Failed to withdraw enquiry")
    }
    setLoading(false)
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-4">
      {/* Listing header snippet */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 pb-3 border-b border-slate-100">
        <Link
          href={`/listings/${enquiry.listing.id}`}
          className="flex items-center gap-3 group min-w-0"
        >
          <div className="relative w-12 h-12 rounded-xl bg-slate-100 overflow-hidden shrink-0 border border-slate-200">
            {enquiry.listing.imageUrl ? (
              <Image
                src={enquiry.listing.imageUrl}
                alt={enquiry.listing.title}
                fill
                unoptimized={enquiry.listing.imageUrl.startsWith("data:") || enquiry.listing.imageUrl.endsWith(".svg")}
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-400">
                <Tag className="w-5 h-5" />
              </div>
            )}
          </div>
          <div className="min-w-0">
            <h4 className="text-sm font-semibold text-slate-900 group-hover:text-amber-600 transition truncate">
              {enquiry.listing.title}
            </h4>
            <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
              <span>{formatPrice(enquiry.listing.price, enquiry.listing.type)}</span>
              <span>•</span>
              <span>Status: {enquiry.listing.status}</span>
            </div>
          </div>
        </Link>

        <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
          <StatusBadge status={enquiry.status} />
          <span className="text-[11px] text-slate-400">{timeAgo(enquiry.createdAt)}</span>
        </div>
      </div>

      {/* Message and Offer details */}
      <div className="space-y-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
          <span className="font-semibold text-slate-700 truncate">
            {role === "seller"
              ? `From: ${enquiry.buyer?.name || "Student"}${enquiry.buyer?.contactPreference ? ` (${enquiry.buyer.contactPreference})` : ""}`
              : `To Seller: ${enquiry.listing.seller?.name || "Student"}`}
          </span>
          {enquiry.offerPrice && (
            <span className="font-bold text-slate-900 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-lg shrink-0 self-start sm:self-auto">
              Offered: ₹{enquiry.offerPrice}
            </span>
          )}
        </div>

        <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-800 leading-relaxed">
          &ldquo;{enquiry.message}&rdquo;
        </div>

        {/* Existing seller reply */}
        {enquiry.reply && (
          <div className="p-3 bg-amber-50/60 rounded-xl border border-amber-100 text-xs text-slate-800 flex items-start gap-2">
            <CornerDownRight className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-slate-900">Seller reply:</span> &ldquo;
              {enquiry.reply}&rdquo;
            </div>
          </div>
        )}
      </div>

      {/* Action triggers */}
      {error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs p-2.5 rounded-xl">
          {error}
        </div>
      )}

      {enquiry.status === "Pending" && (
        <div className="pt-2 flex flex-wrap items-center justify-end gap-2">
          {role === "seller" ? (
            <>
              <button
                type="button"
                onClick={() => handleSellerRespond("Rejected")}
                disabled={loading}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl transition cursor-pointer min-h-[36px]"
              >
                <X className="w-3.5 h-3.5 text-rose-500" />
                <span>Reject</span>
              </button>
              <button
                type="button"
                onClick={() => handleSellerRespond("Accepted")}
                disabled={loading}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl transition shadow-xs cursor-pointer min-h-[36px]"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Accept offer</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleWithdraw}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold rounded-xl transition cursor-pointer min-h-[36px]"
            >
              <span>{loading ? "Withdrawing..." : "Withdraw enquiry"}</span>
            </button>
          )}
        </div>
      )}

      {/* Seller response modal / inline note editor */}
      {showReplyInput && (
        <div className="p-3.5 bg-slate-100 rounded-xl border border-slate-200 space-y-2.5">
          <label className="block text-xs font-semibold text-slate-800">
            {actionType === "Accepted"
              ? "Accept enquiry (sets listing to Reserved)"
              : "Reject enquiry"}
            : Optional reply note for student
          </label>
          <input
            type="text"
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            placeholder={
              actionType === "Accepted"
                ? "e.g. Deal! Meet me near the Central Library tomorrow at 4 PM."
                : "e.g. Sorry, price is firm at the moment."
            }
            className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowReplyInput(false)}
              className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-200 rounded-lg min-h-[36px]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmSellerResponse}
              disabled={loading}
              className={`px-4 py-1.5 text-xs font-semibold text-white rounded-xl shadow-xs cursor-pointer min-h-[36px] ${
                actionType === "Accepted"
                  ? "bg-emerald-600 hover:bg-emerald-700"
                  : "bg-rose-600 hover:bg-rose-700"
              }`}
            >
              {loading ? "Updating..." : `Confirm ${actionType}`}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
