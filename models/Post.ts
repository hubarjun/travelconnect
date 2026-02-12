import mongoose, { Schema, type Document, type Model } from "mongoose"

export interface IPost extends Document {
  _id: mongoose.Types.ObjectId
  user: mongoose.Types.ObjectId
  caption: string
  mediaUrl: string
  mediaType: "image" | "video"
  location: string
  likes: mongoose.Types.ObjectId[]
  commentCount: number
  createdAt: Date
  updatedAt: Date
}

const PostSchema = new Schema<IPost>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    caption: { type: String, default: "", maxlength: 2200 },
    mediaUrl: { type: String, required: true },
    mediaType: { type: String, enum: ["image", "video"], default: "image" },
    location: { type: String, default: "" },
    likes: [{ type: Schema.Types.ObjectId, ref: "User" }],
    commentCount: { type: Number, default: 0 },
  },
  { timestamps: true }
)

PostSchema.index({ user: 1, createdAt: -1 })
PostSchema.index({ createdAt: -1 })

const Post: Model<IPost> =
  mongoose.models.Post || mongoose.model<IPost>("Post", PostSchema)

export default Post
