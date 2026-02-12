import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth"
import { connectDB } from "@/lib/db"
import Post from "@/models/Post"

export async function POST(req: Request) {
  try {
    const payload = await getCurrentUser()
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { caption, mediaUrl, mediaType, location } = await req.json()

    if (!mediaUrl) {
      return NextResponse.json(
        { error: "Media is required" },
        { status: 400 }
      )
    }

    await connectDB()

    const post = await Post.create({
      user: payload.userId,
      caption: caption || "",
      mediaUrl,
      mediaType: mediaType || "image",
      location: location || "",
    })

    const populated = await Post.findById(post._id).populate(
      "user",
      "name username profilePic"
    )

    return NextResponse.json({ post: populated }, { status: 201 })
  } catch (error: unknown) {
    console.error("Create post error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
