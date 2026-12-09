// Shared marketplace constants and TypeScript types for CampusSwap

export const CATEGORIES = [
  "Books",
  "Electronics",
  "Furniture",
  "Stationery",
  "Other",
] as const

export type Category = (typeof CATEGORIES)[number]

export const CONDITIONS = [
  "New",
  "Like New",
  "Good",
  "Fair",
] as const

export type Condition = (typeof CONDITIONS)[number]

export const LISTING_TYPES = [
  "For Sale",
  "Free",
  "Exchange",
] as const

export type ListingType = (typeof LISTING_TYPES)[number]

export const LISTING_STATUSES = [
  "Available",
  "Reserved",
  "Sold",
] as const

export type ListingStatus = (typeof LISTING_STATUSES)[number]

export const ENQUIRY_STATUSES = [
  "Pending",
  "Accepted",
  "Rejected",
  "Withdrawn",
] as const

export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number]

export const SORT_OPTIONS = [
  { label: "Newest", value: "newest" },
  { label: "Price: Low to High", value: "price_asc" },
  { label: "Price: High to Low", value: "price_desc" },
  { label: "Relevance", value: "relevance" },
] as const

export type SortOption = (typeof SORT_OPTIONS)[number]["value"]

export const CONTACT_PREFERENCES = [
  "in-app only",
  "email",
  "phone",
] as const

export type ContactPreference = (typeof CONTACT_PREFERENCES)[number]

export const MAX_LISTING_IMAGES = 5
