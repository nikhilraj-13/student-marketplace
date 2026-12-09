"use client"

import { useState, useTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { CATEGORIES, CONDITIONS, LISTING_TYPES, SORT_OPTIONS } from "@/lib/constants"
import {
  Search,
  SlidersHorizontal,
  X,
  ChevronDown,
  BookOpen,
  Laptop,
  Armchair,
  PenTool,
  Package,
  Layers,
  Plus,
} from "lucide-react"

interface FilterParams {
  q?: string
  category?: string
  condition?: string
  type?: string
  minPrice?: string
  maxPrice?: string
  sort?: string
}

interface FilterBarProps {
  searchParams: FilterParams
  totalCount?: number
}

function getCategoryIcon(cat: string) {
  switch (cat) {
    case "Books":
      return <BookOpen className="w-3.5 h-3.5" />
    case "Electronics":
      return <Laptop className="w-3.5 h-3.5" />
    case "Furniture":
      return <Armchair className="w-3.5 h-3.5" />
    case "Stationery":
      return <PenTool className="w-3.5 h-3.5" />
    default:
      return <Package className="w-3.5 h-3.5" />
  }
}

// Build a clean, shareable URL omitting empty/default query parameters
function buildFilterUrl(params: FilterParams): string {
  const qs = new URLSearchParams()
  if (params.q?.trim()) qs.set("q", params.q.trim())
  if (params.category?.trim()) qs.set("category", params.category.trim())
  if (params.condition?.trim()) qs.set("condition", params.condition.trim())
  if (params.type?.trim()) qs.set("type", params.type.trim())
  if (params.minPrice?.trim()) qs.set("minPrice", params.minPrice.trim())
  if (params.maxPrice?.trim()) qs.set("maxPrice", params.maxPrice.trim())
  if (params.sort && params.sort !== "newest") qs.set("sort", params.sort)

  const queryString = qs.toString()
  return queryString ? `/?${queryString}` : "/"
}

export function FilterBar({ searchParams, totalCount }: FilterBarProps) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const category = searchParams.category || ""
  const condition = searchParams.condition || ""
  const type = searchParams.type || ""
  const sort = searchParams.sort || "newest"

  const [q, setQ] = useState(searchParams.q || "")
  const [minPrice, setMinPrice] = useState(searchParams.minPrice || "")
  const [maxPrice, setMaxPrice] = useState(searchParams.maxPrice || "")

  const hasActiveFilters = Boolean(
    searchParams.q ||
      category ||
      condition ||
      type ||
      searchParams.minPrice ||
      searchParams.maxPrice ||
      (sort && sort !== "newest")
  )

  const navigateWithFilters = (overrides: Partial<FilterParams>) => {
    const nextUrl = buildFilterUrl({
      q,
      category,
      condition,
      type,
      minPrice,
      maxPrice,
      sort,
      ...overrides,
    })
    startTransition(() => {
      router.push(nextUrl, { scroll: false })
    })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    navigateWithFilters({})
  }

  return (
    <div className="space-y-4 mb-6">
      {/* Category Pills Navigation Rail */}
      <div className="flex items-center justify-between gap-3 overflow-x-auto pb-1 scrollbar-none">
        <div className="flex items-center gap-2 shrink-0">
          <Link
            href={buildFilterUrl({
              q: searchParams.q,
              condition,
              type,
              minPrice: searchParams.minPrice,
              maxPrice: searchParams.maxPrice,
              sort,
            })}
            scroll={false}
            className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-1.5 shrink-0 ${
              !category
                ? "bg-slate-900 text-white shadow-xs"
                : "bg-white text-slate-700 hover:bg-slate-100 hover:text-slate-900 border border-slate-200"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>All Categories</span>
          </Link>

          {CATEGORIES.map((cat) => {
            const isSelected = category === cat
            const href = buildFilterUrl({
              q: searchParams.q,
              category: cat,
              condition,
              type,
              minPrice: searchParams.minPrice,
              maxPrice: searchParams.maxPrice,
              sort,
            })

            return (
              <Link
                key={cat}
                href={href}
                scroll={false}
                className={`min-h-[40px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition flex items-center gap-1.5 shrink-0 ${
                  isSelected
                    ? "bg-slate-900 text-white shadow-xs"
                    : "bg-white text-slate-700 hover:bg-slate-100 hover:text-slate-900 border border-slate-200"
                }`}
              >
                <span>{getCategoryIcon(cat)}</span>
                <span>{cat}</span>
              </Link>
            )
          })}
        </div>

        <Link
          href="/sell"
          className="hidden md:inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 bg-amber-400 hover:bg-amber-500 text-slate-900 font-bold text-xs sm:text-sm rounded-xl shadow-xs transition shrink-0 ml-auto"
        >
          <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>Post an item</span>
        </Link>
      </div>

      {/* Discovery Toolbar: Search Input + Filter Selects */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-3.5"
      >
        {/* Row 1: Search Box */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search textbooks, calculators, dorm furniture, engineering gear..."
              className="w-full h-11 pl-10 pr-4 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white transition"
            />
          </div>
          <button
            type="submit"
            disabled={isPending}
            className="h-11 px-5 sm:px-6 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm rounded-xl transition shadow-xs shrink-0 cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-60"
          >
            <span>{isPending ? "Searching..." : "Search"}</span>
          </button>
        </div>

        {/* Row 2: Responsive Filter Controls & Live Item Count */}
        <div className="pt-3 border-t border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {/* Condition Dropdown */}
            <div className="relative">
              <select
                value={condition}
                onChange={(e) => navigateWithFilters({ condition: e.target.value })}
                aria-label="Filter by condition"
                className="h-10 pl-3 pr-8 appearance-none bg-slate-50 hover:bg-slate-100/90 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 transition cursor-pointer"
              >
                <option value="">Condition: All</option>
                {CONDITIONS.map((cond) => (
                  <option key={cond} value={cond}>
                    {cond}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            </div>

            {/* Listing Type Dropdown */}
            <div className="relative">
              <select
                value={type}
                onChange={(e) => navigateWithFilters({ type: e.target.value })}
                aria-label="Filter by deal type"
                className="h-10 pl-3 pr-8 appearance-none bg-slate-50 hover:bg-slate-100/90 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 transition cursor-pointer"
              >
                <option value="">Deal Type: All</option>
                {LISTING_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            </div>

            {/* Price Range */}
            <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-2.5 h-10 text-xs sm:text-sm">
              <span className="text-slate-400 font-bold text-xs mr-1.5">₹</span>
              <input
                type="number"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                min="0"
                placeholder="Min"
                aria-label="Minimum price in rupees"
                className="w-14 bg-transparent text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
              />
              <span className="text-slate-300 mx-1">–</span>
              <input
                type="number"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                min="0"
                placeholder="Max"
                aria-label="Maximum price in rupees"
                className="w-14 bg-transparent text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
              />
            </div>

            {/* Sort Dropdown */}
            <div className="relative">
              <select
                value={sort}
                onChange={(e) => navigateWithFilters({ sort: e.target.value })}
                aria-label="Sort listings by"
                className="h-10 pl-3 pr-8 appearance-none bg-slate-50 hover:bg-slate-100/90 border border-slate-200 rounded-xl text-xs sm:text-sm font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 transition cursor-pointer"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            </div>

            {/* Apply Price / Search Button */}
            <button
              type="submit"
              disabled={isPending}
              className="h-10 px-4 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs sm:text-sm rounded-xl transition shadow-xs cursor-pointer flex items-center gap-1.5 min-w-[70px] justify-center disabled:opacity-60"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Apply</span>
            </button>

            {/* Reset Button */}
            {hasActiveFilters && (
              <Link
                href="/"
                scroll={false}
                className="h-10 px-3 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl flex items-center gap-1.5 text-xs sm:text-sm font-semibold transition"
                title="Clear all filters"
              >
                <X className="w-3.5 h-3.5" />
                <span>Reset</span>
              </Link>
            )}
          </div>

          {/* Right side: Result Count */}
          {totalCount !== undefined && (
            <div className="text-xs sm:text-sm font-semibold text-slate-600 flex items-center gap-2 shrink-0 self-start lg:self-center mt-1 lg:mt-0">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
              </span>
              <span>
                {isPending
                  ? "Updating..."
                  : totalCount === 1
                  ? "1 item available"
                  : `${totalCount} items available`}
              </span>
            </div>
          )}
        </div>
      </form>
    </div>
  )
}
