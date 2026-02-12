import { NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import { connectDB } from "@/lib/db"
import { signToken, setAuthCookie } from "@/lib/auth"
import User from "@/models/User"

export async function POST(req: Request) {
  try {
    const { name, username, email, password } = await req.json()

    if (!name || !username || !email || !password) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      )
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters" },
        { status: 400 }
      )
    }

    if (username.length < 3 || username.length > 30) {
      return NextResponse.json(
        { error: "Username must be between 3 and 30 characters" },
        { status: 400 }
      )
    }

    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      return NextResponse.json(
        { error: "Username can only contain letters, numbers, and underscores" },
        { status: 400 }
      )
    }

    await connectDB()

    const existingUser = await User.findOne({
      $or: [{ email: email.toLowerCase() }, { username: username.toLowerCase() }],
    })

    if (existingUser) {
      const field =
        existingUser.email === email.toLowerCase() ? "email" : "username"
      return NextResponse.json(
        { error: `This ${field} is already taken` },
        { status: 409 }
      )
    }

    const hashedPassword = await bcrypt.hash(password, 12)

    const user = await User.create({
      name,
      username: username.toLowerCase(),
      email: email.toLowerCase(),
      password: hashedPassword,
    })

    const token = signToken({ userId: user._id.toString(), email: user.email })
    await setAuthCookie(token)

    return NextResponse.json(
      {
        user: {
          _id: user._id,
          name: user.name,
          username: user.username,
          email: user.email,
          profilePic: user.profilePic,
          bio: user.bio,
        },
      },
      { status: 201 }
    )
  } catch (error: unknown) {
    console.error("Signup error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
