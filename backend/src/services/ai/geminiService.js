// AI service placeholder.
const GEMINI_API_BASE =
  "https://generativelanguage.googleapis.com/v1beta/models";

const DEFAULT_MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

const getApiKey = () => {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  return apiKey;
};

const extractText = (response) => {
  return (
    response?.candidates?.[0]?.content?.parts
      ?.map((part) => part.text || "")
      .join("")
      .trim() || null
  );
};

export const generateContent = async ({
  prompt,
  temperature = 0.2,
  maxOutputTokens = 1000,
}) => {
  const apiKey = getApiKey();

  const controller = new AbortController();

  const timeout = setTimeout(() => controller.abort(), 30000);

  try {
    const response = await fetch(
      `${GEMINI_API_BASE}/${DEFAULT_MODEL}:generateContent?key=${apiKey}`,
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: prompt }],
            },
          ],

          generationConfig: {
            temperature,
            maxOutputTokens,
          },
        }),

        signal: controller.signal,
      },
    );

    if (!response.ok) {
      const body = await response.text();

      throw new Error(`Gemini request failed (${response.status}): ${body}`);
    }

    const data = await response.json();

    return {
      text: extractText(data),
      model: DEFAULT_MODEL,
      provider: "GOOGLE_GEMINI",
      raw: data,
    };
  } finally {
    clearTimeout(timeout);
  }
};

export const generateJSON = async ({ prompt, temperature = 0.1 }) => {
  const result = await generateContent({
    prompt: `${prompt}\n\nReturn only valid JSON without Markdown code fences.`,
    temperature,
  });

  if (!result.text) {
    throw new Error("Gemini returned an empty response");
  }

  let text = result.text.trim();

  text = text
    .replace(/^```json/i, "")
    .replace(/^```/, "")
    .replace(/```$/, "")
    .trim();

  try {
    return {
      data: JSON.parse(text),
      model: result.model,
      provider: result.provider,
    };
  } catch {
    throw new Error("Gemini returned invalid JSON");
  }
};

export const isGeminiConfigured = () => Boolean(process.env.GEMINI_API_KEY);

export default {
  generateContent,
  generateJSON,
  isGeminiConfigured,
};
