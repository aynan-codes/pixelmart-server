type ValidationData = Record<string, unknown>;

const isObject = (data: unknown): data is ValidationData =>
  typeof data === "object" && data !== null && !Array.isArray(data);

const isValidString = (value: unknown): value is string =>
  typeof value === "string" && value.trim().length > 0;

const isValidNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value) && value >= 0;

const isValidStringArray = (value: unknown): boolean =>
  Array.isArray(value) && value.every((item) => typeof item === "string");

export const validateCreateProduct = (data: unknown): boolean => {
  if (!isObject(data)) return false;

  return (
    isValidString(data.name) &&
    isValidString(data.description) &&
    isValidNumber(data.price) &&
    isValidString(data.thumbnail) &&
    isValidString(data.category) &&
    isValidString(data.fileUrl) &&
    (data.shortDescription === undefined ||
      typeof data.shortDescription === "string") &&
    (data.discountPrice === undefined ||
      isValidNumber(data.discountPrice)) &&
    (data.images === undefined || isValidStringArray(data.images)) &&
    (data.tags === undefined || isValidStringArray(data.tags)) &&
    (data.fileSize === undefined || isValidNumber(data.fileSize)) &&
    (data.fileFormat === undefined || typeof data.fileFormat === "string")
  );
};

export const validateUpdateProduct = (data: unknown): boolean => {
  if (!isObject(data)) return false;

  const allowedFields = [
    "name",
    "description",
    "shortDescription",
    "price",
    "discountPrice",
    "thumbnail",
    "images",
    "category",
    "tags",
    "fileUrl",
    "fileSize",
    "fileFormat",
    "status",
    "isFeatured",
  ];

  const fields = Object.keys(data);

  if (fields.length === 0) return false;
  if (!fields.every((field) => allowedFields.includes(field))) return false;

  if (data.name !== undefined && !isValidString(data.name)) return false;
  if (data.description !== undefined && !isValidString(data.description)) return false;
  if (data.price !== undefined && !isValidNumber(data.price)) return false;
  if (data.discountPrice !== undefined && !isValidNumber(data.discountPrice)) return false;
  if (data.thumbnail !== undefined && !isValidString(data.thumbnail)) return false;
  if (data.category !== undefined && !isValidString(data.category)) return false;
  if (data.fileUrl !== undefined && !isValidString(data.fileUrl)) return false;

  if (
    data.shortDescription !== undefined &&
    typeof data.shortDescription !== "string"
  ) return false;

  if (data.images !== undefined && !isValidStringArray(data.images)) return false;
  if (data.tags !== undefined && !isValidStringArray(data.tags)) return false;
  if (data.fileSize !== undefined && !isValidNumber(data.fileSize)) return false;
  if (data.fileFormat !== undefined && typeof data.fileFormat !== "string") return false;

  if (
    data.status !== undefined &&
    !["draft", "published", "archived"].includes(data.status as string)
  ) return false;

  if (data.isFeatured !== undefined && typeof data.isFeatured !== "boolean") {
    return false;
  }

  return true;
};

export const validateProductId = (id: string): boolean =>
  /^[0-9a-fA-F]{24}$/.test(id);