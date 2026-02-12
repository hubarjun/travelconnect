"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { useAuth } from "@/components/auth-provider"

interface FollowButtonProps {
  userId: string
  initialFollowing: boolean
  onToggle?: (following: boolean) => void
}

export function FollowButton({
  userId,
  initialFollowing,
  onToggle,
}: FollowButtonProps) {
  const [following, setFollowing] = useState(initialFollowing)
  const [loading, setLoading] = useState(false)
  const { user } = useAuth()

  if (user?._id === userId) return null

  const handleFollow = async () => {
    setLoading(true)
    const prev = following

    setFollowing(!following)

    try {
      const res = await fetch(`/api/users/follow/${userId}`, { method: "PUT" })
      const data = await res.json()

      if (!res.ok) {
        setFollowing(prev)
        toast.error(data.error || "Failed to update follow")
        return
      }

      setFollowing(data.following)
      onToggle?.(data.following)
      toast.success(data.following ? "Following!" : "Unfollowed")
    } catch {
      setFollowing(prev)
      toast.error("Failed to update follow")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Button
      variant={following ? "outline" : "default"}
      size="sm"
      onClick={handleFollow}
      disabled={loading}
      className="min-w-[90px]"
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : following ? (
        "Following"
      ) : (
        "Follow"
      )}
    </Button>
  )
}
