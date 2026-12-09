import { Suspense } from "react"
import { redirect } from "next/navigation"
import { getCurrentUser } from "@/lib/session"
import { ListingForm } from "@/components/ListingForm"
import { ArrowLeft, Sparkles } from "lucide-react"
import Link from "next/link"

export const metadata = {
  title: "Sell an Item | CampusSwap",
  description: "List an item for sale, free, or exchange on campus.",
}

export default function SellPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 sm:py-10 w-full">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition mb-4 sm:mb-6 min-h-[40px]"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to marketplace</span>
      </Link>

      <div className="bg-white rounded-3xl border border-slate-200/90 p-5 sm:p-8 lg:p-10 shadow-xs">
        <div className="border-b border-slate-100 pb-5 sm:pb-6 mb-6 sm:mb-8">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-800 text-xs font-semibold rounded-full mb-2 border border-amber-200/60">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>Campus Community Post</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Sell or giveaway an item</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Pass your used items to students who need them. Free & exchange items welcome!
          </p>
        </div>

        <Suspense fallback={<div className="h-48 bg-slate-50 rounded-xl animate-pulse" />}>
          <SellContent />
        </Suspense>
      </div>
    </div>
  )
}

async function SellContent() {
  const user = await getCurrentUser()

  if (!user) {
    redirect("/login?callbackUrl=/sell")
  }

  return <ListingForm />
}
