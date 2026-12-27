import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import { connectDB } from "../../config/db";
import { env } from "../../config/env";
import { ApiError } from "../../utils/ApiError";
import { Batch } from "../batch/batch.model";
import { Crop } from "../crop/crop.model";

export const assistantPromptSchema = z.object({
  message: z.string().min(2, "Message is required").max(600),
});

export const descriptionPromptSchema = z.object({
  cropName: z.string().min(2, "Crop name is required").max(80),
  district: z.string().min(2, "District is required").max(60),
  farmName: z.string().max(120).optional(),
  keywords: z.string().max(600).optional(),
});

function getGeminiClient() {
  if (!env.GEMINI_API_KEY) {
    throw new ApiError(503, "AI assistant is temporarily unavailable (API key not configured).");
  }
  return new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
}

export async function runHarvestAssistant(message: string) {
  await connectDB();

  const [openBatches, activeCrops] = await Promise.all([
    Batch.find({ status: "open", availableKg: { $gt: 0 } })
      .sort({ harvestDate: 1 })
      .limit(20)
      .select("title cropName category district harvestDate pricePerKg availableKg minOrderKg farmName image"),
    Crop.find({ isActive: true }).select("name category season"),
  ]);

  const batchContext = openBatches.map((b) => ({
    id: b._id.toString(),
    title: b.title,
    cropName: b.cropName,
    category: b.category,
    district: b.district,
    harvestDate: b.harvestDate.toISOString().slice(0, 10),
    pricePerKg: b.pricePerKg,
    availableKg: b.availableKg,
    minOrderKg: b.minOrderKg,
    farmName: b.farmName,
  }));

  const ai = getGeminiClient();

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: [
        `Active crops: ${JSON.stringify(activeCrops)}`,
        `Open harvest batches right now: ${JSON.stringify(batchContext)}`,
        `Buyer question: ${message}`,
      ].join("\n\n"),
      config: {
        systemInstruction:
          "You are SobujBox's helpful farm-produce assistant in Bangladesh. Only answer questions about SobujBox harvests, seasonal Bangladesh crops, ordering, storage, and recipes. Recommend matching open batches from the provided live data with exact prices in BDT and remaining kg. Keep replies concise, friendly, and accurate.",
      },
    });

    const reply =
      response.text?.trim() ||
      "I couldn't generate a response right now. Please browse our open batches directly.";

    const lower = `${message} ${reply}`.toLowerCase();
    const recommendedBatches = openBatches
      .filter(
        (b) =>
          lower.includes(b.cropName.toLowerCase()) ||
          lower.includes(b.district.toLowerCase()) ||
          lower.includes(b.title.toLowerCase())
      )
      .slice(0, 3);

    return {
      reply,
      recommendedBatches:
        recommendedBatches.length > 0 ? recommendedBatches : openBatches.slice(0, 2),
    };
  } catch (err) {
    const msg = (err as { status?: number; message?: string })?.message || "";
    if (msg.includes("429") || msg.toLowerCase().includes("quota")) {
      throw new ApiError(
        429,
        "AI request limit reached right now. Please try again in a minute."
      );
    }
    throw new ApiError(502, "Could not reach Gemini AI right now. Please try again.");
  }
}

export async function generateBatchDescription(
  input: z.infer<typeof descriptionPromptSchema>
) {
  const ai = getGeminiClient();

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: [
        `Write a clear, natural 2-3 sentence harvest batch description (about 45-55 words) for SobujBox.`,
        `Crop: ${input.cropName}`,
        `District: ${input.district}`,
        input.farmName ? `Farm/Cooperative: ${input.farmName}` : "",
        input.keywords ? `Quality notes: ${input.keywords}` : "",
      ]
        .filter(Boolean)
        .join("\n"),
      config: {
        systemInstruction:
          "You help verified Bangladesh farmer cooperatives write clear, honest harvest batch descriptions without hype, false medical claims, or emojis. Mention picking freshness, origin, flavor/quality, and safe packing. Return plain text only (2-3 sentences, 45-55 words).",
      },
    });

    const description = response.text?.trim();
    if (!description) {
      throw new ApiError(502, "AI returned an empty description. Please try again.");
    }
    return { description };
  } catch (err) {
    if (err instanceof ApiError) throw err;
    const msg = (err as { message?: string })?.message || "";
    if (msg.includes("429") || msg.toLowerCase().includes("quota")) {
      throw new ApiError(
        429,
        "AI quota limit reached right now. Please write the description manually or retry shortly."
      );
    }
    throw new ApiError(502, "Could not generate description right now.");
  }
}
