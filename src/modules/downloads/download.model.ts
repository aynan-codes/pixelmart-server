import mongoose, { Schema, Model } from "mongoose";
import { IDownload } from "./download.interface";

const downloadSchema = new Schema<IDownload>(
  {
    user: {
      type: String,
      required: true,
      index: true,
    },
    product: {
      type: String,
      required: true,
      index: true,
    },
    order: {
      type: String,
      required: true,
      index: true,
    },
    downloadCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    lastDownloadedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

downloadSchema.index(
  { user: 1, product: 1, order: 1 },
  { unique: true }
);

const Download: Model<IDownload> =
  mongoose.models.Download ||
  mongoose.model<IDownload>("Download", downloadSchema);

export default Download;