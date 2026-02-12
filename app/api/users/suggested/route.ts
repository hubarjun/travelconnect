import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth"
import { connectDB } from "@/lib/db"
import User from "@/models/User"

export async function GET() {
  try {
    const payload = await getCurrentUser()
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    const currentUser = await User.findById(payload.userId)
    if (!currentUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    const excludeIds = [...currentUser.following, currentUser._id]

    const suggestedUsers = await User.find({
      _id: { $nin: excludeIds },
    })
      .select("name username profilePic bio followers")
      .limit(5)
      .sort({ createdAt: -1 })

    return NextResponse.json({ users: suggestedUsers })
  } catch (error: unknown) {
    console.error("Suggested users error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
