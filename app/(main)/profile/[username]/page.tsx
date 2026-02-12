"use client"

import { useState, useEffect, useCallback, use } from "react"
import { ProfileHeader } from "@/components/profile-header"
import { PostGrid } from "@/components/post-grid"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Loader2 } from "lucide-react"
import type { PostData } from "@/components/post-card"

interface ProfileUser {
  _id: string
  name: string
  username: string
  bio: string
  profilePic: string
  coverPic: string
  followers: string[]
  following: string[]
  postCount: number
}

export default function ProfilePage({
  params,
}: {
  params: Promise<{ username: string }>
}) {
  const { username } = use(params)
  const [profileUser, setProfileUser] = useState<ProfileUser | null>(null)
  const [posts, setPosts] = useState<PostData[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [nextCursor, setNextCursor] = useState<string | null>(null)
  const [hasMore, setHasMore] = useState(false)

  const fetchProfile = useCallback(async () => {
    try {
      const res = await fetch(`/api/users/${username}`)
      const data = await res.json()
      if (res.ok) {
        setProfileUser(data.user)
      }
    } catch {
      // silently fail
    }
  }, [username])

  const fetchPosts = useCallback(
    async (cursor?: string | null) => {
      const isLoadMore = !!cursor
      if (isLoadMore) setLoadingMore(true)

      try {
        const url = cursor
          ? `/api/posts/user/${username}?cursor=${encodeURIComponent(cursor)}`
          : `/api/posts/user/${username}`
        const res = await fetch(url)
        const data = await res.json()

        if (res.ok) {
          if (isLoadMore) {
            setPosts((prev) => [...prev, ...data.posts])
          } else {
            setPosts(data.posts)
          }
          setNextCursor(data.nextCursor)
          setHasMore(data.hasMore)
        }
      } catch {
        // silently fail
      } finally {
        setLoadingMore(false)
      }
    },
    [username]
  )

  useEffect(() => {
    const loadAll = async () => {
      setLoading(true)
      await Promise.all([fetchProfile(), fetchPosts()])
      setLoading(false)
    }
    loadAll()
  }, [fetchProfile, fetchPosts])

  const handleDelete = (postId: string) => {
    setPosts((prev) => prev.filter((p) => p._id !== postId))
    if (profileUser) {
      setProfileUser({ ...profileUser, postCount: profileUser.postCount - 1 })
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col gap-6">
        <div className="flex items-center gap-6">
          <Skeleton className="h-20 w-20 rounded-full sm:h-28 sm:w-28" />
          <div className="flex flex-col gap-3">
            <Skeleton className="h-5 w-32" />
            <div className="flex gap-6">
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-16" />
            </div>
            <Skeleton className="h-3 w-48" />
          </div>
        </div>
        <Skeleton className="h-px w-full" />
        <div className="grid grid-cols-3 gap-1">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="aspect-square w-full rounded-sm" />
          ))}
        </div>
      </div>
    )
  }

  if (!profileUser) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-20 text-center">
        <p className="text-lg font-medium text-foreground">User not found</p>
        <p className="text-sm text-muted-foreground">
          This user does not exist or has been removed.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6">
      <ProfileHeader
        profileUser={profileUser}
        onUpdate={() => {
          fetchProfile()
        }}
      />

      <PostGrid posts={posts} onDelete={handleDelete} />

      {hasMore && (
        <div className="flex justify-center py-4">
          <Button
            variant="outline"
            onClick={() => fetchPosts(nextCursor)}
            disabled={loadingMore}
          >
            {loadingMore ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Loading...
              </>
            ) : (
              "Load more"
            )}
          </Button>
        </div>
      )}
    </div>
  )
}
