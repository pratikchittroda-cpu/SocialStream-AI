export enum SocialPlatform {
  LINKEDIN = 'LinkedIn',
  TWITTER = 'Twitter/X',
  INSTAGRAM = 'Instagram'
}

export enum Tone {
  PROFESSIONAL = 'Professional',
  WITTY = 'Witty',
  URGENT = 'Urgent',
  EMPATHETIC = 'Empathetic',
  CONTROVERSIAL = 'Controversial'
}

export enum ImageResolution {
  RES_1K = '1K',
  RES_2K = '2K',
  RES_4K = '4K'
}

export type AspectRatio = "1:1" | "3:4" | "4:3" | "9:16" | "16:9";

export interface GeneratedPost {
  platform: SocialPlatform;
  text: string;
  hashtags: string[];
  imagePrompt: string;
  imageData?: string; // base64
  aspectRatio: AspectRatio;
  isLoadingImage?: boolean;
}

export interface GenerationRequest {
  idea: string;
  tone: Tone;
  imageResolution: ImageResolution;
  customAspectRatio?: AspectRatio; // Optional override
}

// Helper to get default aspect ratio per platform
export const getDefaultAspectRatio = (platform: SocialPlatform): AspectRatio => {
  switch (platform) {
    case SocialPlatform.INSTAGRAM:
      return "3:4"; // Optimized vertical for feed/stories
    case SocialPlatform.TWITTER:
      return "16:9"; // Standard horizontal card
    case SocialPlatform.LINKEDIN:
      return "16:9"; // Professional document/link preview style
    default:
      return "1:1";
  }
};
