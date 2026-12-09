import { auth } from "@/lib/auth"

// Helper to get the current authenticated session user on the server
export async function getCurrentUser() {
  const session = await auth()
  if (!session?.user?.id) {
    return null
  }
  return session.user
}
