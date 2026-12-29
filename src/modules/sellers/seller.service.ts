import Seller from "./seller.model";
import User from "../users/user.model";
import ApiError from "../../utils/ApiError";
import {
  ICreateSellerPayload,
  IUpdateSellerPayload,
  ISellerQuery,
} from "./seller.interface";

const createSellerApplication = async (
  userId: string,
  payload: ICreateSellerPayload
) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  if (user.role !== "buyer") {
    throw new ApiError(400, "Only buyers can apply to become sellers.");
  }

  const existingSeller = await Seller.findOne({ user: userId });

  if (existingSeller) {
    throw new ApiError(
      409,
      "You have already submitted a seller application."
    );
  }

  const seller = await Seller.create({
    user: userId,
    ...payload,
  });

  return seller;
};

const getAllSellers = async (query: ISellerQuery) => {
  const {
    search,
    isApproved,
    isActive,
    page = 1,
    limit = 10,
  } = query;

  const filter: Record<string, unknown> = {};

  if (isApproved !== undefined) {
    filter.isApproved = isApproved;
  }

  if (isActive !== undefined) {
    filter.isActive = isActive;
  }

  if (search) {
    filter.$or = [
      { shopName: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
    ];
  }

  const currentPage = Math.max(1, Number(page));
  const perPage = Math.min(100, Math.max(1, Number(limit)));
  const skip = (currentPage - 1) * perPage;

  const [sellers, total] = await Promise.all([
    Seller.find(filter)
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(perPage),
    Seller.countDocuments(filter),
  ]);

  return {
    sellers,
    pagination: {
      total,
      page: currentPage,
      limit: perPage,
      totalPages: Math.ceil(total / perPage),
    },
  };
};

const getMySellerProfile = async (userId: string) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new ApiError(404, "User not found.");
  }

  if (user.role !== "seller") {
    throw new ApiError(403, "Only sellers can access this profile.");
  }

  let seller = await Seller.findOne({ user: userId });

  // Automatically create a profile if one does not exist.
  if (!seller) {
    const shopName = `${user.name}'s Store`.slice(0, 100);

    seller = await Seller.create({
      user: userId,
      shopName,
      description: "Welcome to my store.",
      phone: "Not provided",
      address: "Not provided",
      isApproved: false,
      isActive: true,
    });
  }

  return Seller.findById(seller._id).populate(
    "user",
    "name email"
  );
};

const getSellerById = async (sellerId: string) => {
  const seller = await Seller.findById(sellerId).populate(
    "user",
    "name email"
  );

  if (!seller) {
    throw new ApiError(404, "Seller not found.");
  }

  if (!seller.isApproved || !seller.isActive) {
    throw new ApiError(404, "Seller not found.");
  }

  return seller;
};

const updateMySellerProfile = async (
  userId: string,
  payload: IUpdateSellerPayload
) => {
  const seller = await Seller.findOne({ user: userId });

  if (!seller) {
    throw new ApiError(404, "Seller profile not found.");
  }

  if (!seller.isActive) {
    throw new ApiError(403, "Your seller account is inactive.");
  }

  Object.assign(seller, payload);

  await seller.save();

  return seller;
};

const approveSeller = async (sellerId: string) => {
  const seller = await Seller.findById(sellerId);

  if (!seller) {
    throw new ApiError(404, "Seller not found.");
  }

  seller.isApproved = true;
  await seller.save();

  await User.findByIdAndUpdate(seller.user, {
    role: "seller",
  });

  return seller;
};

const updateSellerStatus = async (
  sellerId: string,
  isActive: boolean
) => {
  const seller = await Seller.findById(sellerId);

  if (!seller) {
    throw new ApiError(404, "Seller not found.");
  }

  seller.isActive = isActive;
  await seller.save();

  return seller;
};

const sellerService = {
  createSellerApplication,
  getAllSellers,
  getMySellerProfile,
  getSellerById,
  updateMySellerProfile,
  approveSeller,
  updateSellerStatus,
};

export default sellerService;