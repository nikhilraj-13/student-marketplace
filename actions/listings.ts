"use server"

import path from "node:path"
import { unlink } from "node:fs/promises"
import { del } from "@vercel/blob"
import { revalidatePath } from "next/cache"
import { getCurrentUser } from "@/lib/session"
import { prisma } from "@/lib/prisma"
import { isValidObjectId } from "@/lib/utils"
import {
  CATEGORIES,
  CONDITIONS,
  LISTING_TYPES,
  LISTING_STATUSES,
  MAX_LISTING_IMAGES,
  type Category,
  type Condition,
  type ListingType,
  type ListingStatus,
} from "@/lib/constants"

// Validate common listing inputs across create and edit flows
function validateListingInput(data: {
  title: string
  description: string
  category: string
  condition: string
  type: string
  priceRaw?: string | null
}) {
  const { title, description, category, condition, type, priceRaw } = data

  if (!title || title.trim().length < 3) {
    return { error: "Title must be at least 3 characters long." }
  }

  if (!description || description.trim().length < 10) {
    return { error: "Please provide a description of at least 10 characters." }
  }

  if (!CATEGORIES.includes(category as Category)) {
    return { error: "Please select a valid category." }
  }

  if (!CONDITIONS.includes(condition as Condition)) {
    return { error: "Please select a valid condition." }
  }

  if (!LISTING_TYPES.includes(type as ListingType)) {
    return { error: "Please select a valid listing type." }
  }

  let price: number | null = null
  if (type === "For Sale") {
    const parsed = parseInt(priceRaw || "", 10)
    if (isNaN(parsed) || parsed < 0) {
      return { error: "Please enter a valid price in ₹ for items listed For Sale." }
    }
    price = parsed
  }

  return {
    title: title.trim(),
    description: description.trim(),
    category,
    condition,
    type,
    price,
  }
}

// Parse up to MAX_LISTING_IMAGES image URLs from FormData
function parseImageUrls(formData: FormData): { urls?: string[]; error?: string } {
  const rawEntries = formData
    .getAll("imageUrls")
    .map((v) => (typeof v === "string" ? v.trim() : ""))
    .filter(Boolean)

  // Support legacy single imageUrl field if provided
  const singleUrl = (formData.get("imageUrl") as string | null)?.trim()
  if (rawEntries.length === 0 && singleUrl) {
    rawEntries.push(singleUrl)
  }

  const uniqueUrls = Array.from(new Set(rawEntries))
  if (uniqueUrls.length > MAX_LISTING_IMAGES) {
    return { error: `You can attach up to ${MAX_LISTING_IMAGES} images per listing.` }
  }

  for (const url of uniqueUrls) {
    const isLocalUpload = url.startsWith("/uploads/")
    const isHttpUrl = url.startsWith("https://") || url.startsWith("http://")
    if (!isLocalUpload && !isHttpUrl) {
      return { error: "Each image must be an uploaded file or valid http(s) image URL." }
    }
  }

  return { urls: uniqueUrls }
}

// Clean up user-uploaded images from Vercel Blob or local /public/uploads when deleting a listing
async function cleanupLocalUploads(urls: string[]) {
  const uploadsDir = path.join(process.cwd(), "public", "uploads")
  for (const url of urls) {
    // Delete cloud-hosted Vercel Blob files
    if (
      url.includes(".blob.vercel-storage.com") &&
      process.env.BLOB_READ_WRITE_TOKEN
    ) {
      try {
        await del(url)
      } catch {
        // Ignore missing blob files
      }
      continue
    }

    // Delete local dev uploads (never delete bundled seed-* or product-* assets)
    if (!url.startsWith("/uploads/") || process.env.VERCEL) continue
    const filename = path.basename(url)
    if (filename.startsWith("seed-") || filename.startsWith("product-")) continue
    try {
      await unlink(path.join(uploadsDir, filename))
    } catch {
      // Ignore missing files on disk so deletion never fails
    }
  }
}

// Create a new listing (Authenticated users only)
export async function createListing(formData: FormData) {
  const user = await getCurrentUser()
  if (!user?.id) {
    return { error: "You must be logged in to post a listing.", success: false }
  }

  const title = (formData.get("title") as string) || ""
  const description = (formData.get("description") as string) || ""
  const category = (formData.get("category") as string) || ""
  const condition = (formData.get("condition") as string) || ""
  const type = (formData.get("type") as string) || ""
  const priceRaw = (formData.get("price") as string) || ""

  const validated = validateListingInput({
    title,
    description,
    category,
    condition,
    type,
    priceRaw,
  })
  if (validated.error) {
    return { error: validated.error, success: false }
  }

  const parsedImages = parseImageUrls(formData)
  if (parsedImages.error) {
    return { error: parsedImages.error, success: false }
  }
  const imageUrls = parsedImages.urls ?? []

  try {
    const newListing = await prisma.listing.create({
      data: {
        title: validated.title!,
        description: validated.description!,
        category: validated.category!,
        condition: validated.condition!,
        type: validated.type!,
        price: validated.price,
        sellerId: user.id,
        status: "Available",
        isActive: true,
        ...(imageUrls.length > 0
          ? {
              images: {
                create: imageUrls.map((url, index) => ({
                  url,
                  order: index,
                })),
              },
            }
          : {}),
      },
    })

    revalidatePath("/")
    revalidatePath("/dashboard")
    revalidatePath(`/sellers/${user.id}`)
    return { success: true, listingId: newListing.id }
  } catch (error) {
    console.error("Failed to create listing:", error)
    return { error: "Could not create listing. Please try again.", success: false }
  }
}

// Edit an existing listing (Owner only)
export async function updateListing(id: string, formData: FormData) {
  const user = await getCurrentUser()
  if (!user?.id) {
    return { error: "You must be logged in to update a listing.", success: false }
  }

  if (!isValidObjectId(id)) {
    return { error: "Listing not found.", success: false }
  }

  const existing = await prisma.listing.findUnique({
    where: { id },
  })

  if (!existing) {
    return { error: "Listing not found.", success: false }
  }

  if (existing.sellerId !== user.id) {
    return { error: "Permission denied. Only the seller can edit this listing.", success: false }
  }

  const title = (formData.get("title") as string) || ""
  const description = (formData.get("description") as string) || ""
  const category = (formData.get("category") as string) || ""
  const condition = (formData.get("condition") as string) || ""
  const type = (formData.get("type") as string) || ""
  const priceRaw = (formData.get("price") as string) || ""
  const status = (formData.get("status") as string) || existing.status

  const validated = validateListingInput({
    title,
    description,
    category,
    condition,
    type,
    priceRaw,
  })
  if (validated.error) {
    return { error: validated.error, success: false }
  }

  const parsedImages = parseImageUrls(formData)
  if (parsedImages.error) {
    return { error: parsedImages.error, success: false }
  }
  const imageUrls = parsedImages.urls ?? []

  try {
    await prisma.listing.update({
      where: { id },
      data: {
        title: validated.title!,
        description: validated.description!,
        category: validated.category!,
        condition: validated.condition!,
        type: validated.type!,
        price: validated.price,
        status: LISTING_STATUSES.includes(status as ListingStatus) ? status : existing.status,
        images: {
          deleteMany: {},
          ...(imageUrls.length > 0
            ? {
                create: imageUrls.map((url, index) => ({
                  url,
                  order: index,
                })),
              }
            : {}),
        },
      },
    })

    revalidatePath("/")
    revalidatePath("/dashboard")
    revalidatePath("/favorites")
    revalidatePath(`/listings/${id}`)
    revalidatePath(`/sellers/${user.id}`)
    return { success: true, listingId: id }
  } catch (error) {
    console.error("Failed to update listing:", error)
    return { error: "Could not update listing. Please try again.", success: false }
  }
}

// Change listing status (Available, Reserved, Sold) - Owner only
export async function updateListingStatus(id: string, status: string) {
  const user = await getCurrentUser()
  if (!user?.id) {
    return { error: "Authentication required.", success: false }
  }

  if (!isValidObjectId(id)) {
    return { error: "Listing not found.", success: false }
  }

  if (!LISTING_STATUSES.includes(status as ListingStatus)) {
    return { error: "Invalid status.", success: false }
  }

  const existing = await prisma.listing.findUnique({
    where: { id },
  })

  if (!existing || existing.sellerId !== user.id) {
    return { error: "Only the seller can update the listing status.", success: false }
  }

  try {
    await prisma.listing.update({
      where: { id },
      data: { status },
    })

    revalidatePath("/")
    revalidatePath("/dashboard")
    revalidatePath("/favorites")
    revalidatePath(`/listings/${id}`)
    revalidatePath(`/sellers/${user.id}`)
    return { success: true }
  } catch (error) {
    console.error("Error updating listing status:", error)
    return { error: "Could not update status.", success: false }
  }
}

// Toggle listing active state (Deactivate / Reactivate) - Owner only
export async function toggleListingActive(id: string) {
  const user = await getCurrentUser()
  if (!user?.id) {
    return { error: "Authentication required.", success: false }
  }

  if (!isValidObjectId(id)) {
    return { error: "Listing not found.", success: false }
  }

  const existing = await prisma.listing.findUnique({
    where: { id },
  })

  if (!existing || existing.sellerId !== user.id) {
    return { error: "Only the seller can toggle visibility of this listing.", success: false }
  }

  try {
    const updated = await prisma.listing.update({
      where: { id },
      data: { isActive: !existing.isActive },
    })

    revalidatePath("/")
    revalidatePath("/dashboard")
    revalidatePath("/favorites")
    revalidatePath(`/listings/${id}`)
    revalidatePath(`/sellers/${user.id}`)
    return { success: true, isActive: updated.isActive }
  } catch (error) {
    console.error("Error toggling listing active state:", error)
    return { error: "Could not update listing visibility.", success: false }
  }
}

// Delete listing - Owner only
export async function deleteListing(id: string) {
  const user = await getCurrentUser()
  if (!user?.id) {
    return { error: "Authentication required.", success: false }
  }

  if (!isValidObjectId(id)) {
    return { error: "Listing not found.", success: false }
  }

  const existing = await prisma.listing.findUnique({
    where: { id },
    include: { images: { select: { url: true } } },
  })

  if (!existing || existing.sellerId !== user.id) {
    return { error: "Only the seller can delete this listing.", success: false }
  }

  try {
    // Detach saved favorites so they remain visible as "No longer available"
    await prisma.favorite.updateMany({
      where: { listingId: id },
      data: { listingId: null },
    })

    // Remove child images and enquiries cleanly in MongoDB before deleting listing
    await prisma.listingImage.deleteMany({ where: { listingId: id } })
    await prisma.enquiry.deleteMany({ where: { listingId: id } })

    await prisma.listing.delete({
      where: { id },
    })

    await cleanupLocalUploads(existing.images.map((img) => img.url))

    revalidatePath("/")
    revalidatePath("/dashboard")
    revalidatePath("/favorites")
    revalidatePath(`/sellers/${user.id}`)
    return { success: true }
  } catch (error) {
    console.error("Error deleting listing:", error)
    return { error: "Could not delete listing.", success: false }
  }
}
