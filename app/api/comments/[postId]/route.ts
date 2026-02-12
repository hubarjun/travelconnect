import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth"
import { connectDB } from "@/lib/db"
import Comment from "@/models/Comment"
import Post from "@/models/Post"
import Notification from "@/models/Notification"

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ postId: string }> }
) {
  try {
    const { postId } = await params
    await connectDB()

    const comments = await Comment.find({ post: postId })
      .sort({ createdAt: -1 })
      .populate("user", "name username profilePic")

    return NextResponse.json({ comments })
  } catch (error: unknown) {
    console.error("Get comments error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ postId: string }> }
) {
  try {
    const payload = await getCurrentUser()
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { postId } = await params
    const { text } = await req.json()

    if (!text || !text.trim()) {
      return NextResponse.json(
        { error: "Comment text is required" },
        { status: 400 }
      )
    }

    await connectDB()

    const post = await Post.findById(postId)
    if (!post) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 })
    }

    const comment = await Comment.create({
      post: postId,
      user: payload.userId,
      text: text.trim(),
    })

    await Post.findByIdAndUpdate(postId, { $inc: { commentCount: 1 } })

    if (post.user.toString() !== payload.userId) {
      await Notification.create({
        recipient: post.user,
        sender: payload.userId,
        type: "comment",
        post: post._id,
      })
    }

    const populated = await Comment.findById(comment._id).populate(
      "user",
      "name username profilePic"
    )

    return NextResponse.json({ comment: populated }, { status: 201 })
  } catch (error: unknown) {
    console.error("Create comment error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
