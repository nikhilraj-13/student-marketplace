"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { withdrawEnquiry } from "@/actions/enquiries"

export function WithdrawEnquiryButton({ enquiryId }: { enquiryId: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  const handleWithdraw = async () => {
    if (loading) return
    if (!confirm("Withdraw this pending enquiry?")) return
    setLoading(true)
    const res = await withdrawEnquiry(enquiryId)
    if (res.success) {
      router.refresh()
    }
    setLoading(false)
  }

  return (
    <button
      type="button"
      onClick={handleWithdraw}
      disabled={loading}
      className="text-[11px] font-semibold text-rose-600 hover:text-rose-700 hover:underline cursor-pointer disabled:opacity-60"
    >
      {loading ? "Withdrawing..." : "Withdraw"}
    </button>
  )
}
