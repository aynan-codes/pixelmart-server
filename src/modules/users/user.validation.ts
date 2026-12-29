type ValidationData = Record<string, unknown>;

const isObject = (data: unknown): data is ValidationData =>
  typeof data === "object" && data !== null && !Array.isArray(data);

// Update own profile
export const validateUpdateProfile = (data: unknown): boolean => {
  if (!isObject(data)) return false;

  const allowedFields = ["name", "profileImage"];
  const fields = Object.keys(data);

  if (fields.length === 0) return false;
  if (!fields.every((field) => allowedFields.includes(field))) return false;

  if (
    data.name !== undefined &&
    (typeof data.name !== "string" || data.name.trim().length < 2)
  ) {
    return false;
  }

  if (
    data.profileImage !== undefined &&
    typeof data.profileImage !== "string"
  ) {
    return false;
  }

  return true;
};

// Admin update user
export const validateAdminUpdateUser = (data: unknown): boolean => {
  if (!isObject(data)) return false;

  const allowedFields = ["name", "profileImage", "role", "isBlocked"];
  const fields = Object.keys(data);

  if (fields.length === 0) return false;
  if (!fields.every((field) => allowedFields.includes(field))) return false;

  if (
    data.name !== undefined &&
    (typeof data.name !== "string" || data.name.trim().length < 2)
  ) {
    return false;
  }

  if (
    data.profileImage !== undefined &&
    typeof data.profileImage !== "string"
  ) {
    return false;
  }

  if (
    data.role !== undefined &&
    !["admin", "seller", "buyer"].includes(data.role as string)
  ) {
    return false;
  }

  if (
    data.isBlocked !== undefined &&
    typeof data.isBlocked !== "boolean"
  ) {
    return false;
  }

  return true;
};

export const validateUserId = (id: string): boolean => {
  return /^[0-9a-fA-F]{24}$/.test(id);
};

export const validateUserQuery = (data: unknown): boolean => {
  if (!isObject(data)) return false;

  if (
    data.role !== undefined &&
    !["admin", "seller", "buyer"].includes(data.role as string)
  ) {
    return false;
  }

  if (
    data.isBlocked !== undefined &&
    !["true", "false"].includes(data.isBlocked as string)
  ) {
    return false;
  }

  return true;
};