import { GoogleGenAI, Type, Schema } from "@google/genai";
import { SocialPlatform, Tone, GeneratedPost, ImageResolution, AspectRatio } from "../types";

// We need to re-instantiate this before calls if we suspect the key changed,
// but for now we can keep a singleton-ish pattern or create on demand.
// Given the "Select API Key" requirement for Veo/Pro Image, we should create instances on the fly.

const getAiClient = () => {
  // Always prefers process.env.API_KEY which might be injected by the runtime environment
  // or updated by the window.aistudio selection.
  return new GoogleGenAI({ apiKey: process.env.API_KEY });
};

const POST_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    linkedin: {
      type: Type.OBJECT,
      properties: {
        content: { type: Type.STRING, description: "Long-form text for LinkedIn" },
        imagePrompt: { type: Type.STRING, description: "Detailed image generation prompt for LinkedIn audience" },
        hashtags: { type: Type.ARRAY, items: { type: Type.STRING } }
      },
      required: ["content", "imagePrompt", "hashtags"]
    },
    twitter: {
      type: Type.OBJECT,
      properties: {
        content: { type: Type.STRING, description: "Short, punchy text for Twitter (< 280 chars)" },
        imagePrompt: { type: Type.STRING, description: "Eye-catching image generation prompt for Twitter feed" },
        hashtags: { type: Type.ARRAY, items: { type: Type.STRING } }
      },
      required: ["content", "imagePrompt", "hashtags"]
    },
    instagram: {
      type: Type.OBJECT,
      properties: {
        content: { type: Type.STRING, description: "Visual-first caption for Instagram" },
        imagePrompt: { type: Type.STRING, description: "highly aesthetic, instagram-ready image generation prompt" },
        hashtags: { type: Type.ARRAY, items: { type: Type.STRING } }
      },
      required: ["content", "imagePrompt", "hashtags"]
    }
  },
  required: ["linkedin", "twitter", "instagram"]
};

export const generatePostText = async (idea: string, tone: Tone): Promise<any> => {
  const ai = getAiClient();
  const model = "gemini-3-pro-preview"; // Using Pro for complex reasoning and formatting

  const prompt = `
    You are a world-class social media manager.
    Generate 3 distinct social media posts based on the following idea: "${idea}".
    The desired tone is: ${tone}.

    1. LinkedIn: Professional, insightful, long-form (150-300 words).
    2. Twitter/X: Punchy, viral potential, short (< 280 chars).
    3. Instagram: engaging, visual-focused caption with a strong hook.

    For each platform, also provide a highly detailed, creative image prompt that would generate a perfect accompanying visual.
  `;

  try {
    const result = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: POST_SCHEMA,
        systemInstruction: "You are a specialized social media content generator AI.",
      }
    });

    const text = result.text;
    if (!text) throw new Error("No text generated");
    
    return JSON.parse(text);
  } catch (error) {
    console.error("Text generation error:", error);
    throw error;
  }
};

export const generateImageForPlatform = async (
  prompt: string, 
  resolution: ImageResolution, 
  aspectRatio: AspectRatio
): Promise<string> => {
  const ai = getAiClient();
  
  // User explicitly requested 3 pro preview for images.
  // The correct model ID for high-quality image generation is 'gemini-3-pro-image-preview'.
  let model = "gemini-3-pro-image-preview";

  console.log(`Generating image with: ${model}, AR: ${aspectRatio}, Res: ${resolution}`);

  const runGeneration = async (currentModel: string) => {
    // Check if we are using a Pro model which supports imageSize
    const isPro = currentModel.includes('pro') || currentModel.includes('preview');
    
    const config: any = {
        imageConfig: {
            aspectRatio: aspectRatio
        }
    };
    
    // Only Pro models support imageSize configuration
    if (isPro) {
        config.imageConfig.imageSize = resolution;
    }

    return await ai.models.generateContent({
        model: currentModel,
        contents: { parts: [{ text: prompt }] },
        config
    });
  };

  try {
    let result;
    try {
        result = await runGeneration(model);
    } catch (e: any) {
        // Fallback logic: If Pro model fails with Permission Denied (403) or Not Found (404),
        // automatically fallback to the Flash model.
        const isPermissionError = e.status === 403 || e.message?.includes('403') || e.status === 404;
        
        if (isPermissionError) {
            console.warn(`Pro model (${model}) failed with error. Falling back to gemini-2.5-flash-image.`);
            model = "gemini-2.5-flash-image";
            result = await runGeneration(model);
        } else {
            throw e;
        }
    }

    // Extract image
    for (const part of result.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData && part.inlineData.data) {
         return part.inlineData.data;
      }
    }
    
    throw new Error("No image data found in response");

  } catch (error) {
    console.error("Image generation error:", error);
    throw error;
  }
};