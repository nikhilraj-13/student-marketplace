"use server"

import { revalidatePath } from "next/cache"
import { getCurrentUser } from "@/lib/session"
import { prisma } from "@/lib/prisma"

// Toggle favorite on a listing for the logged-in student
export async function toggleFavorite(listingId: string | null) {
  const user = await getCurrentUser()

  if (!user?.id) {
    return { error: "Please log in to save favorites.", success: false }
  }

  if (!listingId) {
    return { error: "Listing ID is required.", success: false }
  }

  try {
    const existing = await prisma.favorite.findUnique({
      where: {
        userId_listingId: {
          userId: user.id,
          listingId,
        },
      },
    })

    if (existing) {
      await prisma.favorite.delete({
        where: { id: existing.id },
      })
      revalidatePath("/")
      revalidatePath("/favorites")
      revalidatePath(`/listings/${listingId}`)
      return { favorited: false, success: true }
    } else {
      const listing = await prisma.listing.findUnique({
        where: { id: listingId },
        select: { title: true },
      })

      await prisma.favorite.create({
        data: {
          userId: user.id,
          listingId,
          savedTitle: listing?.title ?? null,
        },
      })
      revalidatePath("/")
      revalidatePath("/favorites")
      revalidatePath(`/listings/${listingId}`)
      return { favorited: true, success: true }
    }
  } catch (error) {
    console.error("Error toggling favorite:", error)
    return { error: "Could not update favorite. Please try again.", success: false }
  }
}

// Remove a favorite row by its Favorite record ID (useful when a listing was deleted)
export async function removeFavoriteById(favoriteId: string) {
  const user = await getCurrentUser()
  if (!user?.id) {
    return { error: "Please log in.", success: false }
  }

  try {
    await prisma.favorite.deleteMany({
      where: {
        id: favoriteId,
        userId: user.id,
      },
    })
    revalidatePath("/favorites")
    return { success: true }
  } catch (error) {
    console.error("Error removing favorite:", error)
    return { error: "Could not remove saved item.", success: false }
  }
}
