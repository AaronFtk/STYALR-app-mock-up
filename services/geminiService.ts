
import { GoogleGenAI, Type } from "@google/genai";
import { Category, ClothingItem } from "../types";

// Always use const ai = new GoogleGenAI({apiKey: process.env.API_KEY});
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Using ClothingItem instead of the non-existent WardrobeItem
export async function segmentAndTagImage(imageData: string): Promise<Partial<ClothingItem>[]> {
  // Simulating an AI segmentation and tagging process
  // In a real implementation, we would call Gemini with the image and a JSON schema
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  return [
    {
      id: Math.random().toString(36).substr(2, 9),
      category: 'Top', // Matches Category type case
      tags: ['modern', 'minimal', 'cotton'],
      colors: ['white'],
      primaryImage: imageData // Consistent with ClothingItem interface property
    }
  ];
}

export async function generateOutfitRecommendation(
  prompt: string, 
  wardrobe: ClothingItem[], 
  allowShopping: boolean
): Promise<{
  name: string;
  items: string[]; // item IDs
  description: string;
}> {
  // Simulating the LLM logic to pick items based on a prompt
  await new Promise(resolve => setTimeout(resolve, 3000));
  
  const suggestedItems = wardrobe.slice(0, 2).map(i => i.id);
  
  return {
    name: "Parisian Chic Evening",
    items: suggestedItems,
    description: "A sophisticated blend of your silk blouse and tailored trousers, perfect for a gallery opening."
  };
}
