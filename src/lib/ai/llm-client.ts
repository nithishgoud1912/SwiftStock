import Groq from "groq-sdk";

// Singleton pattern for the Groq LLM client
let groqClient: Groq | null = null;

/**
 * Returns a singleton Groq SDK client instance.
 * Uses GROQ_API_KEY from environment variables.
 */
export function getLLMClient(): Groq {
  if (!groqClient) {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      throw new Error(
        "[AI] GROQ_API_KEY is not set. Please add it to your .env file.",
      );
    }
    groqClient = new Groq({ apiKey });
  }
  return groqClient;
}

/**
 * Default model for demand forecasting and PO email generation.
 * Llama 3.3 70B is fast and accurate for structured JSON outputs.
 */
export const DEFAULT_MODEL = "llama-3.3-70b-versatile";
