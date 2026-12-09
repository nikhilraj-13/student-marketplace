"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import {
  CATEGORIES,
  CONDITIONS,
  LISTING_TYPES,
  LISTING_STATUSES,
  MAX_LISTING_IMAGES,
} from "@/lib/constants"
import { createListing, updateListing } from "@/actions/listings"
import { Sparkles, Upload, Tag, ChevronDown, ArrowLeft, ArrowRight, X, Loader2 } from "lucide-react"

interface ListingInitialData {
  id?: string
  title: string
  description: string
  price: number | null
  category: string
  condition: string
  type: string
  status?: string
  imageUrls?: string[]
}

interface ListingFormProps {
  initialData?: ListingInitialData
  isEditing?: boolean
}

// Compress large photos client-side before uploading to /public/uploads
async function compressImageFile(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.type === "image/gif" || file.type === "image/svg+xml") {
    return file
  }

  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file)
    const img = new window.Image()

    img.onload = () => {
      URL.revokeObjectURL(objectUrl)
      const maxDimension = 1280
      if (img.width <= maxDimension && img.height <= maxDimension && file.size <= 600 * 1024) {
        resolve(file)
        return
      }

      const scale = Math.min(maxDimension / img.width, maxDimension / img.height, 1)
      const canvas = document.createElement("canvas")
      canvas.width = Math.round(img.width * scale)
      canvas.height = Math.round(img.height * scale)

      const ctx = canvas.getContext("2d")
      if (!ctx) {
        resolve(file)
        return
      }

      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            resolve(file)
            return
          }
          const baseName = file.name.replace(/\.[^.]+$/, "")
          resolve(new File([blob], `${baseName}.jpg`, { type: "image/jpeg" }))
        },
        "image/jpeg",
        0.82
      )
    }

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      resolve(file)
    }

    img.src = objectUrl
  })
}

export function ListingForm({ initialData, isEditing = false }: ListingFormProps) {
  const router = useRouter()
  const [title, setTitle] = useState(initialData?.title || "")
  const [description, setDescription] = useState(initialData?.description || "")
  const [category, setCategory] = useState(initialData?.category || "Books")
  const [categoryTouched, setCategoryTouched] = useState(Boolean(initialData))
  const [condition, setCondition] = useState(initialData?.condition || "Good")
  const [type, setType] = useState(initialData?.type || "For Sale")
  const [price, setPrice] = useState(
    initialData?.price !== null && initialData?.price !== undefined ? String(initialData.price) : ""
  )
  const [status, setStatus] = useState(initialData?.status || "Available")
  const [imageUrls, setImageUrls] = useState<string[]>(initialData?.imageUrls || [])

  const [uploadingImages, setUploadingImages] = useState(false)
  const [uploadNote, setUploadNote] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  // Suggest category automatically based on title keywords (until the user manually picks one)
  const handleTitleChange = (val: string) => {
    setTitle(val)
    if (categoryTouched) return

    const lower = val.toLowerCase()
    if (
      lower.includes("book") ||
      lower.includes("edition") ||
      lower.includes("author") ||
      lower.includes("paper") ||
      lower.includes("notes") ||
      lower.includes("textbook")
    ) {
      setCategory("Books")
    } else if (
      lower.includes("laptop") ||
      lower.includes("calc") ||
      lower.includes("mouse") ||
      lower.includes("charger") ||
      lower.includes("headphone") ||
      lower.includes("lamp") ||
      lower.includes("phone") ||
      lower.includes("arduino") ||
      lower.includes("usb")
    ) {
      setCategory("Electronics")
    } else if (
      lower.includes("chair") ||
      lower.includes("table") ||
      lower.includes("desk") ||
      lower.includes("rack") ||
      lower.includes("shelf") ||
      lower.includes("mattress")
    ) {
      setCategory("Furniture")
    } else if (
      lower.includes("pen") ||
      lower.includes("drafter") ||
      lower.includes("scale") ||
      lower.includes("sheet") ||
      lower.includes("compass") ||
      lower.includes("marker") ||
      lower.includes("notebook")
    ) {
      setCategory("Stationery")
    }
  }

  // Helper button to draft a clean student-friendly description
  const handleDraftDescription = () => {
    if (!title.trim()) {
      setError("Enter an item title first to generate a draft description.")
      return
    }
    setError("")
    const draft = `Selling my ${title} in ${condition.toLowerCase()} condition. Used carefully during semester coursework. ${
      type === "For Sale"
        ? `Asking for ₹${price || "a fair campus price"}, open to reasonable offers.`
        : type === "Free"
        ? "Giving away for free to anyone on campus who needs it."
        : "Looking to exchange this for semester textbooks or study accessories."
    } Available for pickup around campus library or student center.`
    setDescription(draft)
  }

  // Upload up to MAX_LISTING_IMAGES photos to /api/upload -> /public/uploads
  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(e.target.files || [])
    e.target.value = ""
    if (selectedFiles.length === 0) return

    const remainingSlots = MAX_LISTING_IMAGES - imageUrls.length
    if (remainingSlots <= 0) {
      setError(`You already attached the maximum of ${MAX_LISTING_IMAGES} photos.`)
      return
    }

    const filesToUpload = selectedFiles.slice(0, remainingSlots)
    if (selectedFiles.length > remainingSlots) {
      setError(`Only ${remainingSlots} more photo(s) can be added (max ${MAX_LISTING_IMAGES}).`)
    } else {
      setError("")
    }

    setUploadingImages(true)
    setUploadNote("")
    try {
      const originalBytes = filesToUpload.reduce((sum, f) => sum + f.size, 0)
      const compressedFiles = await Promise.all(filesToUpload.map(compressImageFile))
      const compressedBytes = compressedFiles.reduce((sum, f) => sum + f.size, 0)

      const uploadForm = new FormData()
      for (const file of compressedFiles) {
        uploadForm.append("files", file)
      }

      const res = await fetch("/api/upload", {
        method: "POST",
        body: uploadForm,
      })

      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "Could not upload images.")
        return
      }

      if (Array.isArray(data.urls)) {
        setImageUrls((prev) => [...prev, ...data.urls].slice(0, MAX_LISTING_IMAGES))
        const formatKb = (bytes: number) =>
          bytes >= 1024 * 1024
            ? `${(bytes / (1024 * 1024)).toFixed(1)} MB`
            : `${Math.max(1, Math.round(bytes / 1024))} KB`

        if (compressedBytes < originalBytes) {
          setUploadNote(
            `Uploaded ${data.urls.length} photo(s) (compressed from ${formatKb(
              originalBytes
            )} to ${formatKb(compressedBytes)}).`
          )
        } else {
          setUploadNote(`Uploaded ${data.urls.length} photo(s) to /public/uploads.`)
        }
      }
    } catch {
      setError("Upload failed. Please check your connection and try again.")
    } finally {
      setUploadingImages(false)
    }
  }

  const handleRemoveImage = (indexToRemove: number) => {
    setImageUrls((prev) => prev.filter((_, idx) => idx !== indexToRemove))
  }

  const handleMoveImage = (index: number, direction: -1 | 1) => {
    const target = index + direction
    if (target < 0 || target >= imageUrls.length) return
    setImageUrls((prev) => {
      const next = [...prev]
      const temp = next[index]
      next[index] = next[target]
      next[target] = temp
      return next
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (title.trim().length < 3) {
      setError("Title must be at least 3 characters long.")
      return
    }
    if (description.trim().length < 10) {
      setError("Description must be at least 10 characters long.")
      return
    }
    if (type === "For Sale" && (!price || Number(price) < 0 || isNaN(Number(price)))) {
      setError("Please enter a valid price in ₹ for items listed For Sale.")
      return
    }

    setLoading(true)

    const formData = new FormData()
    formData.append("title", title.trim())
    formData.append("description", description.trim())
    formData.append("category", category)
    formData.append("condition", condition)
    formData.append("type", type)
    if (type === "For Sale") {
      formData.append("price", price)
    }
    for (const url of imageUrls) {
      formData.append("imageUrls", url)
    }
    if (isEditing) {
      formData.append("status", status)
    }

    try {
      const result =
        isEditing && initialData?.id
          ? await updateListing(initialData.id, formData)
          : await createListing(formData)

      if (result.error) {
        setError(result.error)
        setLoading(false)
        return
      }

      if (result.listingId) {
        router.push(`/listings/${result.listingId}`)
        router.refresh()
      } else {
        router.push("/dashboard")
        router.refresh()
      }
    } catch {
      setError("An unexpected error occurred. Please try again.")
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-4 rounded-xl">
          {error}
        </div>
      )}

      {/* Title */}
      <div>
        <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
          Item title *
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => handleTitleChange(e.target.value)}
          required
          minLength={3}
          placeholder="e.g. Introduction to Algorithms 4th Edition (CLRS)"
          className="w-full h-11 px-3.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900"
        />
        <p className="text-[11px] text-slate-500 mt-1">
          Tip: Mention edition, model, or brand — we&apos;ll suggest a matching category automatically.
        </p>
      </div>

      {/* Category, Condition, Type row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            Category *
          </label>
          <div className="relative">
            <select
              value={category}
              onChange={(e) => {
                setCategoryTouched(true)
                setCategory(e.target.value)
              }}
              className="w-full h-11 pl-3.5 pr-8 appearance-none bg-white border border-slate-300 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 cursor-pointer"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            Condition *
          </label>
          <div className="relative">
            <select
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
              className="w-full h-11 pl-3.5 pr-8 appearance-none bg-white border border-slate-300 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 cursor-pointer"
            >
              {CONDITIONS.map((cond) => (
                <option key={cond} value={cond}>
                  {cond}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            Listing type *
          </label>
          <div className="relative">
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full h-11 pl-3.5 pr-8 appearance-none bg-white border border-slate-300 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 cursor-pointer"
            >
              {LISTING_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          </div>
        </div>
      </div>

      {/* Conditionally visible Price field (Only required for "For Sale") */}
      {type === "For Sale" ? (
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            Price (₹) *
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 font-bold text-sm">
              ₹
            </span>
            <input
              type="number"
              min="0"
              step="1"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
              placeholder="e.g. 450"
              className="w-full h-11 pl-8 pr-3.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900"
            />
          </div>
        </div>
      ) : (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 text-xs p-3.5 rounded-xl flex items-center gap-2">
          <Tag className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            {type === "Free"
              ? "This item will be marked as Free. No price is required."
              : "This item is listed for Exchange. Mention what you'd like in return in the description."}
          </span>
        </div>
      )}

      {/* Status (Visible when editing an existing listing) */}
      {isEditing && (
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            Marketplace status
          </label>
          <div className="relative">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full h-11 pl-3.5 pr-8 appearance-none bg-white border border-slate-300 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900 cursor-pointer"
            >
              {LISTING_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          </div>
        </div>
      )}

      {/* Description */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
            Description *
          </label>
          <button
            type="button"
            onClick={handleDraftDescription}
            className="inline-flex items-center gap-1.5 text-xs text-amber-800 hover:text-amber-900 font-semibold bg-amber-50 hover:bg-amber-100 border border-amber-200/80 px-3 py-1.5 rounded-lg transition cursor-pointer min-h-[36px]"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>Draft description</span>
          </button>
        </div>
        <textarea
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
          minLength={10}
          placeholder="Describe your item, how long it was used, any defects or highlights, and preferred pickup spot on campus..."
          className="w-full p-3.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 resize-y"
        />
      </div>

      {/* Multi-Image Upload (up to 5 photos stored locally in /public/uploads) */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
            Photos (up to {MAX_LISTING_IMAGES})
          </label>
          <span className="text-xs font-semibold text-slate-500">
            {imageUrls.length} / {MAX_LISTING_IMAGES} uploaded
          </span>
        </div>

        <div className="space-y-3">
          {imageUrls.length < MAX_LISTING_IMAGES && (
            <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-slate-300 hover:border-slate-400 bg-slate-50/70 hover:bg-slate-50 rounded-2xl p-6 text-center cursor-pointer transition">
              {uploadingImages ? (
                <>
                  <Loader2 className="w-6 h-6 text-slate-600 animate-spin" />
                  <span className="text-xs font-semibold text-slate-700">
                    Compressing & saving photos to /public/uploads...
                  </span>
                </>
              ) : (
                <>
                  <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700 shadow-2xs">
                    <Upload className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-sm font-semibold text-slate-900 block">
                      Click to upload photos
                    </span>
                    <span className="text-xs text-slate-500">
                      JPG, PNG, WebP or GIF (max 5 MB each, up to {MAX_LISTING_IMAGES - imageUrls.length} more)
                    </span>
                  </div>
                </>
              )}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                multiple
                disabled={uploadingImages}
                onChange={handleFilesSelected}
                className="hidden"
              />
            </label>
          )}

          {uploadNote && (
            <p className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl">
              {uploadNote}
            </p>
          )}

          {/* Uploaded photos grid with reorder & remove controls */}
          {imageUrls.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {imageUrls.map((url, index) => (
                <div
                  key={`${url}-${index}`}
                  className="group relative aspect-[4/3] rounded-xl overflow-hidden border border-slate-200 bg-slate-100"
                >
                  <Image
                    src={url}
                    alt={`Listing photo ${index + 1}`}
                    fill
                    unoptimized={url.endsWith(".svg")}
                    className="object-cover"
                  />

                  {index === 0 && (
                    <span className="absolute top-1.5 left-1.5 px-2 py-0.5 rounded-md bg-amber-400 text-slate-900 text-[10px] font-bold shadow-xs">
                      Cover
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => handleRemoveImage(index)}
                    className="absolute top-1.5 right-1.5 w-6 h-6 bg-slate-900/80 hover:bg-rose-600 text-white rounded-full flex items-center justify-center cursor-pointer transition"
                    title="Remove photo"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>

                  {imageUrls.length > 1 && (
                    <div className="absolute bottom-1.5 inset-x-1.5 flex items-center justify-between gap-1">
                      <button
                        type="button"
                        onClick={() => handleMoveImage(index, -1)}
                        disabled={index === 0}
                        className="w-6 h-6 rounded-md bg-white/90 text-slate-800 flex items-center justify-center text-xs shadow-xs disabled:opacity-30 cursor-pointer"
                        title="Move left"
                      >
                        <ArrowLeft className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveImage(index, 1)}
                        disabled={index === imageUrls.length - 1}
                        className="w-6 h-6 rounded-md bg-white/90 text-slate-800 flex items-center justify-center text-xs shadow-xs disabled:opacity-30 cursor-pointer"
                        title="Move right"
                      >
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Submit Button */}
      <div className="pt-4 border-t border-slate-200 flex flex-col-reverse sm:flex-row items-stretch sm:items-center sm:justify-end gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="px-4 py-2.5 border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium text-sm rounded-xl transition cursor-pointer text-center"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading || uploadingImages}
          className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm rounded-xl transition shadow-sm disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer text-center"
        >
          {loading ? "Saving..." : isEditing ? "Save changes" : "Publish item"}
        </button>
      </div>
    </form>
  )
}
