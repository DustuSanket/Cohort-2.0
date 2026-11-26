import { ChatCohere } from "@langchain/cohere";
import { ChatGoogle } from "@langchain/google";
import { ChatOpenAI } from "@langchain/openai";
import config from "../config/config.js";

export const geminiModel = new ChatGoogle({
  model: "gemini-3.5-flash-lite",
  apiKey: config.GEMINI_API_KEY,
});

export const nvidiaModel = new ChatOpenAI({
  model: "nvidia/nemotron-3.5-lightning:free",
  apiKey: config.OPENROUTER_API_KEY,
  configuration: {
    baseURL: "https://openrouter.ai/api/v1",
  },
});

export const cohereModel = new ChatCohere({
  model: "command-a-03-2025",
  apiKey: config.COHERE_API_KEY,
});
