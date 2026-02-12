"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { UserAvatar } from "@/components/user-avatar"
import { Home, Compass, PlusSquare, Bell } from "lucide-react"
import { cn } from "@/lib/utils"

const navItems = [
  { href: "/feed", icon: Home, label: "Home" },
  { href: "/explore", icon: Compass, label: "Explore" },
  { href: "/create", icon: PlusSquare, label: "Create" },
  { href: "/notifications", icon: Bell, label: "Notifications" },
]

export function MobileNav() {
  const pathname = usePathname()
  const { user } = useAuth()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t bg-card/95 backdrop-blur-md md:hidden">
      <div className="flex h-14 items-center justify-around">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-0.5 px-3 py-1 text-xs transition-colors",
                isActive
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
              aria-label={item.label}
            >
              <item.icon className="h-5 w-5" />
              <span className="sr-only">{item.label}</span>
            </Link>
          )
        })}
        <Link
          href={`/profile/${user?.username}`}
          className={cn(
            "flex flex-col items-center gap-0.5 px-3 py-1 text-xs transition-colors",
            pathname.startsWith("/profile")
              ? "text-primary"
              : "text-muted-foreground hover:text-foreground"
          )}
          aria-label="Profile"
        >
          <UserAvatar
            src={user?.profilePic}
            name={user?.name || ""}
            className="h-6 w-6"
          />
        </Link>
      </div>
    </nav>
  )
}
