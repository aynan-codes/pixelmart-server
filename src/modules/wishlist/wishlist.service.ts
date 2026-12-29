import Wishlist from "./wishlist.model";
import Product from "../products/product.model";
import ApiError from "../../utils/ApiError";

const getWishlist = async (userId: string) => {
  let wishlist = await Wishlist.findOne({ user: userId });

  if (!wishlist) {
    wishlist = await Wishlist.create({
      user: userId,
      products: [],
    });
  }

  const products = await Product.find({
    _id: { $in: wishlist.products },
    status: "published",
  });

  return {
    wishlist,
    products,
  };
};

const addToWishlist = async (userId: string, productId: string) => {
  const product = await Product.findOne({
    _id: productId,
    status: "published",
  });

  if (!product) {
    throw new ApiError(404, "Product not found.");
  }

  let wishlist = await Wishlist.findOne({ user: userId });

  if (!wishlist) {
    wishlist = await Wishlist.create({
      user: userId,
      products: [],
    });
  }

  if (wishlist.products.includes(productId)) {
    throw new ApiError(409, "Product already exists in wishlist.");
  }

  wishlist.products.push(productId);
  await wishlist.save();

  return wishlist;
};

const removeFromWishlist = async (
  userId: string,
  productId: string
) => {
  const wishlist = await Wishlist.findOne({ user: userId });

  if (!wishlist) {
    throw new ApiError(404, "Wishlist not found.");
  }

  if (!wishlist.products.includes(productId)) {
    throw new ApiError(404, "Product not found in wishlist.");
  }

  wishlist.products = wishlist.products.filter(
    (id) => id !== productId
  );

  await wishlist.save();

  return wishlist;
};

const clearWishlist = async (userId: string) => {
  const wishlist = await Wishlist.findOne({ user: userId });

  if (!wishlist) {
    throw new ApiError(404, "Wishlist not found.");
  }

  wishlist.products = [];
  await wishlist.save();

  return wishlist;
};

const wishlistService = {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  clearWishlist,
};

export default wishlistService;