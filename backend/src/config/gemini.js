import { GoogleGenerativeAI } from "@google/generative-ai";

import env from "./env.js";

let geminiClient = null;

export const getGeminiClient = () => {
  if (!env.gemini.apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  if (!geminiClient) {
    geminiClient = new GoogleGenerativeAI(env.gemini.apiKey);
  }

  return geminiClient;
};

export const getGeminiModel = () => {
  const client = getGeminiClient();

  return client.getGenerativeModel({
    model: env.gemini.model,

    generationConfig: {
      temperature: 0.2,
      topP: 0.8,
      topK: 40,
      maxOutputTokens: 2048,
    },
  });
};

export default getGeminiModel;
