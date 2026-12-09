"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { createEnquiry } from "@/actions/enquiries"
import { Send } from "lucide-react"

interface EnquiryFormProps {
  listingId: string
  listingTitle: string
  listingType: string
  isLoggedIn: boolean
}

export function EnquiryForm({
  listingId,
  listingTitle,
  listingType,
  isLoggedIn,
}: EnquiryFormProps) {
  const router = useRouter()
  const [message, setMessage] = useState("")
  const [offerPrice, setOfferPrice] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)

  if (!isLoggedIn) {
    return (
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 text-center">
        <h4 className="font-semibold text-slate-900 text-sm">Interested in this item?</h4>
        <p className="text-xs text-slate-500 mt-1 mb-4">
          Log in with your student account to contact the seller or propose an offer.
        </p>
        <Link
          href={`/login?callbackUrl=/listings/${listingId}`}
          className="inline-flex items-center justify-center px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition"
        >
          Sign in to enquire
        </Link>
      </div>
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setSuccess(false)

    if (message.trim().length < 5) {
      setError("Message must be at least 5 characters long.")
      return
    }

    if (offerPrice.trim()) {
      const parsed = Number(offerPrice.trim())
      if (!Number.isInteger(parsed) || parsed <= 0) {
        setError("Offer price must be a positive whole number.")
        return
      }
    }

    setLoading(true)

    const formData = new FormData()
    formData.append("listingId", listingId)
    formData.append("message", message)
    if (offerPrice) {
      formData.append("offerPrice", offerPrice)
    }

    try {
      const result = await createEnquiry(formData)
      if (result.error) {
        setError(result.error)
      } else {
        setSuccess(true)
        setMessage("")
        setOfferPrice("")
        router.refresh()
      }
    } catch {
      setError("Failed to send message. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
      <h3 className="text-sm font-bold text-slate-900 mb-1">Send an Enquiry or Offer</h3>
      <p className="text-xs text-slate-500 mb-4">
        Message the seller about &ldquo;{listingTitle}&rdquo; to confirm condition, location, or negotiate price.
      </p>

      {success && (
        <div className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs p-3.5 rounded-xl">
          ✓ Your enquiry has been sent to the seller! They have been notified.
        </div>
      )}

      {error && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-xl">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">
            Your message *
          </label>
          <textarea
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            required
            placeholder="Hi, is this still available? Can we meet at the campus library or dining hall?"
            className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 resize-none"
          />
        </div>

        {listingType === "For Sale" && (
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Offer price (₹, optional)
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 font-semibold">
                ₹
              </span>
              <input
                type="number"
                min="0"
                step="1"
                value={offerPrice}
                onChange={(e) => setOfferPrice(e.target.value)}
                placeholder="Propose a counter-offer price"
                className="w-full pl-7 pr-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white font-medium text-xs rounded-xl transition flex items-center justify-center gap-1.5 shadow-sm disabled:opacity-60 cursor-pointer"
        >
          <Send className="w-3.5 h-3.5" />
          <span>{loading ? "Sending enquiry..." : "Send enquiry"}</span>
        </button>
      </form>
    </div>
  )
}
