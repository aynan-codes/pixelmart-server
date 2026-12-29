type ValidationData = Record<string, unknown>;

const isObject = (data: unknown): data is ValidationData =>
  typeof data === "object" && data !== null && !Array.isArray(data);

export const validateAddToWishlist = (data: unknown): boolean => {
  if (!isObject(data)) return false;

  return (
    typeof data.productId === "string" &&
    /^[0-9a-fA-F]{24}$/.test(data.productId)
  );
};

export const validateWishlistProductId = (id: string): boolean =>
  /^[0-9a-fA-F]{24}$/.test(id);