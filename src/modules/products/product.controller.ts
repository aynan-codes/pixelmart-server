import { Request, Response } from "express";
import catchAsync from "../../utils/catchAsync";
import sendResponse from "../../utils/sendResponse";
import productService from "./product.service";

const createProduct = catchAsync(async (req: Request, res: Response) => {
  const result = await productService.createProduct(
    req.body,
    req.user!.userId
  );

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: "Product created successfully.",
    data: result,
  });
});

const getAllProducts = catchAsync(async (req: Request, res: Response) => {
  const result = await productService.getAllProducts({
    search: req.query.search as string | undefined,
    category: req.query.category as string | undefined,
    seller: req.query.seller as string | undefined,
    minPrice:
      req.query.minPrice !== undefined
        ? Number(req.query.minPrice)
        : undefined,
    maxPrice:
      req.query.maxPrice !== undefined
        ? Number(req.query.maxPrice)
        : undefined,
    status: req.query.status as
      | "draft"
      | "published"
      | "archived"
      | undefined,
    isFeatured:
      req.query.isFeatured === undefined
        ? undefined
        : req.query.isFeatured === "true",
    page: Number(req.query.page) || 1,
    limit: Number(req.query.limit) || 12,
    sort: req.query.sort as string | undefined,
  });

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Products retrieved successfully.",
    data: result,
  });
});

// Admin: Get all products including draft and archived
const getAllAdminProducts = catchAsync(
  async (req: Request, res: Response) => {
    const result = await productService.getAllProducts(
      {
        search: req.query.search as string | undefined,
        category: req.query.category as string | undefined,
        seller: req.query.seller as string | undefined,
        minPrice:
          req.query.minPrice !== undefined
            ? Number(req.query.minPrice)
            : undefined,
        maxPrice:
          req.query.maxPrice !== undefined
            ? Number(req.query.maxPrice)
            : undefined,
        status: req.query.status as
          | "draft"
          | "published"
          | "archived"
          | undefined,
        isFeatured:
          req.query.isFeatured === undefined
            ? undefined
            : req.query.isFeatured === "true",
        page: Number(req.query.page) || 1,
        limit: Number(req.query.limit) || 12,
        sort: req.query.sort as string | undefined,
      },
      true
    );

    sendResponse(res, {
      statusCode: 200,
      success: true,
      message: "All products retrieved successfully.",
      data: result,
    });
  }
);

const getProductById = catchAsync(async (req: Request, res: Response) => {
  const result = await productService.getProductById(
    req.params.id as string
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Product retrieved successfully.",
    data: result,
  });
});

const updateProduct = catchAsync(async (req: Request, res: Response) => {
  const result = await productService.updateProduct(
    req.params.id as string,
    req.user!.userId,
    req.body,
    req.user!.role === "admin"
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Product updated successfully.",
    data: result,
  });
});

const deleteProduct = catchAsync(async (req: Request, res: Response) => {
  const result = await productService.deleteProduct(
    req.params.id as string,
    req.user!.userId,
    req.user!.role === "admin"
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Product deleted successfully.",
    data: result,
  });
});

const getMyProducts = catchAsync(async (req: Request, res: Response) => {
  const result = await productService.getMyProducts(
    req.user!.userId,
    {
      status: req.query.status as
        | "draft"
        | "published"
        | "archived"
        | undefined,
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 12,
    }
  );

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: "Your products retrieved successfully.",
    data: result,
  });
});

const productController = {
  createProduct,
  getAllProducts,
  getAllAdminProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  getMyProducts,
};

export default productController;