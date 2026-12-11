"use server"

import { revalidatePath } from "next/cache"
import { getCurrentUser } from "@/lib/session"
import { prisma } from "@/lib/prisma"
import { isValidObjectId } from "@/lib/utils"

// Send an enquiry or optional price offer on a listing (non-owners only)
export async function createEnquiry(formData: FormData) {
  const user = await getCurrentUser()
  if (!user?.id) {
    return { error: "Please log in to contact the seller.", success: false }
  }

  const listingId = (formData.get("listingId") as string) || ""
  const message = ((formData.get("message") as string) || "").trim()
  const offerPriceRaw = ((formData.get("offerPrice") as string) || "").trim()

  if (!isValidObjectId(listingId)) {
    return { error: "Invalid listing ID.", success: false }
  }

  if (message.length < 5) {
    return { error: "Message must be at least 5 characters long.", success: false }
  }

  let offerPrice: number | null = null
  if (offerPriceRaw) {
    const parsed = Number(offerPriceRaw)
    if (!Number.isInteger(parsed) || parsed <= 0) {
      return { error: "Offer price must be a positive whole number.", success: false }
    }
    offerPrice = parsed
  }

  const listing = await prisma.listing.findUnique({
    where: { id: listingId },
    include: { seller: true },
  })

  if (!listing) {
    return { error: "Listing not found.", success: false }
  }

  if (listing.sellerId === user.id) {
    return { error: "You cannot send an enquiry on your own listing.", success: false }
  }

  if (!listing.isActive || listing.status === "Sold") {
    return { error: "This listing is no longer open for enquiries.", success: false }
  }

  try {
    const enquiry = await prisma.enquiry.create({
      data: {
        message,
        offerPrice,
        listingId,
        buyerId: user.id,
        status: "Pending",
      },
    })

    // Notify the seller of the incoming enquiry/offer
    await prisma.notification.create({
      data: {
        userId: listing.sellerId,
        text: `${user.name || "A student"} sent an enquiry${
          offerPrice ? ` (offer: ₹${offerPrice})` : ""
        } on "${listing.title}"`,
        link: "/dashboard/enquiries",
        read: false,
      },
    })

    revalidatePath(`/listings/${listingId}`)
    revalidatePath("/dashboard/enquiries")
    revalidatePath("/dashboard/notifications")
    return { success: true, enquiryId: enquiry.id }
  } catch (error) {
    console.error("Error creating enquiry:", error)
    return { error: "Could not send enquiry. Please try again.", success: false }
  }
}

// Seller accepts or rejects a pending enquiry with an optional reply note
export async function respondToEnquiry(data: {
  enquiryId: string
  status: "Accepted" | "Rejected"
  reply?: string
}) {
  const user = await getCurrentUser()
  if (!user?.id) {
    return { error: "Authentication required.", success: false }
  }

  const { enquiryId, status, reply } = data

  if (!isValidObjectId(enquiryId)) {
    return { error: "Enquiry not found.", success: false }
  }

  const enquiry = await prisma.enquiry.findUnique({
    where: { id: enquiryId },
    include: {
      listing: true,
      buyer: true,
    },
  })

  if (!enquiry) {
    return { error: "Enquiry not found.", success: false }
  }

  if (enquiry.listing.sellerId !== user.id) {
    return { error: "Only the seller can respond to this enquiry.", success: false }
  }

  if (enquiry.status !== "Pending") {
    return {
      error: `This enquiry has already been ${enquiry.status.toLowerCase()}.`,
      success: false,
    }
  }

  try {
    await prisma.enquiry.update({
      where: { id: enquiryId },
      data: {
        status,
        reply: reply?.trim() || null,
      },
    })

    // Accepting an offer automatically reserves the listing if it's still Available
    if (status === "Accepted" && enquiry.listing.status === "Available") {
      await prisma.listing.update({
        where: { id: enquiry.listingId },
        data: { status: "Reserved" },
      })
    }

    // Notify the buyer of the seller's decision
    await prisma.notification.create({
      data: {
        userId: enquiry.buyerId,
        text: `${user.name || "Seller"} ${status.toLowerCase()} your enquiry on "${enquiry.listing.title}"`,
        link: `/listings/${enquiry.listingId}`,
        read: false,
      },
    })

    revalidatePath("/")
    revalidatePath("/favorites")
    revalidatePath(`/listings/${enquiry.listingId}`)
    revalidatePath(`/sellers/${enquiry.listing.sellerId}`)
    revalidatePath("/dashboard")
    revalidatePath("/dashboard/enquiries")
    revalidatePath("/dashboard/notifications")
    return { success: true }
  } catch (error) {
    console.error("Error responding to enquiry:", error)
    return { error: "Could not update enquiry status.", success: false }
  }
}

// Buyer withdraws their own pending enquiry
export async function withdrawEnquiry(enquiryId: string) {
  const user = await getCurrentUser()
  if (!user?.id) {
    return { error: "Authentication required.", success: false }
  }

  if (!isValidObjectId(enquiryId)) {
    return { error: "Enquiry not found.", success: false }
  }

  const enquiry = await prisma.enquiry.findUnique({
    where: { id: enquiryId },
    include: { listing: { select: { sellerId: true, title: true } } },
  })

  if (!enquiry) {
    return { error: "Enquiry not found.", success: false }
  }

  if (enquiry.buyerId !== user.id) {
    return { error: "Only the buyer can withdraw this enquiry.", success: false }
  }

  if (enquiry.status !== "Pending") {
    return { error: "Only pending enquiries can be withdrawn.", success: false }
  }

  try {
    await prisma.enquiry.update({
      where: { id: enquiryId },
      data: { status: "Withdrawn" },
    })

    revalidatePath(`/listings/${enquiry.listingId}`)
    revalidatePath("/dashboard/enquiries")
    revalidatePath("/dashboard")
    return { success: true }
  } catch (error) {
    console.error("Error withdrawing enquiry:", error)
    return { error: "Could not withdraw enquiry.", success: false }
  }
}
