import { NextResponse } from "next/server"
import { connectDB } from "@/lib/db"
import User from "@/models/User"
import Post from "@/models/Post"

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    await connectDB()

    const user = await User.findOne({ username: id }).select("-password")
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    const postCount = await Post.countDocuments({ user: user._id })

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
        postCount,
        createdAt: user.createdAt,
      },
    })
  } catch (error: unknown) {
    console.error("Get user error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
