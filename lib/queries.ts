import { prisma } from "@/lib/prisma"
import { getCurrentUser } from "@/lib/session"
import { isValidObjectId } from "@/lib/utils"
import type { Prisma } from "@prisma/client"

export interface MarketplaceFilters {
  q?: string
  category?: string
  condition?: string
  type?: string
  minPrice?: number
  maxPrice?: number
  sort?: string
}

// Get unread notification count for a student
export async function getUnreadNotificationsCount(userId: string): Promise<number> {
  if (!isValidObjectId(userId)) return 0
  try {
    return await prisma.notification.count({
      where: {
        userId,
        read: false,
      },
    })
  } catch (error) {
    console.error("Error fetching unread notifications count:", error)
    return 0
  }
}

// Get recent notifications for the header bell dropdown
export async function getRecentNotifications(userId: string, limit: number = 6) {
  if (!isValidObjectId(userId)) return []
  try {
    return await prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: limit,
    })
  } catch (error) {
    console.error("Error fetching recent notifications:", error)
    return []
  }
}

// Get user profile details
export async function getUserProfile(userId: string) {
  if (!isValidObjectId(userId)) return null
  return await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      bio: true,
      phone: true,
      contactPreference: true,
      createdAt: true,
    },
  })
}

// Helper to get a student's active favorite listing IDs as a Set
async function getUserFavoriteIdSet(userId?: string): Promise<Set<string>> {
  if (!isValidObjectId(userId)) return new Set()
  const userFavorites = await prisma.favorite.findMany({
    where: { userId, listingId: { not: null } },
    select: { listingId: true },
  })
  return new Set(
    userFavorites.map((f) => f.listingId).filter((id): id is string => Boolean(id))
  )
}

// Fetch active & available listings with search, filters, and sorting
export async function getMarketplaceListings(filters: MarketplaceFilters) {
  const { q, category, condition, type, minPrice, maxPrice, sort = "newest" } = filters

  const priceFilter: Prisma.IntNullableFilter = {}
  if (minPrice !== undefined && !isNaN(minPrice)) {
    priceFilter.gte = minPrice
  }
  if (maxPrice !== undefined && !isNaN(maxPrice)) {
    priceFilter.lte = maxPrice
  }

  const where: Prisma.ListingWhereInput = {
    isActive: true,
    status: "Available",
    ...(Object.keys(priceFilter).length > 0 ? { price: priceFilter } : {}),
  }

  if (category && category.trim()) {
    where.category = category.trim()
  }

  if (condition && condition.trim()) {
    where.condition = condition.trim()
  }

  if (type && type.trim()) {
    where.type = type.trim()
  }

  if (q && q.trim()) {
    const term = q.trim()
    where.OR = [
      { title: { contains: term, mode: "insensitive" } },
      { description: { contains: term, mode: "insensitive" } },
    ]
  }

  const listings = await prisma.listing.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      images: { orderBy: { order: "asc" } },
      seller: {
        select: {
          id: true,
          name: true,
          contactPreference: true,
        },
      },
    },
  })

  const currentUser = await getCurrentUser()
  const userFavoriteIds = await getUserFavoriteIdSet(currentUser?.id)

  let result = listings.map((item) => ({
    ...item,
    imageUrl: item.images[0]?.url ?? null,
    isFavorited: userFavoriteIds.has(item.id),
  }))

  // Sort deterministically by price (treating Free as ₹0, and placing Exchange at the end)
  if (sort === "price_asc") {
    result = [...result].sort((a, b) => {
      const aPrice = a.type === "Free" ? 0 : (a.price ?? Number.MAX_SAFE_INTEGER)
      const bPrice = b.type === "Free" ? 0 : (b.price ?? Number.MAX_SAFE_INTEGER)
      if (aPrice !== bPrice) return aPrice - bPrice
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    })
  } else if (sort === "price_desc") {
    result = [...result].sort((a, b) => {
      const aPrice = a.type === "Free" ? 0 : (a.price ?? -1)
      const bPrice = b.type === "Free" ? 0 : (b.price ?? -1)
      if (aPrice !== bPrice) return bPrice - aPrice
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    })
  } else if (sort === "relevance" && q && q.trim()) {
    const phrase = q.trim().toLowerCase()
    const words = phrase.split(/\s+/).filter(Boolean)

    result = [...result].sort((a, b) => {
      const scoreItem = (item: typeof a) => {
        const title = item.title.toLowerCase()
        const desc = item.description.toLowerCase()
        let score = 0
        if (title.includes(phrase)) score += 4
        if (desc.includes(phrase)) score += 2
        for (const word of words) {
          if (title.includes(word)) score += 2
          if (desc.includes(word)) score += 1
        }
        return score
      }

      const aScore = scoreItem(a)
      const bScore = scoreItem(b)
      if (bScore !== aScore) return bScore - aScore
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    })
  }

  return result
}

// Fetch single listing details with images, seller info, buyer's prior enquiries, and favorite status
export async function getListingDetails(id: string) {
  if (!isValidObjectId(id)) return null

  const listing = await prisma.listing.findUnique({
    where: { id },
    include: {
      images: { orderBy: { order: "asc" } },
      seller: {
        select: {
          id: true,
          name: true,
          email: true,
          bio: true,
          phone: true,
          contactPreference: true,
          createdAt: true,
        },
      },
    },
  })

  if (!listing) return null

  const currentUser = await getCurrentUser()
  let isFavorited = false
  let buyerEnquiries: Awaited<ReturnType<typeof prisma.enquiry.findMany>> = []

  if (currentUser?.id && isValidObjectId(currentUser.id)) {
    const fav = await prisma.favorite.findFirst({
      where: {
        userId: currentUser.id,
        listingId: listing.id,
      },
    })
    isFavorited = Boolean(fav)

    buyerEnquiries = await prisma.enquiry.findMany({
      where: {
        listingId: listing.id,
        buyerId: currentUser.id,
      },
      orderBy: { createdAt: "desc" },
    })
  }

  return {
    ...listing,
    imageUrl: listing.images[0]?.url ?? null,
    isFavorited,
    buyerEnquiries,
    isOwner: currentUser?.id === listing.sellerId,
    currentUserId: currentUser?.id,
  }
}

// Fetch similar listings: same category, closest price, active and available, max 4
export async function getSimilarListings(
  category: string,
  currentId: string,
  currentPrice?: number | null
) {
  if (!isValidObjectId(currentId)) return []
  const candidates = await prisma.listing.findMany({
    where: {
      category,
      id: { not: currentId },
      isActive: true,
      status: "Available",
    },
    orderBy: { createdAt: "desc" },
    include: {
      images: { orderBy: { order: "asc" } },
      seller: {
        select: {
          id: true,
          name: true,
          contactPreference: true,
        },
      },
    },
  })

  // Sort by closest price when current listing has a price
  const sorted =
    typeof currentPrice === "number"
      ? [...candidates].sort((a, b) => {
          const diffA = typeof a.price === "number" ? Math.abs(a.price - currentPrice) : Number.MAX_SAFE_INTEGER
          const diffB = typeof b.price === "number" ? Math.abs(b.price - currentPrice) : Number.MAX_SAFE_INTEGER
          return diffA - diffB
        })
      : candidates

  const similar = sorted.slice(0, 4)

  const currentUser = await getCurrentUser()
  const userFavoriteIds = await getUserFavoriteIdSet(currentUser?.id)

  return similar.map((item) => ({
    ...item,
    imageUrl: item.images[0]?.url ?? null,
    isFavorited: userFavoriteIds.has(item.id),
  }))
}

// Fetch user's favorites safely (handles sold, deactivated, and deleted listings)
export async function getUserFavorites(userId: string) {
  if (!isValidObjectId(userId)) return []
  const favorites = await prisma.favorite.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: {
      listing: {
        include: {
          images: { orderBy: { order: "asc" } },
          seller: {
            select: {
              id: true,
              name: true,
              contactPreference: true,
            },
          },
        },
      },
    },
  })

  return favorites.map((fav) => ({
    favoriteId: fav.id,
    listingId: fav.listingId,
    savedTitle: fav.savedTitle,
    createdAt: fav.createdAt,
    listing: fav.listing
      ? {
          ...fav.listing,
          imageUrl: fav.listing.images[0]?.url ?? null,
          isFavorited: true,
        }
      : null,
  }))
}

// Fetch seller profile with active items and past/sold listing history
export async function getSellerWithListings(sellerId: string) {
  if (!isValidObjectId(sellerId)) return null
  const seller = await prisma.user.findUnique({
    where: { id: sellerId },
    select: {
      id: true,
      name: true,
      email: true,
      bio: true,
      phone: true,
      contactPreference: true,
      createdAt: true,
    },
  })

  if (!seller) return null

  const listings = await prisma.listing.findMany({
    where: { sellerId },
    orderBy: { createdAt: "desc" },
    include: {
      images: { orderBy: { order: "asc" } },
      seller: {
        select: {
          id: true,
          name: true,
          contactPreference: true,
        },
      },
    },
  })

  const currentUser = await getCurrentUser()
  const userFavoriteIds = await getUserFavoriteIdSet(currentUser?.id)

  const allWithFav = listings.map((item) => ({
    ...item,
    imageUrl: item.images[0]?.url ?? null,
    isFavorited: userFavoriteIds.has(item.id),
  }))

  const activeListings = allWithFav.filter((item) => item.isActive && item.status === "Available")
  const historyListings = allWithFav.filter((item) => !item.isActive || item.status !== "Available")

  return {
    seller,
    activeListings,
    historyListings,
    isSelf: currentUser?.id === seller.id,
  }
}

// Dashboard statistics and user listings
export async function getDashboardData(userId: string) {
  if (!isValidObjectId(userId)) {
    return {
      stats: {
        activeCount: 0,
        reservedCount: 0,
        soldCount: 0,
        inactiveCount: 0,
        pendingEnquiriesCount: 0,
        pendingOffersCount: 0,
      },
      listings: [],
    }
  }
  const listings = await prisma.listing.findMany({
    where: { sellerId: userId },
    orderBy: { createdAt: "desc" },
    include: {
      images: { orderBy: { order: "asc" } },
      _count: {
        select: {
          enquiries: true,
          favorites: true,
        },
      },
    },
  })

  const mappedListings = listings.map((item) => ({
    ...item,
    imageUrl: item.images[0]?.url ?? null,
  }))

  const activeCount = mappedListings.filter((l) => l.isActive && l.status === "Available").length
  const reservedCount = mappedListings.filter((l) => l.status === "Reserved").length
  const soldCount = mappedListings.filter((l) => l.status === "Sold").length
  const inactiveCount = mappedListings.filter((l) => !l.isActive).length

  const pendingEnquiriesCount = await prisma.enquiry.count({
    where: {
      listing: { sellerId: userId },
      status: "Pending",
    },
  })

  const pendingOffersCount = await prisma.enquiry.count({
    where: {
      buyerId: userId,
      status: "Pending",
      offerPrice: { not: null },
    },
  })

  return {
    stats: {
      activeCount,
      reservedCount,
      soldCount,
      inactiveCount,
      pendingEnquiriesCount,
      pendingOffersCount,
    },
    listings: mappedListings,
  }
}

// Enquiries received and sent for user
export async function getUserEnquiries(userId: string) {
  if (!isValidObjectId(userId)) {
    return { received: [], sent: [] }
  }
  const received = await prisma.enquiry.findMany({
    where: {
      listing: { sellerId: userId },
    },
    orderBy: { createdAt: "desc" },
    include: {
      buyer: {
        select: {
          id: true,
          name: true,
          contactPreference: true,
        },
      },
      listing: {
        select: {
          id: true,
          title: true,
          price: true,
          type: true,
          status: true,
          images: { orderBy: { order: "asc" }, take: 1 },
        },
      },
    },
  })

  const sent = await prisma.enquiry.findMany({
    where: {
      buyerId: userId,
    },
    orderBy: { createdAt: "desc" },
    include: {
      listing: {
        select: {
          id: true,
          title: true,
          price: true,
          type: true,
          status: true,
          images: { orderBy: { order: "asc" }, take: 1 },
          seller: {
            select: {
              id: true,
              name: true,
              contactPreference: true,
            },
          },
        },
      },
    },
  })

  return {
    received: received.map((r) => ({
      ...r,
      listing: {
        ...r.listing,
        imageUrl: r.listing.images[0]?.url ?? null,
      },
    })),
    sent: sent.map((s) => ({
      ...s,
      listing: {
        ...s.listing,
        imageUrl: s.listing.images[0]?.url ?? null,
      },
    })),
  }
}

// User notifications
export async function getUserNotifications(userId: string) {
  if (!isValidObjectId(userId)) return []
  return await prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  })
}
