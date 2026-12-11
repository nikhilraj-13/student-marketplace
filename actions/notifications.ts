"use server"

import { revalidatePath } from "next/cache"
import { getCurrentUser } from "@/lib/session"
import { prisma } from "@/lib/prisma"
import { isValidObjectId } from "@/lib/utils"

// Mark a single notification as read (owner only)
export async function markNotificationAsRead(id: string) {
  const user = await getCurrentUser()
  if (!user?.id) {
    return { error: "Authentication required.", success: false }
  }

  if (!isValidObjectId(id)) {
    return { error: "Notification not found.", success: false }
  }

  const notification = await prisma.notification.findUnique({
    where: { id },
  })

  if (!notification || notification.userId !== user.id) {
    return { error: "Notification not found.", success: false }
  }

  try {
    await prisma.notification.update({
      where: { id },
      data: { read: true },
    })

    revalidatePath("/")
    revalidatePath("/dashboard/notifications")
    return { success: true }
  } catch (error) {
    console.error("Error marking notification read:", error)
    return { error: "Could not update notification.", success: false }
  }
}

// Mark all unread notifications for the logged-in student as read
export async function markAllNotificationsAsRead() {
  const user = await getCurrentUser()
  if (!user?.id) {
    return { error: "Authentication required.", success: false }
  }

  try {
    await prisma.notification.updateMany({
      where: {
        userId: user.id,
        read: false,
      },
      data: { read: true },
    })

    revalidatePath("/")
    revalidatePath("/dashboard/notifications")
    return { success: true }
  } catch (error) {
    console.error("Error marking all notifications read:", error)
    return { error: "Could not update notifications.", success: false }
  }
}
