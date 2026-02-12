"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { UserAvatar } from "@/components/user-avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Loader2, Send } from "lucide-react"
import { toast } from "sonner"
import { formatDistanceToNow } from "date-fns"

interface CommentUser {
  _id: string
  name: string
  username: string
  profilePic: string
}

interface Comment {
  _id: string
  text: string
  user: CommentUser
  createdAt: string
}

interface CommentSectionProps {
  postId: string
  initialCommentCount?: number
}

export function CommentSection({
  postId,
  initialCommentCount = 0,
}: CommentSectionProps) {
  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(false)
  const [text, setText] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [commentCount, setCommentCount] = useState(initialCommentCount)

  const loadComments = async () => {
    if (loaded) return
    setLoading(true)
    try {
      const res = await fetch(`/api/comments/${postId}`)
      const data = await res.json()
      if (res.ok) {
        setComments(data.comments)
        setLoaded(true)
      }
    } catch {
      toast.error("Failed to load comments")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadComments()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [postId])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!text.trim()) return

    setSubmitting(true)
    try {
      const res = await fetch(`/api/comments/${postId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: text.trim() }),
      })

      const data = await res.json()
      if (res.ok) {
        setComments((prev) => [data.comment, ...prev])
        setCommentCount((c) => c + 1)
        setText("")
      } else {
        toast.error(data.error || "Failed to add comment")
      }
    } catch {
      toast.error("Failed to add comment")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex flex-col gap-3">
      {commentCount > 0 && !loaded && (
        <button
          onClick={loadComments}
          className="text-left text-sm text-muted-foreground hover:text-foreground"
        >
          View all {commentCount} comments
        </button>
      )}

      {loading && (
        <div className="flex justify-center py-2">
          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
        </div>
      )}

      <div className="flex max-h-64 flex-col gap-2 overflow-y-auto">
        {comments.map((comment) => (
          <div key={comment._id} className="flex gap-2">
            <Link
              href={`/profile/${comment.user.username}`}
              className="shrink-0"
            >
              <UserAvatar
                src={comment.user.profilePic}
                name={comment.user.name}
                className="h-7 w-7"
              />
            </Link>
            <div className="flex-1 text-sm">
              <Link
                href={`/profile/${comment.user.username}`}
                className="font-semibold text-foreground hover:underline"
              >
                {comment.user.username}
              </Link>{" "}
              <span className="text-foreground">{comment.text}</span>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {formatDistanceToNow(new Date(comment.createdAt), {
                  addSuffix: true,
                })}
              </p>
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <Input
          placeholder="Add a comment..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="h-9 text-sm"
          disabled={submitting}
        />
        <Button
          type="submit"
          size="icon"
          variant="ghost"
          disabled={!text.trim() || submitting}
          className="h-9 w-9 shrink-0"
        >
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
        </Button>
      </form>
    </div>
  )
}
