type ValidationData = Record<string, unknown>;

const isObject = (data: unknown): data is ValidationData =>
  typeof data === "object" && data !== null && !Array.isArray(data);

export const validateCreateCategory = (data: unknown): boolean => {
  if (!isObject(data)) return false;

  return (
    typeof data.name === "string" &&
    data.name.trim().length >= 2 &&
    (data.description === undefined || typeof data.description === "string") &&
    (data.image === undefined || typeof data.image === "string")
  );
};

export const validateUpdateCategory = (data: unknown): boolean => {
  if (!isObject(data)) return false;

  const allowedFields = ["name", "description", "image", "isActive"];
  const fields = Object.keys(data);

  if (fields.length === 0) return false;
  if (!fields.every((field) => allowedFields.includes(field))) return false;

  if (
    data.name !== undefined &&
    (typeof data.name !== "string" || data.name.trim().length < 2)
  ) return false;

  if (data.description !== undefined && typeof data.description !== "string") {
    return false;
  }

  if (data.image !== undefined && typeof data.image !== "string") {
    return false;
  }

  if (data.isActive !== undefined && typeof data.isActive !== "boolean") {
    return false;
  }

  return true;
};

export const validateCategoryQuery = (data: unknown): boolean => {
  if (!isObject(data)) return false;

  if (
    data.isActive !== undefined &&
    !["true", "false"].includes(data.isActive as string)
  ) return false;

  return true;
};

export const validateCategoryId = (id: string): boolean =>
  /^[0-9a-fA-F]{24}$/.test(id);