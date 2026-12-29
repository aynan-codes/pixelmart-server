import bcrypt from "bcryptjs";
import { OAuth2Client } from "google-auth-library";
import AuthUser from "./auth.model";
import { env } from "../../config/env";
import ApiError from "../../utils/ApiError";
import {
  generateAccessToken,
  generateRefreshToken,
} from "../../utils/jwt";
import {
  IGoogleLoginPayload,
  ILoginPayload,
  IRegisterPayload,
} from "./auth.interface";

const googleClient = new OAuth2Client(env.GOOGLE_CLIENT_ID);

const createTokens = (user: {
  _id: unknown;
  email: string;
  role: "admin" | "seller" | "buyer";
}) => {
  const payload = {
    userId: String(user._id),
    email: user.email,
    role: user.role,
  };

  return {
    accessToken: generateAccessToken(payload),
    refreshToken: generateRefreshToken(payload),
  };
};

// Register with email and password
const registerUser = async (payload: IRegisterPayload) => {
  const { name, email, password, role } = payload;

  const existingUser = await AuthUser.findOne({
    email: email.toLowerCase(),
  });

  if (existingUser) {
    throw new ApiError(409, "An account with this email already exists.");
  }

  if (role !== "buyer" && role !== "seller") {
    throw new ApiError(400, "Please select a valid account type.");
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await AuthUser.create({
    name,
    email: email.toLowerCase(),
    password: hashedPassword,
    role,
    authProvider: "email",
    isVerified: false,
    isBlocked: false,
  });

  return {
    user: {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
      profileImage: user.profileImage,
    },
    ...createTokens(user),
  };
};

// Login with email and password
const loginUser = async (payload: ILoginPayload) => {
  const user = await AuthUser.findOne({
    email: payload.email.toLowerCase(),
  }).select("+password");

  if (!user || !user.password) {
    throw new ApiError(401, "Invalid email or password.");
  }

  const isPasswordMatched = await bcrypt.compare(
    payload.password,
    user.password
  );

  if (!isPasswordMatched) {
    throw new ApiError(401, "Invalid email or password.");
  }

  if (user.isBlocked) {
    throw new ApiError(403, "Your account has been blocked.");
  }

  return {
    user: {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
      profileImage: user.profileImage,
    },
    ...createTokens(user),
  };
};

// Login or Register with Google
const googleLogin = async (payload: IGoogleLoginPayload) => {
  if (!env.GOOGLE_CLIENT_ID) {
    throw new ApiError(500, "Google login is not configured.");
  }

  const ticket = await googleClient.verifyIdToken({
    idToken: payload.idToken,
    audience: env.GOOGLE_CLIENT_ID,
  });

  const googlePayload = ticket.getPayload();

  if (
    !googlePayload ||
    !googlePayload.email ||
    !googlePayload.sub ||
    !googlePayload.email_verified
  ) {
    throw new ApiError(401, "Invalid Google account information.");
  }

  const email = googlePayload.email.toLowerCase();

  let user = await AuthUser.findOne({
    $or: [
      { email },
      { googleId: googlePayload.sub },
    ],
  });

  if (!user) {
    const role = payload.role || "buyer";

    if (role !== "buyer" && role !== "seller") {
      throw new ApiError(400, "Please select a valid account type.");
    }

    user = await AuthUser.create({
      name: googlePayload.name || email.split("@")[0],
      email,
      googleId: googlePayload.sub,
      profileImage: googlePayload.picture || "",
      role,
      authProvider: "google",
      isVerified: true,
      isBlocked: false,
    });
  } else {
    if (user.isBlocked) {
      throw new ApiError(403, "Your account has been blocked.");
    }

    if (!user.googleId) {
      user.googleId = googlePayload.sub;
      user.isVerified = true;
      await user.save();
    }
  }

  return {
    user: {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
      profileImage: user.profileImage,
    },
    ...createTokens(user),
  };
};

const authService = {
  registerUser,
  loginUser,
  googleLogin,
};

export default authService;