"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { useAuth } from "@/components/auth-provider"
import { UserAvatar } from "@/components/user-avatar"
import { LikeButton } from "@/components/like-button"
import { CommentSection } from "@/components/comment-section"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { MessageCircle, MapPin, MoreHorizontal, Trash2 } from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { toast } from "sonner"

interface PostUser {
  _id: string
  name: string
  username: string
  profilePic: string
}

export interface PostData {
  _id: string
  user: PostUser
  caption: string
  mediaUrl: string
  mediaType: "image" | "video"
  location: string
  likes: string[]
  commentCount: number
  createdAt: string
}

interface PostCardProps {
  post: PostData
  onDelete?: (postId: string) => void
}

export function PostCard({ post, onDelete }: PostCardProps) {
  const { user: currentUser } = useAuth()
  const [showComments, setShowComments] = useState(false)
  const isOwner = currentUser?._id === post.user._id
  const isLiked = currentUser
    ? post.likes.includes(currentUser._id)
    : false

  const handleDelete = async () => {
    try {
      const res = await fetch(`/api/posts/${post._id}`, { method: "DELETE" })
      if (res.ok) {
        toast.success("Post deleted")
        onDelete?.(post._id)
      } else {
        toast.error("Failed to delete post")
      }
    } catch {
      toast.error("Failed to delete post")
    }
  }

  return (
    <Card className="overflow-hidden border bg-card">
      <CardHeader className="flex flex-row items-center gap-3 px-4 py-3">
        <Link href={`/profile/${post.user.username}`}>
          <UserAvatar
            src={post.user.profilePic}
            name={post.user.name}
            className="h-9 w-9"
            showRing
          />
        </Link>
        <div className="flex flex-1 flex-col">
          <Link
            href={`/profile/${post.user.username}`}
            className="text-sm font-semibold text-foreground hover:underline"
          >
            {post.user.username}
          </Link>
          {post.location && (
            <span className="flex items-center gap-0.5 text-xs text-muted-foreground">
              <MapPin className="h-3 w-3" />
              {post.location}
            </span>
          )}
        </div>
        {isOwner && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={handleDelete}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete post
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </CardHeader>

      <div className="relative aspect-square w-full bg-muted">
        {post.mediaType === "video" ? (
          <video
            src={post.mediaUrl}
            controls
            className="h-full w-full object-cover"
            preload="metadata"
          />
        ) : (
          <Image
            src={post.mediaUrl}
            alt={post.caption || "Post image"}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 600px"
          />
        )}
      </div>

      <CardContent className="px-4 py-3">
        <div className="flex items-center gap-2">
          <LikeButton
            postId={post._id}
            initialLiked={isLiked}
            initialCount={post.likes.length}
          />
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9"
            onClick={() => setShowComments(!showComments)}
            aria-label="Toggle comments"
          >
            <MessageCircle className="h-5 w-5" />
          </Button>
        </div>

        {post.caption && (
          <p className="mt-2 text-sm text-foreground">
            <Link
              href={`/profile/${post.user.username}`}
              className="mr-1 font-semibold hover:underline"
            >
              {post.user.username}
            </Link>
            {post.caption}
          </p>
        )}

        <p className="mt-1 text-xs text-muted-foreground">
          {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
        </p>
      </CardContent>

      {showComments && (
        <CardFooter className="flex-col items-start border-t px-4 py-3">
          <CommentSection
            postId={post._id}
            initialCommentCount={post.commentCount}
          />
        </CardFooter>
      )}
    </Card>
  )
}
