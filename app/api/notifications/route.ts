import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth"
import { connectDB } from "@/lib/db"
import Notification from "@/models/Notification"

export async function GET() {
  try {
    const payload = await getCurrentUser()
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    const notifications = await Notification.find({
      recipient: payload.userId,
    })
      .sort({ createdAt: -1 })
      .limit(50)
      .populate("sender", "name username profilePic")
      .populate("post", "mediaUrl")

    return NextResponse.json({ notifications })
  } catch (error: unknown) {
    console.error("Get notifications error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}

export async function PUT() {
  try {
    const payload = await getCurrentUser()
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    await connectDB()

    await Notification.updateMany(
      { recipient: payload.userId, read: false },
      { read: true }
    )

    return NextResponse.json({ message: "Notifications marked as read" })
  } catch (error: unknown) {
    console.error("Mark notifications read error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
