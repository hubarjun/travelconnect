import mongoose, { Schema, type Document, type Model } from "mongoose"

export interface IComment extends Document {
  _id: mongoose.Types.ObjectId
  post: mongoose.Types.ObjectId
  user: mongoose.Types.ObjectId
  text: string
  createdAt: Date
  updatedAt: Date
}

const CommentSchema = new Schema<IComment>(
  {
    post: { type: Schema.Types.ObjectId, ref: "Post", required: true },
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    text: { type: String, required: true, maxlength: 1000 },
  },
  { timestamps: true }
)

CommentSchema.index({ post: 1, createdAt: -1 })

const Comment: Model<IComment> =
  mongoose.models.Comment || mongoose.model<IComment>("Comment", CommentSchema)

export default Comment
