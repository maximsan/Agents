import "dotenv/config";
import { generateText, type ModelMessage } from "ai";
import { openai } from "@ai-sdk/openai";
import { SYSTEM_PROMPT } from "./system/prompt.ts";
import type { AgentCallbacks } from "../types.ts";
import { executeTools } from "./executeTools.ts";
import { tools } from "./tools/index.ts";
import { getTracer, Laminar } from "@lmnr-ai/lmnr";

const MODEL_NAME = "gpt-5-mini";

Laminar.initialize({
  projectApiKey: process.env.LMNR_PROJECT_API_KEY,
});

export const runAgent = async (
  userMessage: string,
  conversationHistory?: ModelMessage[],
  _callbacks?: AgentCallbacks,
): Promise<ModelMessage[]> => {
  const messagesForModel: ModelMessage[] = [
    ...(conversationHistory ?? []),
    { role: "user", content: userMessage },
  ];

  const result = await generateText({
    model: openai(MODEL_NAME),
    messages: messagesForModel,
    system: SYSTEM_PROMPT,
    tools,
    experimental_telemetry: {
      isEnabled: true,
      tracer: getTracer(),
    },
  });

  console.log(result.text, result.toolCalls);

  for (const toolCall of result.toolCalls) {
    const toolResult = await executeTools(toolCall.toolName);
    console.log(toolResult);
  }

  return [...messagesForModel, ...result.response.messages];
};
