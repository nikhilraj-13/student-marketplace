import { NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import { prisma } from "@/lib/prisma"
import { CONTACT_PREFERENCES, type ContactPreference } from "@/lib/constants"

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { name, email, password, bio, phone, contactPreference } = body

    // 1. Validate required fields
    if (!name || typeof name !== "string" || name.trim().length < 2) {
      return NextResponse.json(
        { error: "Name must be at least 2 characters long." },
        { status: 400 }
      )
    }

    if (!email || typeof email !== "string" || !email.includes("@")) {
      return NextResponse.json({ error: "A valid email is required." }, { status: 400 })
    }

    if (!password || typeof password !== "string" || password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters long." },
        { status: 400 }
      )
    }

    const normalizedEmail = email.toLowerCase().trim()
    const validPreference = CONTACT_PREFERENCES.includes(
      contactPreference as ContactPreference
    )
      ? contactPreference
      : "in-app only"

    // 2. Ensure email is not already registered
    const existingUser = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    })

    if (existingUser) {
      return NextResponse.json(
        { error: "An account with this email already exists. Please log in." },
        { status: 409 }
      )
    }

    // 3. Hash password before storing in SQLite
    const passwordHash = await bcrypt.hash(password, 10)

    // 4. Create the student user record
    const newUser = await prisma.user.create({
      data: {
        name: name.trim(),
        email: normalizedEmail,
        passwordHash,
        bio: typeof bio === "string" && bio.trim() ? bio.trim() : null,
        phone: typeof phone === "string" && phone.trim() ? phone.trim() : null,
        contactPreference: validPreference,
      },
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

    return NextResponse.json(
      { message: "Registration successful!", user: newUser },
      { status: 201 }
    )
  } catch (error) {
    console.error("Registration error:", error)
    return NextResponse.json(
      { error: "An unexpected error occurred during registration. Please try again." },
      { status: 500 }
    )
  }
}
