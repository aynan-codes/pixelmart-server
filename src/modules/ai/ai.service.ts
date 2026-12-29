import OpenAI from "openai";
import { env } from "../../config/env";
import Product from "../products/product.model";
import ApiError from "../../utils/ApiError";
import { IAIRequestPayload } from "./ai.validation";

const createAIResponse = async (
  _userId: string,
  payload: IAIRequestPayload
) => {
  if (!env.GROQ_API_KEY) {
    throw new ApiError(
      503,
      "AI Assistant is not configured. Please add a valid Groq API key."
    );
  }

  try {
    const groq = new OpenAI({
      apiKey: env.GROQ_API_KEY,
      baseURL: "https://api.groq.com/openai/v1",
      timeout: 30000,
      maxRetries: 1,
    });

    const products = await Product.find({
      status: "published",
    })
      .select(
        "name description shortDescription price discountPrice category tags averageRating salesCount"
      )
      .sort({ salesCount: -1 })
      .limit(30)
      .lean();

    const productContext = products.map((product) => ({
      name: product.name,
      description:
        product.shortDescription || product.description,
      price:
        typeof product.discountPrice === "number" &&
        product.discountPrice > 0 &&
        product.discountPrice < product.price
          ? product.discountPrice
          : product.price,
      category: product.category,
      tags: product.tags,
      rating: product.averageRating,
      sales: product.salesCount,
    }));

    const systemPrompt = `
You are PixelMart AI Shopping Assistant.

Your responsibilities:
1. Answer buyer questions politely and clearly.
2. Recommend relevant digital products from the provided catalog.
3. Help users discover products by category, name, or tags.
4. Explain product features and prices accurately.
5. Only recommend products that exist in the provided catalog.
6. Never invent product names, prices, ratings, or features.
7. If no matching product exists, say so honestly.
8. Keep answers concise and helpful.

PixelMart product catalog:
${JSON.stringify(productContext)}
`;

    const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
      {
        role: "system",
        content: systemPrompt,
      },
      ...(payload.history || []).map((item) => ({
        role: item.role,
        content: item.content,
      })),
      {
        role: "user",
        content: payload.message,
      },
    ];

    const completion = await groq.chat.completions.create({
      model: env.GROQ_MODEL,
      messages,
      temperature: 0.7,
      max_completion_tokens: 700,
    });

    const answer =
      completion.choices[0]?.message?.content?.trim();

    if (!answer) {
      throw new ApiError(
        502,
        "AI Assistant could not generate a response."
      );
    }

    return {
      answer,
      products: productContext,
    };
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    console.error("Groq AI Assistant Error:", error);

    throw new ApiError(
      502,
      "AI Assistant is temporarily unavailable. Please try again."
    );
  }
};

const aiService = {
  createAIResponse,
};

export default aiService;