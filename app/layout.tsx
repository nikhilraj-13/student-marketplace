import type { Metadata, Viewport } from "next"
import { Suspense } from "react"
import "./globals.css"
import { Header } from "@/components/Header"
import { Footer } from "@/components/Footer"

export const metadata: Metadata = {
  title: "CampusSwap | Second-Hand Student Marketplace",
  description:
    "Buy, sell, and exchange textbooks, electronics, furniture, and campus essentials safely within your college community.",
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#0f172a",
}

function HeaderSkeleton() {
  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-7xl 2xl:max-w-screen-2xl mx-auto px-3.5 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-slate-900 text-amber-400 font-black flex items-center justify-center text-base">
            CS
          </div>
          <span className="font-bold text-lg text-slate-900 leading-tight tracking-tight">
            Campus<span className="text-amber-500">Swap</span>
          </span>
        </div>
        <div className="w-24 h-8 bg-slate-100 rounded-lg animate-pulse" />
      </div>
    </header>
  )
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="h-full antialiased light" style={{ colorScheme: "light" }}>
      <body className="min-h-dvh flex flex-col bg-slate-50 text-slate-900 font-sans light">
        <Suspense fallback={<HeaderSkeleton />}>
          <Header />
        </Suspense>
        <main className="flex-1 flex flex-col">{children}</main>
        <Footer />
      </body>
    </html>
  )
}
