import { Suspense } from "react"
import { getMarketplaceListings } from "@/lib/queries"
import { FilterBar } from "@/components/FilterBar"
import { ListingGrid } from "@/components/ListingGrid"
import Link from "next/link"
import { Sparkles, Plus, ShieldCheck, Repeat, ArrowRight } from "lucide-react"

interface HomePageProps {
  searchParams: Promise<{
    q?: string
    category?: string
    condition?: string
    type?: string
    minPrice?: string
    maxPrice?: string
    sort?: string
  }>
}

export default function HomePage({ searchParams }: HomePageProps) {
  return (
    <div className="w-full flex-1 flex flex-col">
      {/* Full-width seamless hero section with edge-to-edge dark backdrop */}
      <section className="w-full bg-slate-950 border-b border-slate-800/80 text-white relative overflow-hidden">
        {/* Subtle decorative radial gradient */}
        <div className="absolute inset-0 bg-radial-[at_top_right] from-slate-800/40 via-transparent to-transparent pointer-events-none" />

        <div className="max-w-7xl 2xl:max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Column: Hero Copy & Actions */}
            <div className="lg:col-span-7 flex flex-col justify-center">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800/90 border border-slate-700/80 text-amber-400 text-xs font-semibold mb-4 w-fit shadow-2xs">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Campus Community Marketplace</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-white leading-[1.15]">
                Buy, sell & swap on campus.
              </h1>

              <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl">
                Find affordable semester textbooks, dorm furniture, engineering gear, and electronics from fellow students. Save money, avoid shipping fees, and reduce campus waste.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href="/sell"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-amber-400 hover:bg-amber-500 text-slate-900 font-bold text-sm rounded-xl transition shadow-sm cursor-pointer min-h-[44px]"
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  <span>Post an item for sale</span>
                </Link>
                <a
                  href="#marketplace-browse"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-medium text-sm rounded-xl transition cursor-pointer min-h-[44px]"
                >
                  <span>Browse listings</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Right Column: Campus Student Advantage / Trust Card */}
            <div className="lg:col-span-5 hidden lg:block">
              <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-6 shadow-xl backdrop-blur-xs space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <span className="text-xs font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" />
                    Campus Student Advantage
                  </span>
                  <span className="text-[11px] text-slate-400">Verified campus deals</span>
                </div>

                <div className="space-y-3.5 text-xs">
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-lg bg-amber-400/10 text-amber-400 font-bold flex items-center justify-center shrink-0 text-xs border border-amber-400/20">
                      1
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-xs">Save 60–80% on textbooks & notes</h4>
                      <p className="text-slate-400 text-[11px] mt-0.5">
                        Direct handoffs between senior batches and junior students.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-lg bg-emerald-400/10 text-emerald-400 font-bold flex items-center justify-center shrink-0 text-xs border border-emerald-400/20">
                      2
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-xs">Zero shipping wait times</h4>
                      <p className="text-slate-400 text-[11px] mt-0.5">
                        Meet at campus library, hostel mess, or cafeteria in minutes.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-lg bg-indigo-400/10 text-indigo-400 font-bold flex items-center justify-center shrink-0 text-xs border border-indigo-400/20">
                      3
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-xs">100% Free peer-to-peer</h4>
                      <p className="text-slate-400 text-[11px] mt-0.5">
                        Zero commissions, no subscription fees, or hidden payment cuts.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick campus perks badges */}
          <div className="mt-8 pt-6 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 text-xs text-slate-300">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Student-to-student trusted deals</span>
            </div>
            <div className="flex items-center gap-2">
              <Repeat className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Direct hostel & library handoffs</span>
            </div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>Zero commissions or hidden fees</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Marketplace discovery & listings container */}
      <div className="max-w-7xl 2xl:max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 w-full flex-1 flex flex-col">
        <div id="marketplace-browse" className="flex flex-col flex-1">
          <Suspense fallback={<MarketplaceSkeleton />}>
            <MarketplaceContent searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </div>
  )
}

// Dynamic content that reads searchParams inside the Suspense boundary
async function MarketplaceContent({
  searchParams,
}: {
  searchParams: HomePageProps["searchParams"]
}) {
  const params = await searchParams

  const minPriceNum = params.minPrice ? parseInt(params.minPrice, 10) : undefined
  const maxPriceNum = params.maxPrice ? parseInt(params.maxPrice, 10) : undefined

  // Fetch active & available listings
  const listings = await getMarketplaceListings({
    q: params.q,
    category: params.category,
    condition: params.condition,
    type: params.type,
    minPrice: minPriceNum,
    maxPrice: maxPriceNum,
    sort: params.sort,
  })

  return (
    <>
      <FilterBar
        key={`${params.q || ""}|${params.minPrice || ""}|${params.maxPrice || ""}`}
        searchParams={params}
        totalCount={listings.length}
      />
      <ListingGrid listings={listings} />
    </>
  )
}

function MarketplaceSkeleton() {
  return (
    <div className="space-y-4">
      <div className="h-32 bg-white rounded-2xl border border-slate-200 animate-pulse" />
      <div className="grid grid-cols-2 min-[425px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5 gap-3.5 sm:gap-5 lg:gap-6">
        {[...Array(10)].map((_, i) => (
          <div key={i} className="aspect-[3/4] bg-white rounded-2xl border border-slate-200 animate-pulse" />
        ))}
      </div>
    </div>
  )
}
