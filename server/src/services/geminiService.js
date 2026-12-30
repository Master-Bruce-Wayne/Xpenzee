import { GoogleGenAI } from "@google/genai";

function getGeminiConfig() {
  const apiKey = process.env.GEMINI_API_KEY?.trim() || "";
  const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.5-flash";
  return { apiKey, model };
}

export function isGeminiConfigured() {
  return Boolean(getGeminiConfig().apiKey);
}

function getClient() {
  const { apiKey } = getGeminiConfig();
  if (!apiKey) {
    const err = new Error("AI features are disabled on this server (GEMINI_API_KEY is not configured).");
    err.statusCode = 503;
    throw err;
  }
  return new GoogleGenAI({ apiKey });
}

/**
 * Parses natural language expense text into structured fields using Gemini.
 */
export async function parseExpenseWithAI(text, existingCategories = []) {
  const client = getClient();
  const { model } = getGeminiConfig();
  const today = new Date().toISOString().split("T")[0];

  const prompt = `
You are an expert personal finance parsing assistant.
Your task is to parse the user's natural language input and map it to expense details.

Input Text: "${text}"
Existing Categories: [${existingCategories.map((c) => `"${c}"`).join(", ")}]
Today's Date: "${today}"

Instructions:
1. Extract the "amount" (number). If not found, return 0.
2. Map the purchase to a category:
   - Try to match it to one of the "Existing Categories" first. Choose the most appropriate existing one.
   - If the expense doesn't fit any existing category well, but the input indicates a clear, understandable new category (e.g. "bought a book" -> "Education" or "Books", "got a haircut" -> "Personal Care"), suggest a suitable new category name in Title Case (e.g. "Education", "Entertainment", "Utilities", "Health"). Set "isNewCategory" to true.
   - If the category is ambiguous or cannot be parsed, use "Other". If "Other" is not in the existing categories list, set "isNewCategory" to true, otherwise false.
3. Extract a short, clean "description" (string, e.g. "Lunch with friends", "Gas refuel").
4. Parse the "date" (format YYYY-MM-DD). Resolve relative dates like "yesterday", "two days ago", or weekdays relative to Today's Date. If no date is mentioned, default to Today's Date.
`;

  const response = await client.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: "object",
        properties: {
          amount: { type: "number" },
          category: { type: "string" },
          isNewCategory: { type: "boolean" },
          description: { type: "string" },
          date: { type: "string" },
        },
        required: ["amount", "category", "isNewCategory", "description", "date"],
      },
    },
  });

  const responseText = response.text;
  if (!responseText) {
    throw new Error("Empty response received from the AI model.");
  }

  return JSON.parse(responseText);
}

/**
 * Generates a concise monthly spending insight paragraph using Gemini.
 */
export async function generateMonthlySummaryWithAI(data) {
  const client = getClient();
  const { model } = getGeminiConfig();

  const prompt = `
You are an expert personal finance advisor. Analyze the user's spending data and write a concise, encouraging monthly spending summary (max 3 sentences).

Data for analysis:
- This Month's Total Spent: ₹${data.thisMonthTotal.toLocaleString("en-IN")}
- Last Month's Total Spent: ₹${data.lastMonthTotal.toLocaleString("en-IN")}
- Month-over-Month Change: ${data.momChangeText} (this month vs last month)
- Spending by Category: ${JSON.stringify(data.categorySpend)}
- Recent Transactions this month: ${JSON.stringify(data.transactions.slice(0, 10))}

Write a short, insight-rich paragraph summarizing their spending patterns.
Highlight:
1. The percentage/amount change compared to last month.
2. The highest spending category.
3. Any noticeable behavior (e.g., repeating descriptions, weekend orders, or single large transactions).

Make it read like a human advisor talking to them. Do not use generic placeholders. Do not exceed 3 sentences. Do not use markdown headers or lists. Keep it simple and clean.
`;

  const response = await client.models.generateContent({
    model,
    contents: prompt,
  });

  return response.text ? response.text.trim() : "";
}
