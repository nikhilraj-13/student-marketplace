import { auth } from "@/lib/auth"

export default auth((req) => {
  const isLoggedIn = !!req.auth
  const { pathname } = req.nextUrl

  const isProtected =
    pathname.startsWith("/sell") ||
    pathname.startsWith("/dashboard") ||
    pathname.startsWith("/favorites") ||
    (pathname.startsWith("/listings/") && pathname.endsWith("/edit"))

  if (isProtected && !isLoggedIn) {
    const loginUrl = new URL("/login", req.nextUrl.origin)
    loginUrl.searchParams.set("callbackUrl", pathname)
    return Response.redirect(loginUrl)
  }
})

export const config = {
  matcher: [
    "/sell/:path*",
    "/dashboard/:path*",
    "/favorites/:path*",
    "/listings/:id/edit",
  ],
}
