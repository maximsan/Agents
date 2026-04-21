import type {
  EvalData,
  SingleTurnResult,
  MultiTurnEvalData,
  MultiTurnResult,
} from "./types.ts";

import { generateText, stepCountIs, tool, type ToolSet } from "ai";
import { openai } from "@ai-sdk/openai";
import { z } from "zod";
import { buildMessages } from "./utils.ts";

const TOOL_DEFINITIONS = {
  readFile: {
    description: "Read the contents of a file at the specified path",
    parameters: z.object({
      path: z.string().describe("The path to the file you want to read"),
    }),
    execute: async () => {},
  },
  writeFile: {
    description: "Write a content to the file at the specified path",
    parameters: z.object({
      path: z.string().describe("The path to the file you want to write to"),
      content: z.string().describe("The content of the file you want to write"),
    }),
    execute: async () => {},
  },
  listFiles: {
    description:
      "List all the files in the specified directory path and return the list of files",
    parameters: z.object({
      path: z
        .string()
        .describe(
          "The path to the directory in which you want to list the files",
        ),
    }),
    execute: async () => {},
  },
  deleteFile: {
    description: "Delete a file at the specified path",
    parameters: z.object({
      path: z.string().describe("The path to the file you want to delete"),
    }),
    execute: async () => {},
  },
  runCommand: {
    description: "Execute a shell command on the system and return the output",
    parameters: z.object({
      command: z.string().describe("The shell command to execute"),
    }),
    execute: async () => {},
  },
};

export const singleTurnExecutorWithMocks = async (data: EvalData) => {
  const messages = buildMessages(data);

  const tools: ToolSet = {};
  for (const toolName of data.tools) {
    const definition = TOOL_DEFINITIONS[
      toolName as keyof typeof TOOL_DEFINITIONS
    ] as any;

    if (!definition) {
      throw new Error(`Tool ${toolName} not found`);
    }

    tools[toolName] = tool({
      description: definition.description,
      inputSchema: definition.parameters,
      execute: definition.execute,
    });
  }

  const { toolCalls } = await generateText({
    model: openai(data.config?.model ?? "gpt-5-mini"),
    messages,
    tools,
    stopWhen: stepCountIs(1),
    temperature: data.config?.temperature ?? undefined,
  });

  const calls = toolCalls.map((tc) => ({
    toolName: tc.toolName,
    args: "input" in tc ? tc.input : {},
  }));

  const toolNames = toolCalls.map((tc) => tc.toolName);

  return {
    toolCalls: calls,
    toolNames,
    selectedAny: toolNames.length > 0,
  };
};
