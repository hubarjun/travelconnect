# TravelConnect

A full-stack social media platform for travelers built with Next.js 16, MongoDB, and Cloudinary.

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack)
- **Language:** TypeScript
- **Database:** MongoDB Atlas via Mongoose
- **Authentication:** JWT with HTTP-only cookies, bcrypt password hashing
- **File Uploads:** Cloudinary
- **UI:** Tailwind CSS, shadcn/ui, Lucide Icons
- **Data Fetching:** SWR
- **Theming:** next-themes (light/dark mode)

## Prerequisites

- **Node.js** 18.17 or later
- **pnpm** (recommended) or npm/yarn
- **MongoDB Atlas** account ([create free cluster](https://www.mongodb.com/cloud/atlas/register))
- **Cloudinary** account ([sign up free](https://cloudinary.com/users/register/free))

## Project Structure

```
travelconnect/
├── app/
│   ├── (auth)/                  # Auth route group (no navbar)
│   │   ├── layout.tsx           # Centered minimal layout
│   │   ├── login/page.tsx       # Login page
│   │   └── signup/page.tsx      # Signup page
│   ├── (main)/                  # Main app route group (with navbar)
│   │   ├── layout.tsx           # Layout with Navbar + MobileNav
│   │   ├── feed/page.tsx        # Home feed (posts from followed users)
│   │   ├── explore/page.tsx     # Discover posts + suggested users
│   │   ├── create/page.tsx      # Create new post
│   │   ├── notifications/page.tsx
│   │   └── profile/[username]/page.tsx
│   ├── api/
│   │   ├── auth/                # signup, login, logout, me
│   │   ├── posts/               # create, feed, explore, [id], like, user posts
│   │   ├── comments/[postId]/   # GET + POST comments
│   │   ├── users/               # [id], edit, follow, suggested
│   │   ├── upload/              # Cloudinary file upload
│   │   └── notifications/       # GET + PATCH notifications
│   ├── layout.tsx               # Root layout (fonts, providers, toaster)
│   ├── page.tsx                 # Root redirect (feed or login)
│   └── globals.css              # Theme tokens + animations
├── components/
│   ├── ui/                      # shadcn/ui primitives
│   ├── auth-provider.tsx        # Auth context (JWT session via SWR)
│   ├── navbar.tsx               # Desktop top navbar
│   ├── mobile-nav.tsx           # Mobile bottom tab bar
│   ├── post-card.tsx            # Feed post card (image, likes, comments)
│   ├── post-grid.tsx            # Explore grid with hover overlays
│   ├── like-button.tsx          # Animated like/unlike button
│   ├── follow-button.tsx        # Follow/unfollow button
│   ├── comment-section.tsx      # Threaded comment list + input
│   ├── create-post-form.tsx     # Post creation form
│   ├── media-upload.tsx         # Drag-and-drop image/video upload
│   ├── profile-header.tsx       # Profile stats, avatar, edit dialog
│   ├── notification-item.tsx    # Notification row component
│   └── user-avatar.tsx          # Reusable avatar with fallback
├── models/
│   ├── User.ts                  # username, email, password, bio, followers, etc.
│   ├── Post.ts                  # caption, media, location, likes, tags
│   ├── Comment.ts               # text, author, post reference
│   └── Notification.ts          # type, sender, post, read status
├── lib/
│   ├── db.ts                    # Mongoose connection (cached for serverless)
│   ├── auth.ts                  # JWT sign/verify, cookie helpers, getAuthUser
│   └── utils.ts                 # cn() utility
└── .env.example                 # Environment variable template
```

## Setup Instructions

### 1. Clone and install dependencies

```bash
git clone <your-repo-url>
cd travelconnect
pnpm install
```

### 2. Set up MongoDB Atlas

1. Go to [MongoDB Atlas](https://cloud.mongodb.com/) and create a free cluster
2. Click **"Connect"** on your cluster
3. Choose **"Drivers"** and copy the connection string
4. Replace `<username>`, `<password>`, and `<dbname>` in the connection string

The connection string will look like:
```
mongodb+srv://youruser:yourpassword@cluster0.xxxxx.mongodb.net/travelconnect?retryWrites=true&w=majority
```

> **Note:** No manual collection/table setup is needed. Mongoose creates collections automatically on first use.

### 3. Set up Cloudinary

1. Go to [Cloudinary Dashboard](https://console.cloudinary.com/)
2. Copy your **Cloud Name**, **API Key**, and **API Secret** from the dashboard
3. (Optional) Create an upload preset for unsigned uploads

### 4. Configure environment variables

Copy the example env file and fill in your values:

```bash
cp .env.example .env.local
```

Edit `.env.local`:

```env
# MongoDB Atlas connection string
MONGODB_URI=mongodb+srv://youruser:yourpassword@cluster0.xxxxx.mongodb.net/travelconnect

# Secret key for signing JWT tokens (use a long random string)
JWT_SECRET=your-super-secret-jwt-key-at-least-32-chars

# Cloudinary credentials (from your Cloudinary dashboard)
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=123456789012345
CLOUDINARY_API_SECRET=your-api-secret
```

To generate a secure JWT secret, run:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 5. Run the development server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 6. Build for production

```bash
pnpm build
pnpm start
```

## Deploy to Vercel

The easiest way to deploy is via [Vercel](https://vercel.com):

1. Push your code to a GitHub repository
2. Import the project in [Vercel Dashboard](https://vercel.com/new)
3. Add all environment variables from `.env.local` to the Vercel project settings
4. Deploy

Or use the Vercel CLI:
```bash
npx vercel --prod
```

## API Routes Reference

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/api/auth/signup` | No | Create new account |
| POST | `/api/auth/login` | No | Login, returns JWT cookie |
| POST | `/api/auth/logout` | No | Clear auth cookie |
| GET | `/api/auth/me` | Yes | Get current user |
| GET | `/api/users/[id]` | Optional | Get user profile by ID or username |
| PUT | `/api/users/edit` | Yes | Update profile (name, bio, avatar) |
| POST | `/api/users/follow/[id]` | Yes | Toggle follow/unfollow |
| GET | `/api/users/suggested` | Yes | Get suggested users to follow |
| POST | `/api/posts/create` | Yes | Create a new post |
| GET | `/api/posts/feed` | Yes | Get feed (posts from followed users) |
| GET | `/api/posts/explore` | Optional | Get all posts (paginated) |
| GET | `/api/posts/[id]` | Optional | Get single post |
| DELETE | `/api/posts/[id]` | Yes | Delete own post |
| POST | `/api/posts/like/[id]` | Yes | Toggle like/unlike |
| GET | `/api/posts/user/[id]` | Optional | Get posts by a specific user |
| GET | `/api/comments/[postId]` | No | Get comments for a post |
| POST | `/api/comments/[postId]` | Yes | Add a comment |
| GET | `/api/notifications` | Yes | Get user notifications |
| PATCH | `/api/notifications` | Yes | Mark notifications as read |
| POST | `/api/upload` | Yes | Upload image/video to Cloudinary |

## Features

- **Authentication** - Signup/login with bcrypt-hashed passwords and JWT sessions stored in HTTP-only cookies
- **Home Feed** - Paginated feed of posts from users you follow, with suggested users sidebar
- **Explore** - Masonry grid of all posts with hover overlays showing like/comment counts
- **Post Creation** - Drag-and-drop image/video upload with caption, location, and tags
- **Likes** - Animated heart button with optimistic UI updates
- **Comments** - Threaded comment sections with relative timestamps
- **User Profiles** - Avatar, bio, follower/following counts, post grid, edit profile dialog
- **Follow System** - Follow/unfollow with notification creation
- **Notifications** - Like, comment, and follow notifications with read/unread status
- **Dark Mode** - System-aware theme toggle with smooth transitions
- **Responsive** - Desktop navbar + mobile bottom tab bar

## Troubleshooting

| Issue | Solution |
|-------|----------|
| `MongooseServerSelectionError` | Check that your MongoDB Atlas IP whitelist includes `0.0.0.0/0` (allow from anywhere) or your current IP |
| `JWT_SECRET` errors | Ensure `JWT_SECRET` is set in `.env.local` and is at least 32 characters |
| Image uploads failing | Verify all three Cloudinary env vars are set correctly |
| Auth cookies not working | Make sure you're accessing the app via `localhost`, not `127.0.0.1` |
| Posts not showing | Follow other users first -- the feed only shows posts from people you follow |
