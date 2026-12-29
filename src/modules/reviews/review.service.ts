import Review from "./review.model";
import Product from "../products/product.model";
import User from "../users/user.model";
import ApiError from "../../utils/ApiError";
import notificationService from "../notifications/notification.service";

import {
  ICreateReviewPayload,
  IUpdateReviewPayload,
  IReviewQuery,
} from "./review.interface";

const updateProductRating = async (productId: string) => {
  const result = await Review.aggregate([
    {
      $match: {
        product: productId,
        isApproved: true,
      },
    },
    {
      $group: {
        _id: "$product",
        averageRating: { $avg: "$rating" },
        totalReviews: { $sum: 1 },
      },
    },
  ]);

  const averageRating =
    result.length > 0 ? Number(result[0].averageRating.toFixed(1)) : 0;

  const totalReviews =
    result.length > 0 ? result[0].totalReviews : 0;

  await Product.findByIdAndUpdate(productId, {
    averageRating,
    totalReviews,
  });
};

const createReview = async (
  userId: string,
  payload: ICreateReviewPayload
) => {
  const product = await Product.findOne({
    _id: payload.product,
    status: "published",
  });

  if (!product) {
    throw new ApiError(404, "Product not found.");
  }

  const existingReview = await Review.findOne({
    product: payload.product,
    user: userId,
  });

  if (existingReview) {
    throw new ApiError(409, "You have already reviewed this product.");
  }

  const review = await Review.create({
    product: payload.product,
    user: userId,
    rating: payload.rating,
    comment: payload.comment,
  });

  try {
    await notificationService.createNotification({
      user: product.seller,
      title: "New Product Review",
      message: `Your product "${product.name}" has received a new review.`,
      type: "review",
      link: `/dashboard/seller/products/${product._id}`,
    });
  } catch (error) {
    console.error("Review notification creation failed:", error);
  }

  return review;
};

const getAllReviews = async (query: IReviewQuery) => {
  const { product, user, rating, page = 1, limit = 10 } = query;

  const filter: Record<string, unknown> = {
    isApproved: true,
  };

  if (product) filter.product = product;
  if (user) filter.user = user;
  if (rating !== undefined) filter.rating = rating;

  const currentPage = Math.max(1, Number(page));
  const perPage = Math.min(100, Math.max(1, Number(limit)));
  const skip = (currentPage - 1) * perPage;

  const [reviews, total] = await Promise.all([
    Review.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(perPage),
    Review.countDocuments(filter),
  ]);

  return {
    reviews,
    pagination: {
      total,
      page: currentPage,
      limit: perPage,
      totalPages: Math.ceil(total / perPage),
    },
  };
};

// Get all reviews for Admin (Approved + Pending)
const getAllAdminReviews = async (query: IReviewQuery) => {
  const { product, user, rating, page = 1, limit = 10 } = query;

  const filter: Record<string, unknown> = {};

  if (product) filter.product = product;
  if (user) filter.user = user;
  if (rating !== undefined) filter.rating = rating;

  const currentPage = Math.max(1, Number(page));
  const perPage = Math.min(100, Math.max(1, Number(limit)));
  const skip = (currentPage - 1) * perPage;

  const [reviews, total] = await Promise.all([
    Review.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(perPage)
      .lean(),
    Review.countDocuments(filter),
  ]);

  const productIds = [...new Set(reviews.map((review) => review.product))];
  const userIds = [...new Set(reviews.map((review) => review.user))];

  const [products, users] = await Promise.all([
    Product.find({ _id: { $in: productIds } })
      .select("name")
      .lean(),
    User.find({ _id: { $in: userIds } })
      .select("name email")
      .lean(),
  ]);

  const productMap = new Map(
    products.map((item) => [item._id.toString(), item.name])
  );

  const userMap = new Map(
    users.map((item) => [
      item._id.toString(),
      {
        name: item.name,
        email: item.email,
      },
    ])
  );

  return {
    reviews: reviews.map((review) => ({
      ...review,
      product: {
        _id: review.product,
        name: productMap.get(review.product) || "Unknown Product",
      },
      user: {
        _id: review.user,
        name: userMap.get(review.user)?.name || "Unknown User",
        email: userMap.get(review.user)?.email || "",
      },
    })),
    pagination: {
      total,
      page: currentPage,
      limit: perPage,
      totalPages: Math.ceil(total / perPage),
    },
  };
};

const getMyReviews = async (userId: string) => {
  return Review.find({ user: userId }).sort({ createdAt: -1 });
};

const updateReview = async (
  reviewId: string,
  userId: string,
  payload: IUpdateReviewPayload,
  isAdmin: boolean
) => {
  const review = await Review.findById(reviewId);

  if (!review) {
    throw new ApiError(404, "Review not found.");
  }

  if (!isAdmin && review.user !== userId) {
    throw new ApiError(403, "You cannot update this review.");
  }

  if (payload.rating !== undefined) {
    review.rating = payload.rating;
  }

  if (payload.comment !== undefined) {
    review.comment = payload.comment;
  }

  if (!isAdmin) {
    review.isApproved = false;
  }

  await review.save();

  if (review.isApproved) {
    await updateProductRating(review.product);
  }

  return review;
};

const deleteReview = async (
  reviewId: string,
  userId: string,
  isAdmin: boolean
) => {
  const review = await Review.findById(reviewId);

  if (!review) {
    throw new ApiError(404, "Review not found.");
  }

  if (!isAdmin && review.user !== userId) {
    throw new ApiError(403, "You cannot delete this review.");
  }

  const productId = review.product;
  await review.deleteOne();

  await updateProductRating(productId);

  return review;
};

const approveReview = async (reviewId: string) => {
  const review = await Review.findById(reviewId);

  if (!review) {
    throw new ApiError(404, "Review not found.");
  }

  review.isApproved = true;
  await review.save();

  await updateProductRating(review.product);

  return review;
};


// Get reviews for products owned by the logged-in seller
const getSellerReviews = async (
  sellerId: string,
  query: IReviewQuery
) => {
  const { rating, page = 1, limit = 10 } = query;

  const products = await Product.find({ seller: sellerId })
    .select("_id name")
    .lean();

  const productIds = products.map((product) => product._id.toString());

  const filter: Record<string, unknown> = {
    product: { $in: productIds },
  };

  if (rating !== undefined) filter.rating = rating;

  const currentPage = Math.max(1, Number(page));
  const perPage = Math.min(100, Math.max(1, Number(limit)));
  const skip = (currentPage - 1) * perPage;

  const [reviews, total] = await Promise.all([
    Review.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(perPage)
      .lean(),
    Review.countDocuments(filter),
  ]);

  const userIds = [...new Set(reviews.map((review) => review.user))];

  const users = await User.find({ _id: { $in: userIds } })
    .select("name email")
    .lean();

  const productMap = new Map(
    products.map((product) => [
      product._id.toString(),
      product.name,
    ])
  );

  const userMap = new Map(
    users.map((user) => [
      user._id.toString(),
      { name: user.name, email: user.email },
    ])
  );

  return {
    reviews: reviews.map((review) => ({
      ...review,
      product: {
        _id: review.product,
        name: productMap.get(review.product) || "Unknown Product",
      },
      user: {
        _id: review.user,
        name: userMap.get(review.user)?.name || "Unknown User",
        email: userMap.get(review.user)?.email || "",
      },
    })),
    pagination: {
      total,
      page: currentPage,
      limit: perPage,
      totalPages: Math.ceil(total / perPage),
    },
  };
};
const reviewService = {
  createReview,
  getAllReviews,
  getAllAdminReviews,
  getMyReviews,
  getSellerReviews,
  updateReview,
  deleteReview,
  approveReview,
};

export default reviewService;

