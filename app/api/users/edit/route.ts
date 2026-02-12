import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth"
import { connectDB } from "@/lib/db"
import User from "@/models/User"

export async function PUT(req: Request) {
  try {
    const payload = await getCurrentUser()
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { name, bio, profilePic, coverPic } = await req.json()

    await connectDB()

    const updateData: Record<string, string> = {}
    if (name !== undefined) updateData.name = name
    if (bio !== undefined) updateData.bio = bio
    if (profilePic !== undefined) updateData.profilePic = profilePic
    if (coverPic !== undefined) updateData.coverPic = coverPic

    const user = await User.findByIdAndUpdate(payload.userId, updateData, {
      new: true,
    }).select("-password")

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    return NextResponse.json({ user })
  } catch (error: unknown) {
    console.error("Edit user error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
