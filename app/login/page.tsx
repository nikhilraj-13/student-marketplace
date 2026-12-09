"use client"

import { Suspense, useState } from "react"
import { signIn } from "next-auth/react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"

// Ensure callbackUrl is a safe internal path (prevents open-redirect issues)
function getSafeCallbackUrl(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) {
    return "/"
  }
  return raw
}

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = getSafeCallbackUrl(searchParams.get("callbackUrl"))

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setLoading(true)

    try {
      const result = await signIn("credentials", {
        email: email.toLowerCase().trim(),
        password,
        redirect: false,
      })

      if (result?.error) {
        setError("Invalid email or password.")
      } else {
        router.push(callbackUrl)
        router.refresh()
      }
    } catch {
      setError("Something went wrong. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  // Quick helper to pre-fill one of the 5 seeded demo student accounts
  const fillSampleUser = (sampleEmail: string) => {
    setEmail(sampleEmail)
    setPassword("password123")
  }

  return (
    <div className="w-full max-w-md bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-8">
      <div className="text-center mb-6">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-amber-400 text-slate-900 font-black text-xl mb-3 shadow-xs">
          CS
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Welcome back</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Log in to your CampusSwap account
        </p>
      </div>

      {callbackUrl !== "/" && (
        <div className="mb-4 bg-amber-50 border border-amber-200 text-amber-800 text-xs p-3 rounded-xl">
          Please log in to continue to <span className="font-semibold">{callbackUrl}</span>.
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm p-3 rounded-xl">
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            Campus Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full h-11 px-3.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition"
            placeholder="you@campus.edu"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full h-11 px-3.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 transition"
            placeholder="••••••••"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full h-11 mt-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-sm transition shadow-xs disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center"
        >
          {loading ? "Signing in..." : "Sign in"}
        </button>
      </form>

      {/* Demo credentials shortcut */}
      <div className="mt-6 pt-5 border-t border-slate-100">
        <p className="text-xs font-semibold text-slate-500 mb-2.5">
          Demo students 1-click test login:
        </p>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => fillSampleUser("rohan@campus.edu")}
            className="h-9 px-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center justify-center truncate"
          >
            Rohan Sharma
          </button>
          <button
            type="button"
            onClick={() => fillSampleUser("ananya@campus.edu")}
            className="h-9 px-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center justify-center truncate"
          >
            Ananya Patel
          </button>
          <button
            type="button"
            onClick={() => fillSampleUser("vikram@campus.edu")}
            className="h-9 px-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center justify-center truncate"
          >
            Vikram Rao
          </button>
          <button
            type="button"
            onClick={() => fillSampleUser("priya@campus.edu")}
            className="h-9 px-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center justify-center truncate"
          >
            Priya Nair
          </button>
          <button
            type="button"
            onClick={() => fillSampleUser("kabir@campus.edu")}
            className="col-span-2 h-9 px-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center justify-center truncate"
          >
            Kabir Mehta
          </button>
        </div>
      </div>

      <p className="text-center text-xs sm:text-sm text-slate-600 mt-6">
        Don&apos;t have an account?{" "}
        <Link
          href={
            callbackUrl !== "/"
              ? `/register?callbackUrl=${encodeURIComponent(callbackUrl)}`
              : "/register"
          }
          className="text-slate-900 font-bold hover:underline"
        >
          Register here
        </Link>
      </p>
    </div>
  )
}

export default function LoginPage() {
  return (
    <div className="min-h-dvh flex items-center justify-center bg-slate-50 px-4 py-8 sm:py-12">
      <Suspense fallback={<div className="w-full max-w-md h-96 bg-white rounded-3xl border border-slate-200 animate-pulse" />}>
        <LoginForm />
      </Suspense>
    </div>
  )
}
