import mongoose, { Schema, Model } from "mongoose";
import { ISeller } from "./seller.interface";

const sellerSchema = new Schema<ISeller>(
  {
    user: {
      type: String,
      required: true,
      unique: true,
      ref: "AuthUser",
    },
    shopName: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 100,
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },
    logo: {
      type: String,
      default: "",
    },
    banner: {
      type: String,
      default: "",
    },
    phone: {
      type: String,
      required: true,
      trim: true,
      default: "Not provided",
    },
    address: {
      type: String,
      required: true,
      trim: true,
      default: "Not provided",
    },
    isApproved: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

sellerSchema.index({ shopName: 1 });
sellerSchema.index({ isApproved: 1, isActive: 1 });

const Seller: Model<ISeller> =
  mongoose.models.Seller ||
  mongoose.model<ISeller>("Seller", sellerSchema);

export default Seller;