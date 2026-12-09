import Link from "next/link"
import { ShieldCheck, Heart, Sparkles, BookOpen, Repeat } from "lucide-react"

export function Footer() {
  return (
    <footer className="w-full bg-slate-900 text-slate-300 border-t border-slate-800 mt-auto pb-20 md:pb-0">
      {/* Upper Footer: Value Props */}
      <div className="border-b border-slate-800/80">
        <div className="max-w-7xl 2xl:max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-slate-800 flex items-center justify-center shrink-0 text-amber-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white tracking-tight">Verified Campus Community</h4>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Connect exclusively with registered university students. No anonymous outsiders.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-slate-800 flex items-center justify-center shrink-0 text-emerald-400">
              <Repeat className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white tracking-tight">Direct Hostel & Library Handoffs</h4>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Inspect items in person before paying. No shipping delays, lost parcels, or packaging waste.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-slate-800 flex items-center justify-center shrink-0 text-indigo-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white tracking-tight">100% Free Peer-to-Peer</h4>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                Zero commissions, transaction fees, or subscription costs. Sellers keep 100% of their cash.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Directory */}
      <div className="max-w-7xl 2xl:max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 lg:gap-12">
          {/* Col 1: Brand Info */}
          <div className="col-span-2 md:col-span-1 space-y-3">
            <Link href="/" className="inline-flex items-center gap-2 group">
              <div className="w-8 h-8 rounded-xl bg-amber-400 text-slate-900 font-black flex items-center justify-center text-sm shadow-xs">
                CS
              </div>
              <span className="font-extrabold text-base text-white tracking-tight">
                Campus<span className="text-amber-400">Swap</span>
              </span>
            </Link>
            <p className="text-xs text-slate-400 leading-relaxed max-w-xs">
              The student-to-student marketplace for textbooks, electronics, dorm furniture, and engineering gear.
            </p>
          </div>

          {/* Col 2: Marketplace Navigation */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Marketplace</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/" className="text-slate-400 hover:text-white transition">
                  Browse All Items
                </Link>
              </li>
              <li>
                <Link href="/sell" className="text-slate-400 hover:text-white transition">
                  Post Item for Sale
                </Link>
              </li>
              <li>
                <Link href="/favorites" className="text-slate-400 hover:text-white transition">
                  Saved Items
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="text-slate-400 hover:text-white transition">
                  Student Dashboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Categories */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Top Categories</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link href="/?category=Books" className="text-slate-400 hover:text-white transition">
                  Textbooks & Notes
                </Link>
              </li>
              <li>
                <Link href="/?category=Electronics" className="text-slate-400 hover:text-white transition">
                  Electronics & Gadgets
                </Link>
              </li>
              <li>
                <Link href="/?category=Furniture" className="text-slate-400 hover:text-white transition">
                  Hostel Furniture
                </Link>
              </li>
              <li>
                <Link href="/?category=Stationery" className="text-slate-400 hover:text-white transition">
                  Engineering Drafting & Kits
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Campus Safety */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Campus Safety</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li className="flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>Meet in well-lit campus areas</span>
              </li>
              <li className="flex items-center gap-1.5">
                <Repeat className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Inspect items prior to handover</span>
              </li>
              <li className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <span>Report suspicious listings</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar: Copyright & Student Community */}
      <div className="border-t border-slate-800/80">
        <div className="max-w-7xl 2xl:max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© 2026 CampusSwap. Made with <Heart className="w-3 h-3 inline text-rose-500 mx-0.5 fill-rose-500" /> for university campus students.</p>
          <div className="flex items-center gap-4 text-slate-400">
            <span>Student-to-student only</span>
            <span>•</span>
            <span>Zero fees</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
