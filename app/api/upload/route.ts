import { NextResponse } from "next/server"
import path from "node:path"
import { mkdir, writeFile } from "node:fs/promises"
import crypto from "node:crypto"
import { put } from "@vercel/blob"
import { getCurrentUser } from "@/lib/session"
import { MAX_LISTING_IMAGES } from "@/lib/constants"

const ALLOWED_TYPES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/jpg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
}

const MAX_FILE_SIZE_BYTES = 4.5 * 1024 * 1024 // Stay within Vercel serverless request limits

// Upload up to 5 listing photos to Vercel Blob (when configured) or local /public/uploads in dev
export async function POST(req: Request) {
  const user = await getCurrentUser()
  if (!user?.id) {
    return NextResponse.json(
      { error: "You must be logged in to upload images." },
      { status: 401 }
    )
  }

  try {
    const formData = await req.formData()
    const files = formData
      .getAll("files")
      .filter((entry): entry is File => entry instanceof File && entry.size > 0)

    if (files.length === 0) {
      return NextResponse.json(
        { error: "Please select at least one image file to upload." },
        { status: 400 }
      )
    }

    if (files.length > MAX_LISTING_IMAGES) {
      return NextResponse.json(
        { error: `You can upload at most ${MAX_LISTING_IMAGES} images per listing.` },
        { status: 400 }
      )
    }

    const useVercelBlob = Boolean(process.env.BLOB_READ_WRITE_TOKEN)
    if (!useVercelBlob && process.env.VERCEL) {
      return NextResponse.json(
        {
          error:
            "Cloud storage is not configured. Connect a Vercel Blob store (BLOB_READ_WRITE_TOKEN) in your Vercel project settings.",
        },
        { status: 500 }
      )
    }

    const uploadedUrls: string[] = []
    const uploadsDir = path.join(process.cwd(), "public", "uploads")
    if (!useVercelBlob) {
      await mkdir(uploadsDir, { recursive: true })
    }

    for (const file of files) {
      const ext = ALLOWED_TYPES[file.type]
      if (!ext) {
        return NextResponse.json(
          {
            error: `Unsupported file type (${file.type || "unknown"}). Use JPG, PNG, WebP, or GIF.`,
          },
          { status: 400 }
        )
      }

      if (file.size > MAX_FILE_SIZE_BYTES) {
        return NextResponse.json(
          { error: `"${file.name}" is larger than 4.5 MB. Please choose a smaller image.` },
          { status: 400 }
        )
      }

      const filename = `listing-${Date.now()}-${crypto.randomUUID()}.${ext}`

      if (useVercelBlob) {
        const blob = await put(`campusswap/${filename}`, file, {
          access: "public",
          contentType: file.type,
        })
        uploadedUrls.push(blob.url)
      } else {
        const filePath = path.join(uploadsDir, filename)
        const arrayBuffer = await file.arrayBuffer()
        await writeFile(filePath, Buffer.from(arrayBuffer))
        uploadedUrls.push(`/uploads/${filename}`)
      }
    }

    return NextResponse.json({ urls: uploadedUrls }, { status: 201 })
  } catch (error) {
    console.error("Image upload error:", error)
    return NextResponse.json(
      { error: "Failed to save uploaded images. Please try again." },
      { status: 500 }
    )
  }
}
