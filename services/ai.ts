
import { GoogleGenAI, Type } from "@google/genai";
import { ClothingItem, BodyDNA, Category } from "../types";

/**
 * Helper to ensure image data is valid base64 and within reasonable size limits.
 * Handles both data URLs and remote HTTP URLs.
 */
async function prepareImage(dataUrl: string): Promise<{ mimeType: string; data: string }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    
    img.onload = () => {
      // Reduced to 768 for better token efficiency and faster processing
      const maxDimension = 768;
      let width = img.width;
      let height = img.height;
      
      if (width > height) {
        if (width > maxDimension) {
          height *= maxDimension / width;
          width = maxDimension;
        }
      } else {
        if (height > maxDimension) {
          width *= maxDimension / height;
          height = maxDimension;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error("Canvas context failed"));
        return;
      }
      
      ctx.drawImage(img, 0, 0, width, height);
      
      // Export as JPEG to reduce payload size and ensure standard format
      const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.8);
      const match = compressedDataUrl.match(/^data:([^;]+);base64,(.+)$/);
      
      if (match) {
        resolve({
          mimeType: match[1],
          data: match[2]
        });
      } else {
        reject(new Error("Failed to process image to base64"));
      }
    };

    img.onerror = () => {
      reject(new Error(`Failed to load image from source: ${dataUrl.substring(0, 50)}...`));
    };

    img.src = dataUrl;
  });
}

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * RecognitionService: Detects clothing objects from images
 */
export async function recognitionService(base64Image: string): Promise<Partial<ClothingItem>[]> {
  const ai = getAI();
  try {
    const { mimeType, data } = await prepareImage(base64Image);

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          { inlineData: { mimeType, data } },
          { text: `Detect all clothing items in this image. For each item, identify:
            1. category: (Top, Bottom, Shoes, Outerwear, One-piece, Accessory, Bag)
            2. colors: (e.g., white, black, khaki, bright multi-color, dark multi-color, etc.)
            3. tags: A comprehensive list including:
               - specific type (e.g., sweater, shirt, shorts, jeans, necklace, glasses, etc.)
               - style (e.g., cool/summer, gothic, workwear, techwear, formal suit, daily casual, etc.)
               - pattern/detail (e.g., stripes, graphics, cartoon, text, metallic art text, etc.)` }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              category: { type: Type.STRING },
              colors: { type: Type.ARRAY, items: { type: Type.STRING } },
              tags: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["category", "colors", "tags"]
          }
        }
      }
    });

    const rawItems = JSON.parse(response.text || "[]");
    return rawItems.map((item: any) => ({
      ...item,
      id: Math.random().toString(36).substring(7),
      primaryImage: base64Image,
      source: 'wardrobe',
      metadata: { brand: "", price: null, link: null }
    }));
  } catch (e) {
    console.error("AI Recognition failed:", e);
    return [];
  }
}

/**
 * TryOnRenderService: Generates virtual try-on image
 */
export async function tryOnRenderService(
  basePhoto: string,
  bodyDNA: BodyDNA,
  items: (ClothingItem | any)[],
  prompt: string
): Promise<string> {
  const ai = getAI();
  try {
    const { mimeType, data } = await prepareImage(basePhoto);
    
    // CRITICAL: Sanitize BodyDNA to remove the basePhoto base64 string.
    // Including giant base64 strings in the text prompt causes "token count exceeds limit" errors.
    const sanitizedDNA = {
      level1: bodyDNA.level1,
      level2: bodyDNA.level2,
      // Exclude level3.basePhoto from the stringified prompt
      level3: bodyDNA.level3 ? { ...bodyDNA.level3, basePhoto: "[IMAGE_DATA]" } : undefined
    };

    const itemImageParts = await Promise.all(items.map(async (item) => {
      if (item.primaryImage) {
        try {
          const img = await prepareImage(item.primaryImage);
          return { inlineData: { mimeType: img.mimeType, data: img.data } };
        } catch (e) {
          return null;
        }
      }
      return null;
    }));

    const validItemImageParts = itemImageParts.filter(p => p !== null) as any[];

    const textPrompt = `You are a high-end fashion AI. Generate a hyper-realistic virtual try-on image.
    I have provided the base photo of the person first, followed by images of the exact clothing items they should wear.
    
    Body DNA Context (Measurements & Shape): ${JSON.stringify(sanitizedDNA)}.
    Selected Items to wear: ${items.map((i, idx) => `Item ${idx + 1}: ${i.category} (Color: ${i.colors?.join(', ')}, Style: ${i.tags?.join(', ')})`).join('; ')}.
    Overall Vibe/Prompt: "${prompt}".
    
    CRITICAL INSTRUCTIONS:
    1. You MUST use the EXACT clothing items provided in the reference images. Do not invent or generate random clothes.
    2. Maintain the exact patterns, graphics, colors, and textures of the provided clothing images.
    3. Realistically fit and overlay these exact clothing items onto the person in the base photo.
    4. Maintain the identity, facial features, and body proportions of the person from the base photo.
    5. Use a high-end, clean studio background or appropriate fashion set.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { inlineData: { mimeType, data } },
          ...validItemImageParts,
          { text: textPrompt }
        ]
      },
      config: {
        imageConfig: {
          aspectRatio: "3:4"
        }
      }
    });

    let imageUrl = "";
    const candidate = response.candidates?.[0];
    if (candidate?.content?.parts) {
      for (const part of candidate.content.parts) {
        if (part.inlineData) {
          imageUrl = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
          break;
        }
      }
    }

    return imageUrl || "https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=800&auto=format&fit=crop";
  } catch (e) {
    console.error("AI Try-on rendering failed:", e);
    return "https://images.unsplash.com/photo-1483985988355-763728e1935b?q=80&w=800&auto=format&fit=crop";
  }
}

/**
 * IntelligentAutoSelectService: Selects best items from wardrobe based on prompt
 */
export async function intelligentAutoSelectService(
  wardrobe: ClothingItem[],
  prompt: string,
  categoriesToSelect: Category[]
): Promise<Record<string, string>> {
  const ai = getAI();
  try {
    const wardrobeContext = wardrobe.map(i => ({
      id: i.id,
      category: i.category,
      colors: i.colors,
      tags: i.tags
    }));

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are a professional fashion stylist. 
      User Requirements: "${prompt}"
      Wardrobe Items: ${JSON.stringify(wardrobeContext)}
      Categories to fill: ${categoriesToSelect.join(', ')}

      Task: Select the most suitable item from the wardrobe for each requested category to create a cohesive and stylish outfit that matches the user's requirements.
      CRITICAL: You MUST deeply analyze the "tags" and "colors" of each item to ensure they semantically match the User Requirements. Do not pick items randomly.
      Ensure the colors and styles of all selected items coordinate well together.
      
      Return a JSON object where keys are categories and values are the selected item IDs. 
      If no suitable item exists for a category, omit it from the result.`,
      config: { 
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          additionalProperties: { type: Type.STRING }
        }
      }
    });
    
    return JSON.parse(response.text || "{}");
  } catch (e) {
    console.error("Intelligent Auto-Select failed:", e);
    return {};
  }
}

/**
 * RecommendationService: Suggests missing items
 */
export async function recommendationService(
  wardrobe: ClothingItem[],
  prompt: string,
  mode: 'wardrobe' | 'ecommerce'
): Promise<string[]> {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Based on this wardrobe: ${JSON.stringify(wardrobe.map(i => ({id: i.id, cat: i.category, tags: i.tags})))} 
      and this style goal: "${prompt}", which existing items should I wear? Or if I'm shopping, what should I look for? 
      Return a list of item IDs if from wardrobe, or short descriptions if ecommerce.`,
      config: { responseMimeType: "application/json" }
    });
    
    const res = JSON.parse(response.text || "[]");
    return Array.isArray(res) ? res : [];
  } catch (e) {
    console.error("Recommendation failed:", e);
    return [];
  }
}
