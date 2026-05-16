import { Router } from "express";
import {
  GenerateOpenaiImageBody,
  AnalyzeOpenaiImageBody,
} from "@workspace/api-zod";
import { generateImageBuffer } from "@workspace/integrations-openai-ai-server/image";
import { openai } from "@workspace/integrations-openai-ai-server";

const router = Router();

router.post("/generate-image", async (req, res) => {
  const parsed = GenerateOpenaiImageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  try {
    const size: "1024x1024" | "512x512" | "256x256" = "1024x1024";
    const buffer = await generateImageBuffer(parsed.data.prompt, size);
    res.json({ b64_json: buffer.toString("base64") });
  } catch (err) {
    req.log.error({ err }, "Failed to generate image");
    res.status(500).json({ error: "Failed to generate image" });
  }
});

router.post("/analyze-image", async (req, res) => {
  const parsed = AnalyzeOpenaiImageBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  try {
    const question = parsed.data.question ?? "Analyze this architectural image in detail.";
    const response = await openai.chat.completions.create({
      model: "gpt-5.4",
      max_completion_tokens: 8192,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${parsed.data.imageBase64}`,
              },
            },
            {
              type: "text",
              text: `You are an expert architectural analyst. ${question}
              
Please analyze this architectural image and respond with a JSON object containing:
- materials: array of materials detected (e.g. ["ACP", "Glass", "Steel Frame", "Concrete"])
- facadeStyle: the facade style (e.g. "Modern Curtain Wall", "Classical", "Parametric")
- structuralSystem: the structural system (e.g. "Steel Frame with Curtain Wall", "Concrete Core")
- insights: a detailed paragraph about the design
- recommendations: array of 3-5 design improvement recommendations

Respond ONLY with valid JSON, no markdown.`,
            },
          ],
        },
      ],
    });

    const rawContent = response.choices[0]?.message?.content ?? "{}";
    let analysisData;
    try {
      analysisData = JSON.parse(rawContent);
    } catch {
      analysisData = {
        materials: ["Unknown"],
        facadeStyle: "Unknown",
        structuralSystem: "Unknown",
        insights: rawContent,
        recommendations: [],
      };
    }

    res.json(analysisData);
  } catch (err) {
    req.log.error({ err }, "Failed to analyze image");
    res.status(500).json({ error: "Failed to analyze image" });
  }
});

export default router;
