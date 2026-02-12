"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"

interface UserAvatarProps {
  src?: string
  name: string
  className?: string
  showRing?: boolean
}

function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)
}

export function UserAvatar({
  src,
  name,
  className,
  showRing = false,
}: UserAvatarProps) {
  return (
    <div
      className={cn(
        "rounded-full",
        showRing &&
          "bg-gradient-to-tr from-[hsl(16,85%,58%)] via-[hsl(340,80%,55%)] to-[hsl(190,70%,36%)] p-[2px]"
      )}
    >
      <Avatar
        className={cn(
          showRing && "border-2 border-card",
          className
        )}
      >
        {src && <AvatarImage src={src} alt={name} />}
        <AvatarFallback className="bg-primary/10 text-xs font-medium text-primary">
          {getInitials(name || "U")}
        </AvatarFallback>
      </Avatar>
    </div>
  )
}
