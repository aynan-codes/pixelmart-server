import Category from "./category.model";
import ApiError from "../../utils/ApiError";
import {
  ICreateCategoryPayload,
  IUpdateCategoryPayload,
  ICategoryQuery,
} from "./category.interface";

const generateSlug = (name: string): string =>
  name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const createCategory = async (payload: ICreateCategoryPayload) => {
  const slug = generateSlug(payload.name);

  const existingCategory = await Category.findOne({
    $or: [
      { name: { $regex: `^${payload.name.trim()}$`, $options: "i" } },
      { slug },
    ],
  });

  if (existingCategory) {
    throw new ApiError(409, "Category already exists.");
  }

  return Category.create({
    ...payload,
    name: payload.name.trim(),
    slug,
  });
};

const getAllCategories = async (query: ICategoryQuery) => {
  const { search, isActive, page = 1, limit = 10 } = query;

  const filter: Record<string, unknown> = {};

  if (typeof isActive === "boolean") {
    filter.isActive = isActive;
  }

  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: "i" } },
      { description: { $regex: search, $options: "i" } },
    ];
  }

  const currentPage = Math.max(1, Number(page));
  const perPage = Math.min(100, Math.max(1, Number(limit)));
  const skip = (currentPage - 1) * perPage;

  const [categories, total] = await Promise.all([
    Category.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(perPage),
    Category.countDocuments(filter),
  ]);

  return {
    categories,
    pagination: {
      total,
      page: currentPage,
      limit: perPage,
      totalPages: Math.ceil(total / perPage),
    },
  };
};

const getCategoryById = async (categoryId: string) => {
  const category = await Category.findById(categoryId);

  if (!category) {
    throw new ApiError(404, "Category not found.");
  }

  return category;
};

const updateCategory = async (
  categoryId: string,
  payload: IUpdateCategoryPayload
) => {
  const category = await Category.findById(categoryId);

  if (!category) {
    throw new ApiError(404, "Category not found.");
  }

  if (payload.name) {
    const slug = generateSlug(payload.name);

    const existingCategory = await Category.findOne({
      _id: { $ne: categoryId },
      $or: [
        { name: { $regex: `^${payload.name.trim()}$`, $options: "i" } },
        { slug },
      ],
    });

    if (existingCategory) {
      throw new ApiError(409, "Category name already exists.");
    }

    category.name = payload.name.trim();
    category.slug = slug;
  }

  if (payload.description !== undefined) {
    category.description = payload.description;
  }

  if (payload.image !== undefined) {
    category.image = payload.image;
  }

  if (payload.isActive !== undefined) {
    category.isActive = payload.isActive;
  }

  await category.save();

  return category;
};

const deleteCategory = async (categoryId: string) => {
  const category = await Category.findByIdAndDelete(categoryId);

  if (!category) {
    throw new ApiError(404, "Category not found.");
  }

  return category;
};

const categoryService = {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
};

export default categoryService;