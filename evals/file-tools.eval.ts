import { evaluate } from "@lmnr-ai/lmnr";
import { toolSelectionScore } from "./evaluators.ts";

import type { EvalData, EvalTarget, SingleTurnResult } from "./types.ts";
import dataset from "./data/file-tools.json" with { type: "json" };
import { singleTurnExecutorWithMocks } from "./executors.ts";

const executor = async (data: EvalData) => {
  return singleTurnExecutorWithMocks(data);
};

evaluate({
  data: dataset as any,
  executor,
  evaluators: {
    selectionScore: (output, target) => {
      if ((target as EvalTarget)?.category === "secondary") {
        return 1;
      }

      return toolSelectionScore(
        output as SingleTurnResult,
        target as EvalTarget,
      );
    },
  },
  groupName: "file-tools-selection",
});
