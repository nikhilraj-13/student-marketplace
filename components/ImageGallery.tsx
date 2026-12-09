"use client"

import { useState } from "react"
import Image from "next/image"
import { StatusBadge } from "@/components/StatusBadge"
import {
  ChevronLeft,
  ChevronRight,
  BookOpen,
  Laptop,
  Armchair,
  PenTool,
  Package,
} from "lucide-react"

interface ImageGalleryProps {
  images: { id: string; url: string }[]
  title: string
  category: string
  status: string
  type: string
  isActive: boolean
}

export function ImageGallery({
  images,
  title,
  category,
  status,
  type,
  isActive,
}: ImageGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const currentUrl = images[activeIndex]?.url

  const goPrev = () => {
    setActiveIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1))
  }

  const goNext = () => {
    setActiveIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1))
  }

  return (
    <div className="space-y-3">
      {/* Main showcase image */}
      <div className="relative aspect-[4/3] w-full bg-slate-100 rounded-3xl overflow-hidden border border-slate-200">
        {currentUrl ? (
          <Image
            src={currentUrl}
            alt={`${title} - photo ${activeIndex + 1}`}
            fill
            priority
            unoptimized={currentUrl.endsWith(".svg")}
            sizes="(max-width: 1024px) 100vw, 60vw"
            className="object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-slate-50 to-slate-100 text-slate-500 p-8">
            <div className="w-16 h-16 rounded-3xl bg-white shadow-xs border border-slate-200/80 flex items-center justify-center mb-3">
              {category === "Books" ? (
                <BookOpen className="w-8 h-8 text-amber-600" />
              ) : category === "Electronics" ? (
                <Laptop className="w-8 h-8 text-blue-600" />
              ) : category === "Furniture" ? (
                <Armchair className="w-8 h-8 text-emerald-600" />
              ) : category === "Stationery" ? (
                <PenTool className="w-8 h-8 text-purple-600" />
              ) : (
                <Package className="w-8 h-8 text-slate-600" />
              )}
            </div>
            <span className="text-sm font-bold text-slate-900">{category}</span>
            <span className="text-xs text-slate-400 font-medium">No photo provided</span>
          </div>
        )}

        {/* Top-left badges */}
        <div className="absolute top-4 left-4 flex flex-wrap gap-2 z-10">
          <StatusBadge status={status} />
          {type !== "For Sale" && (
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-400 text-slate-900 shadow-sm">
              {type}
            </span>
          )}
          {!isActive && (
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-700">
              Deactivated
            </span>
          )}
        </div>

        {/* Prev / Next arrows and counter when multiple images exist */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-slate-900 shadow-md flex items-center justify-center cursor-pointer transition z-10"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-slate-900 shadow-md flex items-center justify-center cursor-pointer transition z-10"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
            <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full bg-slate-900/75 text-white text-xs font-semibold z-10">
              {activeIndex + 1} / {images.length}
            </div>
          </>
        )}
      </div>

      {/* Clickable thumbnail strip */}
      {images.length > 1 && (
        <div className="grid grid-cols-5 gap-2.5">
          {images.map((img, idx) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`relative aspect-[4/3] rounded-xl overflow-hidden border-2 transition cursor-pointer ${
                idx === activeIndex
                  ? "border-slate-900 ring-2 ring-amber-400"
                  : "border-slate-200 opacity-70 hover:opacity-100"
              }`}
              aria-label={`View photo ${idx + 1}`}
            >
              <Image
                src={img.url}
                alt={`${title} thumbnail ${idx + 1}`}
                fill
                unoptimized={img.url.endsWith(".svg")}
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
