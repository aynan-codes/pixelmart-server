type ValidationData = Record<string, unknown>;

const isObject = (data: unknown): data is ValidationData =>
  typeof data === "object" && data !== null && !Array.isArray(data);

export const validateCreateReview = (data: unknown): boolean => {
  if (!isObject(data)) return false;

  return (
    typeof data.product === "string" &&
    /^[0-9a-fA-F]{24}$/.test(data.product) &&
    typeof data.rating === "number" &&
    Number.isInteger(data.rating) &&
    data.rating >= 1 &&
    data.rating <= 5 &&
    typeof data.comment === "string" &&
    data.comment.trim().length >= 3 &&
    data.comment.trim().length <= 1000
  );
};

export const validateUpdateReview = (data: unknown): boolean => {
  if (!isObject(data)) return false;

  const fields = Object.keys(data);
  const allowedFields = ["rating", "comment"];

  if (fields.length === 0) return false;
  if (!fields.every((field) => allowedFields.includes(field))) return false;

  if (
    data.rating !== undefined &&
    (typeof data.rating !== "number" ||
      !Number.isInteger(data.rating) ||
      data.rating < 1 ||
      data.rating > 5)
  ) return false;

  if (
    data.comment !== undefined &&
    (typeof data.comment !== "string" ||
      data.comment.trim().length < 3 ||
      data.comment.trim().length > 1000)
  ) return false;

  return true;
};

export const validateReviewId = (id: string): boolean =>
  /^[0-9a-fA-F]{24}$/.test(id);