import { NextResponse } from "next/server"
import { getCurrentUser } from "@/lib/auth"

export async function POST(req: Request) {
  try {
    const payload = await getCurrentUser()
    if (!payload) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const cloudName = process.env.CLOUDINARY_CLOUD_NAME
    const apiKey = process.env.CLOUDINARY_API_KEY
    const apiSecret = process.env.CLOUDINARY_API_SECRET

    if (!cloudName || !apiKey || !apiSecret) {
      return NextResponse.json(
        { error: "Cloudinary is not configured. Please add your Cloudinary credentials to environment variables." },
        { status: 500 }
      )
    }

    const formData = await req.formData()
    const file = formData.get("file") as File

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 })
    }

    const timestamp = Math.round(Date.now() / 1000)
    const { createHash } = await import("crypto")
    const signature = createHash("sha1")
      .update(`folder=travelconnect&timestamp=${timestamp}${apiSecret}`)
      .digest("hex")

    const uploadFormData = new FormData()
    uploadFormData.append("file", file)
    uploadFormData.append("timestamp", timestamp.toString())
    uploadFormData.append("api_key", apiKey)
    uploadFormData.append("signature", signature)
    uploadFormData.append("folder", "travelconnect")

    const uploadRes = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`,
      {
        method: "POST",
        body: uploadFormData,
      }
    )

    const uploadData = await uploadRes.json()

    if (!uploadRes.ok) {
      return NextResponse.json(
        { error: uploadData.error?.message || "Upload failed" },
        { status: 500 }
      )
    }

    return NextResponse.json({
      url: uploadData.secure_url,
      publicId: uploadData.public_id,
      resourceType: uploadData.resource_type,
    })
  } catch (error: unknown) {
    console.error("Upload error:", error)
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    )
  }
}
