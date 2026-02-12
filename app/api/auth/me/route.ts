import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth"
import { connectDB } from "@/lib/db"
import User from "@/models/User"

export async function GET() {
  try {
    const payload = await getCurrentUser()
    if (!payload) {
      return NextResponse.json({ user: null }, { status: 401 })
    }

    await connectDB()

    const user = await User.findById(payload.userId).select("-password")
    if (!user) {
      return NextResponse.json({ user: null }, { status: 401 })
    }

    return NextResponse.json({
      user: {
        _id: user._id,
        name: user.name,
        username: user.username,
        email: user.email,
        profilePic: user.profilePic,
        coverPic: user.coverPic,
        bio: user.bio,
        followers: user.followers,
        following: user.following,
      },
    })
  } catch (error: unknown) {
    console.error("Get current user error:", error)
    return NextResponse.json({ user: null }, { status: 500 })
  }
}
