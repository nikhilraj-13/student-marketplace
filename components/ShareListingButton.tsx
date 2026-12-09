"use client"

import { useEffect, useState } from "react"
import QRCode from "qrcode"
import { Check, Copy, Download, QrCode, X } from "lucide-react"

interface ShareListingButtonProps {
  listingId: string
  listingTitle: string
}

export function ShareListingButton({
  listingId,
  listingTitle,
}: ShareListingButtonProps) {
  const [open, setOpen] = useState(false)
  const [shareUrl, setShareUrl] = useState("")
  const [qrDataUrl, setQrDataUrl] = useState("")
  const [copied, setCopied] = useState(false)

  // Close modal with Escape key
  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false)
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [open])

  const handleOpen = async () => {
    const url = `${window.location.origin}/listings/${listingId}`
    setShareUrl(url)
    setOpen(true)

    try {
      const dataUrl = await QRCode.toDataURL(url, {
        width: 280,
        margin: 2,
        color: {
          dark: "#0f172a",
          light: "#ffffff",
        },
      })
      setQrDataUrl(dataUrl)
    } catch (err) {
      console.error("QR generation failed:", err)
    }
  }

  const handleCopy = async () => {
    if (!shareUrl) return
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Ignore clipboard errors cleanly
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 hover:text-slate-900 text-sm font-semibold transition cursor-pointer shadow-sm"
        title="Share listing or generate QR code"
      >
        <QrCode className="w-4 h-4 text-slate-600" />
        <span>Share QR</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="share-qr-title"
        >
          <div
            className="w-full max-w-sm bg-white rounded-3xl border border-slate-200 p-6 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 id="share-qr-title" className="text-base font-bold text-slate-900">
                  Share this listing
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                  {listingTitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close share dialog"
                className="w-8 h-8 rounded-full hover:bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 flex flex-col items-center justify-center">
              {qrDataUrl ? (
                // Using native img for generated base64 QR data URL
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={qrDataUrl}
                  alt={`QR code for ${listingTitle}`}
                  className="w-48 h-48 rounded-xl bg-white p-2 border border-slate-200 shadow-xs"
                />
              ) : (
                <div className="w-48 h-48 rounded-xl bg-slate-200 animate-pulse" />
              )}
              <span className="text-[11px] text-slate-500 mt-3 text-center">
                Scan with any phone camera to open this listing on CampusSwap
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl transition cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy link</span>
                  </>
                )}
              </button>

              {qrDataUrl && (
                <a
                  href={qrDataUrl}
                  download={`campusswap-${listingId}.png`}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[42px] px-3 py-2 bg-amber-400 hover:bg-amber-500 text-slate-900 text-xs font-bold rounded-xl transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download QR</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}
