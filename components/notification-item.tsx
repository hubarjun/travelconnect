"use client"

import Link from "next/link"
import Image from "next/image"
import { UserAvatar } from "@/components/user-avatar"
import { Heart, MessageCircle, UserPlus } from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { cn } from "@/lib/utils"

interface NotificationSender {
  _id: string
  name: string
  username: string
  profilePic: string
}

interface NotificationPost {
  _id: string
  mediaUrl: string
}

interface NotificationData {
  _id: string
  type: "like" | "comment" | "follow"
  sender: NotificationSender
  post?: NotificationPost
  read: boolean
  createdAt: string
}

interface NotificationItemProps {
  notification: NotificationData
}

const iconMap = {
  like: Heart,
  comment: MessageCircle,
  follow: UserPlus,
}

const textMap = {
  like: "liked your post",
  comment: "commented on your post",
  follow: "started following you",
}

export function NotificationItem({ notification }: NotificationItemProps) {
  const Icon = iconMap[notification.type]
  const text = textMap[notification.type]

  const href =
    notification.type === "follow"
      ? `/profile/${notification.sender.username}`
      : notification.post
        ? `/feed`
        : "#"

  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-3 rounded-lg px-4 py-3 transition-colors hover:bg-muted/50",
        !notification.read && "bg-primary/5"
      )}
    >
      <UserAvatar
        src={notification.sender.profilePic}
        name={notification.sender.name}
        className="h-10 w-10"
      />

      <div className="flex flex-1 flex-col gap-0.5">
        <p className="text-sm text-foreground">
          <span className="font-semibold">
            {notification.sender.username}
          </span>{" "}
          {text}
        </p>
        <span className="text-xs text-muted-foreground">
          {formatDistanceToNow(new Date(notification.createdAt), {
            addSuffix: true,
          })}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <Icon
          className={cn(
            "h-4 w-4",
            notification.type === "like" && "text-[hsl(var(--accent))]",
            notification.type === "comment" && "text-primary",
            notification.type === "follow" && "text-primary"
          )}
        />
        {notification.post?.mediaUrl && (
          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-sm">
            <Image
              src={notification.post.mediaUrl}
              alt=""
              fill
              className="object-cover"
              sizes="40px"
            />
          </div>
        )}
      </div>
    </Link>
  )
}
