type ValidationData = Record<string, unknown>;

const isObject = (data: unknown): data is ValidationData =>
  typeof data === "object" && data !== null && !Array.isArray(data);

const isValidObjectId = (id: unknown): boolean =>
  typeof id === "string" && /^[0-9a-fA-F]{24}$/.test(id);

const isNonEmptyString = (value: unknown): boolean =>
  typeof value === "string" && value.trim().length > 0;

const isValidShippingAddress = (data: unknown): boolean => {
  if (!isObject(data)) return false;

  const hasName =
    isNonEmptyString(data.fullName) ||
    isNonEmptyString(data.name);

  return (
    hasName &&
    isNonEmptyString(data.phone) &&
    isNonEmptyString(data.address) &&
    isNonEmptyString(data.country) &&
    (data.email === undefined ||
      (typeof data.email === "string" &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)))
  );
};

export const validateCreateOrder = (data: unknown): boolean => {
  if (!isObject(data)) return false;

  if (!Array.isArray(data.items) || data.items.length === 0) {
    return false;
  }

  const validItems = data.items.every((item: unknown) => {
    if (!isObject(item)) return false;

    return (
      isValidObjectId(item.product) &&
      typeof item.quantity === "number" &&
      Number.isInteger(item.quantity) &&
      item.quantity >= 1 &&
      item.quantity <= 100
    );
  });

  return (
    validItems &&
    isValidShippingAddress(data.shippingAddress) &&
    (data.paymentMethod === "stripe" ||
      data.paymentMethod === "cash")
  );
};

export const validateUpdateOrderStatus = (
  data: unknown
): boolean => {
  if (!isObject(data)) return false;

  const allowedStatuses = [
    "processing",
    "shipped",
    "delivered",
    "cancelled",
  ];

  return (
    Object.keys(data).length === 1 &&
    typeof data.status === "string" &&
    allowedStatuses.includes(data.status)
  );
};

export const validateOrderId = (id: string): boolean =>
  /^[0-9a-fA-F]{24}$/.test(id);