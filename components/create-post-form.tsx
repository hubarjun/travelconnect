"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { MediaUpload } from "@/components/media-upload"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Loader2, MapPin } from "lucide-react"
import { toast } from "sonner"

export function CreatePostForm() {
  const router = useRouter()
  const [caption, setCaption] = useState("")
  const [location, setLocation] = useState("")
  const [mediaUrl, setMediaUrl] = useState("")
  const [mediaType, setMediaType] = useState<"image" | "video">("image")
  const [submitting, setSubmitting] = useState(false)

  const handleUpload = (url: string, type: "image" | "video") => {
    setMediaUrl(url)
    setMediaType(type)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!mediaUrl) {
      toast.error("Please upload a photo or video")
      return
    }

    setSubmitting(true)
    try {
      const res = await fetch("/api/posts/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ caption, mediaUrl, mediaType, location }),
      })

      if (res.ok) {
        toast.success("Post shared!")
        router.push("/feed")
      } else {
        const data = await res.json()
        toast.error(data.error || "Failed to create post")
      }
    } catch {
      toast.error("Failed to create post")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Share your adventure</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <MediaUpload onUpload={handleUpload} currentUrl={mediaUrl || undefined} />

          <div className="flex flex-col gap-2">
            <Label htmlFor="caption">Caption</Label>
            <Input
              id="caption"
              placeholder="Write about your experience..."
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              maxLength={2200}
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="location" className="flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" />
              Location
            </Label>
            <Input
              id="location"
              placeholder="Add location (optional)"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>

          <Button type="submit" disabled={submitting || !mediaUrl} className="w-full">
            {submitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Sharing...
              </>
            ) : (
              "Share post"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
