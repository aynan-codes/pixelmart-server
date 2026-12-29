type ValidationData = Record<string, unknown>;

const isObject = (data: unknown): data is ValidationData =>
  typeof data === "object" && data !== null && !Array.isArray(data);

export const validateCreateSeller = (data: unknown): boolean => {
  if (!isObject(data)) return false;

  return (
    typeof data.shopName === "string" &&
    data.shopName.trim().length >= 3 &&
    data.shopName.trim().length <= 100 &&
    typeof data.description === "string" &&
    data.description.trim().length >= 10 &&
    data.description.trim().length <= 1000 &&
    typeof data.phone === "string" &&
    data.phone.trim().length >= 6 &&
    data.phone.trim().length <= 20 &&
    typeof data.address === "string" &&
    data.address.trim().length >= 5 &&
    data.address.trim().length <= 300 &&
    (data.logo === undefined || typeof data.logo === "string") &&
    (data.banner === undefined || typeof data.banner === "string")
  );
};

export const validateUpdateSeller = (data: unknown): boolean => {
  if (!isObject(data)) return false;

  const fields = Object.keys(data);
  const allowedFields = [
    "shopName",
    "description",
    "logo",
    "banner",
    "phone",
    "address",
  ];

  if (fields.length === 0) return false;
  if (!fields.every((field) => allowedFields.includes(field))) return false;

  if (
    data.shopName !== undefined &&
    (typeof data.shopName !== "string" ||
      data.shopName.trim().length < 3 ||
      data.shopName.trim().length > 100)
  ) return false;

  if (
    data.description !== undefined &&
    (typeof data.description !== "string" ||
      data.description.trim().length < 10 ||
      data.description.trim().length > 1000)
  ) return false;

  if (
    data.phone !== undefined &&
    (typeof data.phone !== "string" ||
      data.phone.trim().length < 6 ||
      data.phone.trim().length > 20)
  ) return false;

  if (
    data.address !== undefined &&
    (typeof data.address !== "string" ||
      data.address.trim().length < 5 ||
      data.address.trim().length > 300)
  ) return false;

  if (data.logo !== undefined && typeof data.logo !== "string") {
    return false;
  }

  if (data.banner !== undefined && typeof data.banner !== "string") {
    return false;
  }

  return true;
};