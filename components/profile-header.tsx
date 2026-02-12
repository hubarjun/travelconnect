"use client"

import { useState } from "react"
import { useAuth } from "@/components/auth-provider"
import { UserAvatar } from "@/components/user-avatar"
import { FollowButton } from "@/components/follow-button"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Loader2, Settings } from "lucide-react"
import { toast } from "sonner"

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

interface ProfileHeaderProps {
  profileUser: ProfileUser
  onUpdate?: () => void
}

export function ProfileHeader({ profileUser, onUpdate }: ProfileHeaderProps) {
  const { user: currentUser, refreshUser } = useAuth()
  const isOwner = currentUser?._id === profileUser._id
  const isFollowing = currentUser
    ? profileUser.followers.includes(currentUser._id)
    : false

  const [editing, setEditing] = useState(false)
  const [editName, setEditName] = useState(profileUser.name)
  const [editBio, setEditBio] = useState(profileUser.bio)
  const [saving, setSaving] = useState(false)

  const [followerCount, setFollowerCount] = useState(
    profileUser.followers.length
  )

  const handleSave = async () => {
    setSaving(true)
    try {
      const res = await fetch("/api/users/edit", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: editName, bio: editBio }),
      })

      if (res.ok) {
        toast.success("Profile updated!")
        setEditing(false)
        await refreshUser()
        onUpdate?.()
      } else {
        toast.error("Failed to update profile")
      }
    } catch {
      toast.error("Failed to update profile")
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
        <UserAvatar
          src={profileUser.profilePic}
          name={profileUser.name}
          className="h-20 w-20 text-xl sm:h-28 sm:w-28 sm:text-2xl"
          showRing
        />

        <div className="flex flex-1 flex-col items-center gap-4 sm:items-start">
          <div className="flex items-center gap-3">
            <h1 className="text-xl font-semibold text-foreground">
              {profileUser.username}
            </h1>
            {isOwner ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setEditing(true)}
              >
                <Settings className="mr-1.5 h-3.5 w-3.5" />
                Edit
              </Button>
            ) : (
              <FollowButton
                userId={profileUser._id}
                initialFollowing={isFollowing}
                onToggle={(following) => {
                  setFollowerCount((c) => (following ? c + 1 : c - 1))
                }}
              />
            )}
          </div>

          <div className="flex gap-6 text-sm">
            <div className="text-center sm:text-left">
              <span className="font-semibold text-foreground">
                {profileUser.postCount}
              </span>{" "}
              <span className="text-muted-foreground">posts</span>
            </div>
            <div className="text-center sm:text-left">
              <span className="font-semibold text-foreground">
                {followerCount}
              </span>{" "}
              <span className="text-muted-foreground">followers</span>
            </div>
            <div className="text-center sm:text-left">
              <span className="font-semibold text-foreground">
                {profileUser.following.length}
              </span>{" "}
              <span className="text-muted-foreground">following</span>
            </div>
          </div>

          <div className="text-center sm:text-left">
            <p className="font-medium text-foreground">{profileUser.name}</p>
            {profileUser.bio && (
              <p className="mt-1 text-sm text-muted-foreground">
                {profileUser.bio}
              </p>
            )}
          </div>
        </div>
      </div>

      <Separator />

      <Dialog open={editing} onOpenChange={setEditing}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Profile</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="edit-name">Name</Label>
              <Input
                id="edit-name"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="edit-bio">Bio</Label>
              <Input
                id="edit-bio"
                value={editBio}
                onChange={(e) => setEditBio(e.target.value)}
                placeholder="Tell us about your travels..."
                maxLength={300}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
