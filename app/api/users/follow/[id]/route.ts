import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth"
import { connectDB } from "@/lib/db"
import User from "@/models/User"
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

    const { id: targetId } = await params
    await connectDB()

    if (payload.userId === targetId) {
      return NextResponse.json(
        { error: "Cannot follow yourself" },
        { status: 400 }
      )
    }

    const currentUser = await User.findById(payload.userId)
    const targetUser = await User.findById(targetId)

    if (!currentUser || !targetUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 })
    }

    const isFollowing = currentUser.following.includes(targetUser._id)

    if (isFollowing) {
      await User.findByIdAndUpdate(payload.userId, {
        $pull: { following: targetUser._id },
      })
      await User.findByIdAndUpdate(targetId, {
        $pull: { followers: currentUser._id },
      })
    } else {
      await User.findByIdAndUpdate(payload.userId, {
        $addToSet: { following: targetUser._id },
      })
      await User.findByIdAndUpdate(targetId, {
        $addToSet: { followers: currentUser._id },
      })

      await Notification.create({
        recipient: targetUser._id,
        sender: currentUser._id,
        type: "follow",
      })
    }

    return NextResponse.json({
      following: !isFollowing,
    })
  } catch (error: unknown) {
    console.error("Follow error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
