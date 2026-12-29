import User from "./user.model";
import ApiError from "../../utils/ApiError";
import {
  IUpdateUserPayload,
  IAdminUpdateUserPayload,
  IUserQuery,
} from "./user.interface";

// Get logged-in user's profile
const getMyProfile = async (userId: string) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  return user;
};

// Update logged-in user's profile
const updateMyProfile = async (
  userId: string,
  payload: IUpdateUserPayload
) => {
  const user = await User.findByIdAndUpdate(
    userId,
    { $set: payload },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  return user;
};

// Get all users (Admin)
const getAllUsers = async (query: IUserQuery) => {
  const {
    search,
    role,
    isBlocked,
    page = 1,
    limit = 10,
  } = query;

  const filter: Record<string, unknown> = {};

  if (role) {
    filter.role = role;
  }

  if (typeof isBlocked === "boolean") {
    filter.isBlocked = isBlocked;
  }

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
    ];
  }

  const currentPage = Math.max(1, Number(page));
  const perPage = Math.min(100, Math.max(1, Number(limit)));
  const skip = (currentPage - 1) * perPage;

  const [users, total] = await Promise.all([
    User.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(perPage),
    User.countDocuments(filter),
  ]);

  return {
    users,
    pagination: {
      total,
      page: currentPage,
      limit: perPage,
      totalPages: Math.ceil(total / perPage),
    },
  };
};

// Get a user by ID (Admin)
const getUserById = async (userId: string) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  return user;
};

// Update a user (Admin)
const updateUserByAdmin = async (
  userId: string,
  payload: IAdminUpdateUserPayload
) => {
  const user = await User.findByIdAndUpdate(
    userId,
    { $set: payload },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  return user;
};

const userService = {
  getMyProfile,
  updateMyProfile,
  getAllUsers,
  getUserById,
  updateUserByAdmin,
};

export default userService;