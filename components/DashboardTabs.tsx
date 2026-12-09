"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { StatusBadge } from "@/components/StatusBadge"
import { DashboardQuickActions } from "@/components/DashboardQuickActions"
import { EnquiryRow } from "@/components/EnquiryRow"
import { formatDate, formatPrice } from "@/lib/utils"
import { Inbox, Package, Send, ShoppingBag, Tag } from "lucide-react"

interface DashboardListing {
  id: string
  title: string
  price: number | null
  category: string
  type: string
  status: string
  isActive: boolean
  imageUrl: string | null
  createdAt: Date | string
  _count: {
    enquiries: number
    favorites: number
  }
}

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

interface DashboardTabsProps {
  listings: DashboardListing[]
  receivedEnquiries: EnquiryItem[]
  sentEnquiries: EnquiryItem[]
  initialTab?: string
  initialFilter?: string
  stats: {
    activeCount: number
    reservedCount: number
    soldCount: number
    inactiveCount: number
    pendingEnquiriesCount: number
    pendingOffersCount: number
  }
}

type MainTab = "listings" | "received" | "sent"
type ListingFilter = "all" | "active" | "reserved" | "sold" | "inactive"

export function DashboardTabs({
  listings,
  receivedEnquiries,
  sentEnquiries,
  initialTab,
  initialFilter,
  stats,
}: DashboardTabsProps) {
  const resolveTab = (t?: string): MainTab =>
    t === "received" || t === "sent" ? t : "listings"
  const resolveFilter = (f?: string): ListingFilter =>
    f === "active" || f === "reserved" || f === "sold" || f === "inactive" ? f : "all"

  const [activeTab, setActiveTab] = useState<MainTab>(resolveTab(initialTab))
  const [listingFilter, setListingFilter] = useState<ListingFilter>(resolveFilter(initialFilter))

  // Filter listings based on sub-tab
  const filteredListings = listings.filter((item) => {
    if (listingFilter === "active") return item.isActive && item.status === "Available"
    if (listingFilter === "reserved") return item.status === "Reserved"
    if (listingFilter === "sold") return item.status === "Sold"
    if (listingFilter === "inactive") return !item.isActive
    return true
  })

  return (
    <div className="space-y-6">
      {/* 6 Summary Cards with Counts */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => {
            setActiveTab("listings")
            setListingFilter("active")
          }}
          className="text-left bg-white hover:border-slate-300 rounded-2xl border border-slate-200 p-4 shadow-2xs transition cursor-pointer"
        >
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
            Active
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-black text-slate-900">{stats.activeCount}</span>
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab("listings")
            setListingFilter("reserved")
          }}
          className="text-left bg-white hover:border-slate-300 rounded-2xl border border-slate-200 p-4 shadow-2xs transition cursor-pointer"
        >
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
            Reserved
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-black text-slate-900">{stats.reservedCount}</span>
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab("listings")
            setListingFilter("sold")
          }}
          className="text-left bg-white hover:border-slate-300 rounded-2xl border border-slate-200 p-4 shadow-2xs transition cursor-pointer"
        >
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
            Sold
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-black text-slate-900">{stats.soldCount}</span>
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab("listings")
            setListingFilter("inactive")
          }}
          className="text-left bg-white hover:border-slate-300 rounded-2xl border border-slate-200 p-4 shadow-2xs transition cursor-pointer"
        >
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
            Inactive
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-black text-slate-900">{stats.inactiveCount}</span>
            <span className="w-2.5 h-2.5 rounded-full bg-slate-400" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("received")}
          className="text-left bg-white hover:border-slate-300 rounded-2xl border border-slate-200 p-4 shadow-2xs transition cursor-pointer"
        >
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block truncate">
            Received Enquiries
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-black text-slate-900">{receivedEnquiries.length}</span>
            <span className="text-[11px] text-amber-600 font-semibold">
              {stats.pendingEnquiriesCount} pending
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("sent")}
          className="text-left bg-white hover:border-slate-300 rounded-2xl border border-slate-200 p-4 shadow-2xs transition cursor-pointer"
        >
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block truncate">
            Sent Enquiries
          </span>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-2xl font-black text-slate-900">{sentEnquiries.length}</span>
            <span className="text-[11px] text-indigo-600 font-semibold">
              {stats.pendingOffersCount} offers
            </span>
          </div>
        </button>
      </div>

      {/* Main Dashboard Tabs Container */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-8 shadow-xs space-y-6">
        {/* Primary Tab Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab("listings")}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer min-h-[40px] ${
                activeTab === "listings"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              <Package className="w-4 h-4" />
              <span>My Listings ({listings.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("received")}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer min-h-[40px] ${
                activeTab === "received"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              <Inbox className="w-4 h-4" />
              <span>Received Enquiries ({receivedEnquiries.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("sent")}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer min-h-[40px] ${
                activeTab === "sent"
                  ? "bg-slate-900 text-white shadow-xs"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              <Send className="w-4 h-4" />
              <span>Sent Enquiries ({sentEnquiries.length})</span>
            </button>
          </div>

          <Link
            href="/sell"
            className="text-xs font-semibold text-slate-900 bg-amber-400 hover:bg-amber-500 px-3.5 py-2 rounded-xl transition min-h-[38px] inline-flex items-center"
          >
            + Post item
          </Link>
        </div>

        {/* TAB 1: My Listings (with Active / Reserved / Sold / Inactive sub-tabs) */}
        {activeTab === "listings" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: "all", label: `All (${listings.length})` },
                  { id: "active", label: `Active (${stats.activeCount})` },
                  { id: "reserved", label: `Reserved (${stats.reservedCount})` },
                  { id: "sold", label: `Sold (${stats.soldCount})` },
                  { id: "inactive", label: `Inactive (${stats.inactiveCount})` },
                ] as const
              ).map((sub) => (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setListingFilter(sub.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer border ${
                    listingFilter === sub.id
                      ? "bg-amber-400 border-amber-400 text-slate-900"
                      : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  {sub.label}
                </button>
              ))}
            </div>

            {filteredListings.length === 0 ? (
              <div className="text-center py-12 text-slate-500 border border-dashed border-slate-200 rounded-2xl">
                <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                <h3 className="font-semibold text-slate-900 text-sm">
                  {listings.length === 0
                    ? "You haven't posted any items yet"
                    : `No ${listingFilter} listings`}
                </h3>
                <p className="text-xs text-slate-500 mt-1 mb-4">
                  {listings.length === 0
                    ? "Declutter your dorm room and share textbooks or gear with classmates."
                    : "Try switching tabs or post a new item."}
                </p>
                {listings.length === 0 && (
                  <Link
                    href="/sell"
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white text-xs font-semibold rounded-xl hover:bg-slate-800 transition min-h-[40px]"
                  >
                    Post your first item
                  </Link>
                )}
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredListings.map((item) => (
                  <div
                    key={item.id}
                    className="py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div className="relative w-16 h-16 rounded-2xl bg-slate-100 overflow-hidden shrink-0 border border-slate-200">
                        {item.imageUrl ? (
                          <Image
                            src={item.imageUrl}
                            alt={item.title}
                            fill
                            unoptimized={
                              item.imageUrl.startsWith("data:") ||
                              item.imageUrl.endsWith(".svg")
                            }
                            className="object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-400">
                            <Tag className="w-6 h-6 stroke-1" />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <StatusBadge status={item.status} />
                          {!item.isActive && <StatusBadge status="Inactive" />}
                          <span className="text-xs font-bold text-slate-900">
                            {formatPrice(item.price, item.type)}
                          </span>
                        </div>

                        <Link
                          href={`/listings/${item.id}`}
                          className="font-bold text-slate-900 text-sm hover:underline block truncate"
                        >
                          {item.title}
                        </Link>

                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mt-1">
                          <span>{item.category}</span>
                          <span>•</span>
                          <span>{formatDate(item.createdAt)}</span>
                          <span>•</span>
                          <span className="text-amber-600 font-medium">
                            {item._count.enquiries}{" "}
                            {item._count.enquiries === 1 ? "enquiry" : "enquiries"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0">
                      <DashboardQuickActions
                        listingId={item.id}
                        status={item.status}
                        isActive={item.isActive}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Received Enquiries */}
        {activeTab === "received" && (
          <div className="space-y-4">
            {receivedEnquiries.length === 0 ? (
              <div className="text-center py-12 text-slate-500 text-xs border border-dashed border-slate-200 rounded-2xl">
                No enquiries received yet on your posted items.
              </div>
            ) : (
              receivedEnquiries.map((enq) => (
                <EnquiryRow key={enq.id} enquiry={enq} role="seller" />
              ))
            )}
          </div>
        )}

        {/* TAB 3: Sent Enquiries */}
        {activeTab === "sent" && (
          <div className="space-y-4">
            {sentEnquiries.length === 0 ? (
              <div className="text-center py-12 text-slate-500 text-xs border border-dashed border-slate-200 rounded-2xl">
                You haven&apos;t sent any enquiries yet. Browse items and send an enquiry or offer!
              </div>
            ) : (
              sentEnquiries.map((enq) => (
                <EnquiryRow key={enq.id} enquiry={enq} role="buyer" />
              ))
            )}
          </div>
        )}
      </div>
    </div>
  )
}
