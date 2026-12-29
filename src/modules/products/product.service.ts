import Product from "./product.model";
import Category from "../categories/category.model";
import ApiError from "../../utils/ApiError";
import {
  ICreateProductPayload,
  IUpdateProductPayload,
  IProductQuery,
} from "./product.interface";

const generateSlug = (name: string): string =>
  name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const createProduct = async (
  payload: ICreateProductPayload,
  sellerId: string
) => {
  const category = await Category.findById(payload.category);

  if (!category || !category.isActive) {
    throw new ApiError(400, "Invalid or inactive category.");
  }

  const slug = generateSlug(payload.name);

  const existingProduct = await Product.findOne({ slug });

  if (existingProduct) {
    throw new ApiError(409, "A product with this name already exists.");
  }

  return Product.create({
    ...payload,
    slug,
    seller: sellerId,
    status: "draft",
  });
};

const getAllProducts = async (
  query: IProductQuery,
  isAdmin = false
) => {
  const {
    search,
    category,
    seller,
    minPrice,
    maxPrice,
    status,
    isFeatured,
    page = 1,
    limit = 12,
    sort = "newest",
  } = query;

  const filter: Record<string, unknown> = {};

  // Admin can view all product statuses.
  // Public users can only view published products.
  if (isAdmin) {
    if (status) {
      filter.status = status;
    }
  } else {
    filter.status = "published";
  }

  if (category) filter.category = category;
  if (seller) filter.seller = seller;

  if (typeof isFeatured === "boolean") {
    filter.isFeatured = isFeatured;
  }

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
      { tags: { $regex: search, $options: "i" } },
    ];
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    const priceFilter: Record<string, number> = {};

    if (minPrice !== undefined) {
      priceFilter.$gte = minPrice;
    }

    if (maxPrice !== undefined) {
      priceFilter.$lte = maxPrice;
    }

    filter.price = priceFilter;
  }

  const currentPage = Math.max(1, Number(page) || 1);
  const perPage = Math.min(100, Math.max(1, Number(limit) || 12));
  const skip = (currentPage - 1) * perPage;

  const sortOptions: Record<string, 1 | -1> =
    sort === "oldest"
      ? { createdAt: 1 }
      : sort === "price-low"
        ? { price: 1 }
        : sort === "price-high"
          ? { price: -1 }
          : sort === "popular"
            ? { salesCount: -1 }
            : { createdAt: -1 };

  const [products, total] = await Promise.all([
    Product.find(filter)
      .sort(sortOptions)
      .skip(skip)
      .limit(perPage),
    Product.countDocuments(filter),
  ]);

  return {
    products,
    pagination: {
      total,
      page: currentPage,
      limit: perPage,
      totalPages: Math.ceil(total / perPage),
    },
  };
};

const getProductById = async (productId: string) => {
  const product = await Product.findOne({
    _id: productId,
    status: "published",
  });

  if (!product) {
    throw new ApiError(404, "Product not found.");
  }

  return product;
};

const updateProduct = async (
  productId: string,
  userId: string,
  payload: IUpdateProductPayload,
  isAdmin: boolean
) => {
  const product = await Product.findById(productId);

  if (!product) {
    throw new ApiError(404, "Product not found.");
  }

  if (!isAdmin && product.seller !== userId) {
    throw new ApiError(403, "You cannot update this product.");
  }

  if (payload.category) {
    const category = await Category.findById(payload.category);

    if (!category || !category.isActive) {
      throw new ApiError(400, "Invalid or inactive category.");
    }

    product.category = payload.category;
  }

  if (payload.name) {
    const slug = generateSlug(payload.name);

    const existingProduct = await Product.findOne({
      slug,
      _id: { $ne: productId },
    });

    if (existingProduct) {
      throw new ApiError(409, "A product with this name already exists.");
    }

    product.name = payload.name;
    product.slug = slug;
  }

  const fields: (keyof IUpdateProductPayload)[] = [
    "description",
    "shortDescription",
    "price",
    "discountPrice",
    "thumbnail",
    "images",
    "tags",
    "fileUrl",
    "fileSize",
    "fileFormat",
    "status",
    "isFeatured",
  ];

  for (const field of fields) {
    if (payload[field] !== undefined) {
      (product as unknown as Record<string, unknown>)[field] =
        payload[field];
    }
  }

  await product.save();

  return product;
};

const deleteProduct = async (
  productId: string,
  userId: string,
  isAdmin: boolean
) => {
  const product = await Product.findById(productId);

  if (!product) {
    throw new ApiError(404, "Product not found.");
  }

  if (!isAdmin && product.seller !== userId) {
    throw new ApiError(403, "You cannot delete this product.");
  }

  await product.deleteOne();

  return product;
};

const getMyProducts = async (
  sellerId: string,
  query: IProductQuery
) => {
  const filter: Record<string, unknown> = {
    seller: sellerId,
  };

  if (query.status) {
    filter.status = query.status;
  }

  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 12));

  const [products, total] = await Promise.all([
    Product.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Product.countDocuments(filter),
  ]);

  return {
    products,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const productService = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  getMyProducts,
};

export default productService;