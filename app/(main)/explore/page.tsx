"use client"

import { useState, useEffect, useCallback } from "react"
import { PostGrid } from "@/components/post-grid"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Loader2 } from "lucide-react"
import type { PostData } from "@/components/post-card"

export default function ExplorePage() {
  const [posts, setPosts] = useState<PostData[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [nextCursor, setNextCursor] = useState<string | null>(null)
  const [hasMore, setHasMore] = useState(false)

  const fetchPosts = useCallback(async (cursor?: string | null) => {
    const isLoadMore = !!cursor
    if (isLoadMore) setLoadingMore(true)
    else setLoading(true)

    try {
      const url = cursor
        ? `/api/posts/explore?cursor=${encodeURIComponent(cursor)}`
        : "/api/posts/explore"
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
      setLoading(false)
      setLoadingMore(false)
    }
  }, [])

  useEffect(() => {
    fetchPosts()
  }, [fetchPosts])

  const handleDelete = (postId: string) => {
    setPosts((prev) => prev.filter((p) => p._id !== postId))
  }

  if (loading) {
    return (
      <div>
        <h1 className="mb-6 text-xl font-semibold text-foreground">Explore</h1>
        <div className="grid grid-cols-3 gap-1">
          {Array.from({ length: 9 }).map((_, i) => (
            <Skeleton key={i} className="aspect-square w-full rounded-sm" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div>
      <h1 className="mb-6 text-xl font-semibold text-foreground">Explore</h1>
      <PostGrid posts={posts} onDelete={handleDelete} />

      {hasMore && (
        <div className="flex justify-center py-6">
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
