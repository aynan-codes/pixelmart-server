import mongoose, { Schema, Model } from "mongoose";
import { IAuthUser } from "./auth.interface";

const authUserSchema = new Schema<IAuthUser>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      select: false,
    },
    profileImage: {
      type: String,
      default: "",
    },
    role: {
      type: String,
      enum: ["admin", "seller", "buyer"],
      default: "buyer",
    },
    authProvider: {
      type: String,
      enum: ["email", "google"],
      default: "email",
    },
    googleId: {
      type: String,
      sparse: true,
    },
    stripeCustomerId: {
      type: String,
      default: undefined,
      index: true,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    isBlocked: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

const AuthUser: Model<IAuthUser> =
  mongoose.models.AuthUser ||
  mongoose.model<IAuthUser>("AuthUser", authUserSchema);

export default AuthUser;