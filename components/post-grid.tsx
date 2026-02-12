"use client"

import { useState } from "react"
import Image from "next/image"
import { Heart, MessageCircle, Play } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { PostCard, type PostData } from "@/components/post-card"

interface PostGridProps {
  posts: PostData[]
  onDelete?: (postId: string) => void
}

export function PostGrid({ posts, onDelete }: PostGridProps) {
  const [selectedPost, setSelectedPost] = useState<PostData | null>(null)

  if (posts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
          <Heart className="h-8 w-8 text-muted-foreground" />
        </div>
        <p className="text-lg font-medium text-foreground">No posts yet</p>
        <p className="text-sm text-muted-foreground">
          Posts will appear here once shared.
        </p>
      </div>
    )
  }

  return (
    <>
      <div className="grid grid-cols-3 gap-1">
        {posts.map((post) => (
          <button
            key={post._id}
            onClick={() => setSelectedPost(post)}
            className="group relative aspect-square overflow-hidden rounded-sm bg-muted"
          >
            {post.mediaType === "video" ? (
              <div className="flex h-full w-full items-center justify-center bg-muted">
                <Play className="h-8 w-8 text-muted-foreground" />
              </div>
            ) : (
              <Image
                src={post.mediaUrl}
                alt={post.caption || "Post"}
                fill
                className="object-cover transition-opacity group-hover:opacity-75"
                sizes="(max-width: 768px) 33vw, 200px"
              />
            )}
            <div className="absolute inset-0 flex items-center justify-center gap-4 bg-foreground/0 opacity-0 transition-all group-hover:bg-foreground/30 group-hover:opacity-100">
              <span className="flex items-center gap-1 text-sm font-semibold text-card">
                <Heart className="h-4 w-4 fill-current" />
                {post.likes.length}
              </span>
              <span className="flex items-center gap-1 text-sm font-semibold text-card">
                <MessageCircle className="h-4 w-4 fill-current" />
                {post.commentCount}
              </span>
            </div>
          </button>
        ))}
      </div>

      <Dialog
        open={!!selectedPost}
        onOpenChange={() => setSelectedPost(null)}
      >
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto p-0">
          <DialogTitle className="sr-only">Post details</DialogTitle>
          <DialogDescription className="sr-only">
            View the full post with comments and interactions
          </DialogDescription>
          {selectedPost && (
            <PostCard
              post={selectedPost}
              onDelete={(id) => {
                setSelectedPost(null)
                onDelete?.(id)
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
