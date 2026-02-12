"use client"

import { useState, useEffect } from "react"
import { NotificationItem } from "@/components/notification-item"
import { Skeleton } from "@/components/ui/skeleton"
import { Bell } from "lucide-react"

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

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationData[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const res = await fetch("/api/notifications")
        const data = await res.json()
        if (res.ok) {
          setNotifications(data.notifications)
        }
      } catch {
        // silently fail
      } finally {
        setLoading(false)
      }
    }

    fetchNotifications()

    // Mark as read after viewing
    fetch("/api/notifications", { method: "PUT" }).catch(() => {})
  }, [])

  if (loading) {
    return (
      <div>
        <h1 className="mb-6 text-xl font-semibold text-foreground">
          Notifications
        </h1>
        <div className="flex flex-col gap-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3 rounded-lg p-4">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="flex flex-col gap-1.5">
                <Skeleton className="h-3.5 w-48" />
                <Skeleton className="h-3 w-20" />
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div>
      <h1 className="mb-6 text-xl font-semibold text-foreground">
        Notifications
      </h1>

      {notifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 py-20 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted">
            <Bell className="h-8 w-8 text-muted-foreground" />
          </div>
          <p className="text-lg font-medium text-foreground">
            No notifications yet
          </p>
          <p className="text-sm text-muted-foreground">
            When someone likes, comments, or follows you, it will show up here.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-1">
          {notifications.map((notification) => (
            <NotificationItem
              key={notification._id}
              notification={notification}
            />
          ))}
        </div>
      )}
    </div>
  )
}
