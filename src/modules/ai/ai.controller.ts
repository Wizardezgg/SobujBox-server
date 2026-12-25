import type { Request, Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import {
  assistantPromptSchema,
  descriptionPromptSchema,
  generateBatchDescription,
  runHarvestAssistant,
} from "./ai.service";

export const askAssistant = asyncHandler(async (req: Request, res: Response) => {
  const parsed = assistantPromptSchema.parse(req.body);
  const result = await runHarvestAssistant(parsed.message);
  res.json({ ok: true, ...result });
});

export const writeDescription = asyncHandler(async (req: Request, res: Response) => {
  const parsed = descriptionPromptSchema.parse(req.body);
  const result = await generateBatchDescription({
    ...parsed,
    farmName: parsed.farmName || req.user?.farmName,
  });
  res.json({ ok: true, ...result });
});
