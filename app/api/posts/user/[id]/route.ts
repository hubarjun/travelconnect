import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth"
import { connectDB } from "@/lib/db"
import Post from "@/models/Post"
import User from "@/models/User"

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const payload = await getCurrentUser()
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id: username } = await params
    const { searchParams } = new URL(req.url)
    const cursor = searchParams.get("cursor")
    const limit = 12

    await connectDB()

    const user = await User.findOne({ username })
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    const query: Record<string, unknown> = { user: user._id }
    if (cursor) {
      query.createdAt = { $lt: new Date(cursor) }
    }

    const posts = await Post.find(query)
      .sort({ createdAt: -1 })
      .limit(limit + 1)
      .populate("user", "name username profilePic")

    const hasMore = posts.length > limit
    const results = hasMore ? posts.slice(0, limit) : posts
    const nextCursor = hasMore
      ? results[results.length - 1].createdAt.toISOString()
      : null

    return NextResponse.json({
      posts: results,
      nextCursor,
      hasMore,
    })
  } catch (error: unknown) {
    console.error("User posts error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
