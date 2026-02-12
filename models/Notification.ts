import mongoose, { Schema, type Document, type Model } from "mongoose"

export interface INotification extends Document {
  _id: mongoose.Types.ObjectId
  recipient: mongoose.Types.ObjectId
  sender: mongoose.Types.ObjectId
  type: "like" | "comment" | "follow"
  post?: mongoose.Types.ObjectId
  read: boolean
  createdAt: Date
  updatedAt: Date
}

const NotificationSchema = new Schema<INotification>(
  {
    recipient: { type: Schema.Types.ObjectId, ref: "User", required: true },
    sender: { type: Schema.Types.ObjectId, ref: "User", required: true },
    type: {
      type: String,
      enum: ["like", "comment", "follow"],
      required: true,
    },
    post: { type: Schema.Types.ObjectId, ref: "Post" },
    read: { type: Boolean, default: false },
  },
  { timestamps: true }
)

NotificationSchema.index({ recipient: 1, createdAt: -1 })

const Notification: Model<INotification> =
  mongoose.models.Notification ||
  mongoose.model<INotification>("Notification", NotificationSchema)

export default Notification
