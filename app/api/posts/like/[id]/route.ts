import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth"
import { connectDB } from "@/lib/db"
import Post from "@/models/Post"
import Notification from "@/models/Notification"

export async function PUT(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const payload = await getCurrentUser()
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params
    await connectDB()

    const post = await Post.findById(id)
    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 })
    }

    const isLiked = post.likes.includes(payload.userId as unknown as import("mongoose").Types.ObjectId)

    if (isLiked) {
      await Post.findByIdAndUpdate(id, {
        $pull: { likes: payload.userId },
      })
    } else {
      await Post.findByIdAndUpdate(id, {
        $addToSet: { likes: payload.userId },
      })

      if (post.user.toString() !== payload.userId) {
        await Notification.create({
          recipient: post.user,
          sender: payload.userId,
          type: "like",
          post: post._id,
        })
      }
    }

    return NextResponse.json({ liked: !isLiked })
  } catch (error: unknown) {
    console.error("Like error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
