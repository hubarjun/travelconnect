"use client"

import { useState } from "react"
import { Heart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

interface LikeButtonProps {
  postId: string
  initialLiked: boolean
  initialCount: number
}

export function LikeButton({
  postId,
  initialLiked,
  initialCount,
}: LikeButtonProps) {
  const [liked, setLiked] = useState(initialLiked)
  const [count, setCount] = useState(initialCount)
  const [animating, setAnimating] = useState(false)

  const handleLike = async () => {
    const prevLiked = liked
    const prevCount = count

    setLiked(!liked)
    setCount(liked ? count - 1 : count + 1)

    if (!liked) {
      setAnimating(true)
      setTimeout(() => setAnimating(false), 300)
    }

    try {
      const res = await fetch(`/api/posts/like/${postId}`, { method: "PUT" })
      if (!res.ok) {
        setLiked(prevLiked)
        setCount(prevCount)
        toast.error("Failed to update like")
      }
    } catch {
      setLiked(prevLiked)
      setCount(prevCount)
      toast.error("Failed to update like")
    }
  }

  return (
    <div className="flex items-center gap-1">
      <Button
        variant="ghost"
        size="icon"
        onClick={handleLike}
        className="h-9 w-9"
        aria-label={liked ? "Unlike post" : "Like post"}
      >
        <Heart
          className={cn(
            "h-5 w-5 transition-colors",
            liked && "fill-[hsl(var(--accent))] text-[hsl(var(--accent))]",
            animating && "animate-like-pop"
          )}
        />
      </Button>
      {count > 0 && (
        <span className="text-sm font-medium text-foreground">
          {count.toLocaleString()}
        </span>
      )}
    </div>
  )
}
