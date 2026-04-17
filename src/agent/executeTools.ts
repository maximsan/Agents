import { tools } from "./tools/index.ts";

export type ToolName = keyof typeof tools;

export const executeTools = async (toolName: string, args?: any) => {
    const tool = tools[toolName as ToolName];
    if (!tool) {
        throw new Error(`Tool ${toolName} not found`);
    }

    const execute = tool?.execute;

    if (!execute) {
        throw new Error(`${toolName} does not have an execute function`);
    }

    const result = await execute(args, {
        toolCallId: "",
        messages: [],
    });

    return `${result}`;
}