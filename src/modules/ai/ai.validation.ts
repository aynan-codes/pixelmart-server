import ApiError from "../../utils/ApiError";

export interface IAIMessage {
  role: "user" | "assistant";
  content: string;
}

export interface IAIRequestPayload {
  message: string;
  history?: IAIMessage[];
}

export const validateAIRequest = (
  data: unknown
): IAIRequestPayload => {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new ApiError(400, "Invalid AI request.");
  }

  const payload = data as Record<string, unknown>;

  const allowedFields = ["message", "history"];

  if (Object.keys(payload).some((key) => !allowedFields.includes(key))) {
    throw new ApiError(400, "Unexpected request fields.");
  }

  if (
    typeof payload.message !== "string" ||
    !payload.message.trim()
  ) {
    throw new ApiError(400, "Message is required.");
  }

  if (payload.message.trim().length > 1000) {
    throw new ApiError(400, "Message cannot exceed 1000 characters.");
  }

  let history: IAIMessage[] = [];

  if (payload.history !== undefined) {
    if (
      !Array.isArray(payload.history) ||
      payload.history.length > 10
    ) {
      throw new ApiError(400, "Invalid conversation history.");
    }

    history = payload.history.map((item) => {
      if (
        !item ||
        typeof item !== "object" ||
        Array.isArray(item)
      ) {
        throw new ApiError(400, "Invalid conversation message.");
      }

      const message = item as Record<string, unknown>;

      if (
        Object.keys(message).some(
          (key) => !["role", "content"].includes(key)
        )
      ) {
        throw new ApiError(400, "Unexpected conversation fields.");
      }

      if (
        !["user", "assistant"].includes(message.role as string) ||
        typeof message.content !== "string" ||
        !message.content.trim() ||
        message.content.trim().length > 1000
      ) {
        throw new ApiError(400, "Invalid conversation message.");
      }

      return {
        role: message.role as "user" | "assistant",
        content: message.content.trim(),
      };
    });
  }

  return {
    message: payload.message.trim(),
    history,
  };
};