import { GoogleGenAI, Type } from "@google/genai";
import { ModelStyleType, Fabric, ModelTemplate } from "../types";

// Define the interface for the AI response
export interface AIStyleAnalysis {
  modelType: ModelStyleType;
  description: string;
}

export interface SearchResult {
  id: string;
  type: 'fabric' | 'style';
  matchReason: string;
}

export const generateStyleAdvice = async (
  fabricName: string,
  userPrompt: string
): Promise<AIStyleAnalysis> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  try {
    const schema = {
      type: Type.OBJECT,
      properties: {
        modelType: {
          type: Type.STRING,
          enum: [
            "senator",
            "senator-short",
            "agbada",
            "kaftan",
            "suit",
            "tuxedo",
            "gown",
            "cocktail-dress",
            "gele",
            "native-cap"
          ],
          description: "The 3D model identifier that best matches the user's description.",
        },
        description: {
          type: Type.STRING,
          description: "Short, expert fashion advice explaining why this style fits the fabric and request (under 50 words).",
        },
      },
      required: ["modelType", "description"],
    };

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `
        You are an expert fashion stylist API.
        Context: The user has selected a fabric named "${fabricName}".
        User Request: "${userPrompt}".
        
        Task: 
        1. Analyze the user's request.
        2. Map it to exactly ONE of the following 3D model keys:
           - 'senator': Long sleeve shirt and trousers (Traditional male).
           - 'senator-short': Short sleeve shirt and trousers.
           - 'agbada': Large, voluminous flowing robe.
           - 'kaftan': Long ankle-length robe (Male).
           - 'suit': Standard business suit.
           - 'tuxedo': Formal dinner jacket.
           - 'gown': Long floor-length dress/gown.
           - 'cocktail-dress': Knee-length or midi dress.
           - 'gele': Head tie, head wrap, or elaborate headgear (Female).
           - 'native-cap': Traditional cap, Fila, or simple headwear (Male).
        3. Provide short advice.
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
        temperature: 0.3, // Low temperature for deterministic classification
      }
    });

    const jsonText = response.text || "{}";
    const result = JSON.parse(jsonText);

    return {
      modelType: result.modelType as ModelStyleType,
      description: result.description || "Style applied based on your description."
    };

  } catch (error) {
    console.error("AI Error:", error);
    // Fallback to a safe default if AI fails
    return { 
      modelType: 'senator', 
      description: "I couldn't quite understand that style, so I've kept the standard view. Try keywords like 'Gown', 'Suit', 'Agbada' or 'Gele'." 
    };
  }
};

export const searchInventoryWithAI = async (
  userQuery: string,
  imageBase64: string | null,
  fabrics: Fabric[],
  styles: ModelTemplate[]
): Promise<SearchResult[]> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // Prepare lightweight inventory context
  const fabricList = fabrics.map(f => ({ id: f.id, name: f.name, desc: f.description, type: f.type, occasion: f.occasion }));
  const styleList = styles.map(s => ({ id: s.id, name: s.name, desc: s.description, cat: s.category, occasion: s.occasion }));

  try {
    const schema = {
      type: Type.OBJECT,
      properties: {
        matches: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
               id: { type: Type.STRING },
               type: { type: Type.STRING, enum: ["fabric", "style"] },
               matchReason: { type: Type.STRING }
            }
          }
        }
      }
    };

    const parts: any[] = [];
    
    // Add text instructions
    parts.push({
      text: `
        You are a fashion shopping assistant for a native wear marketplace.
        
        Inventory Data:
        Fabrics: ${JSON.stringify(fabricList)}
        Styles: ${JSON.stringify(styleList)}

        User Request: "${userQuery}"
        
        Task:
        1. Analyze the user's request (and image if provided). 
        2. If an image is provided, identify the fabric texture, pattern, color, and clothing style in the image.
        3. Search the Inventory Data for items that best match the user's intent or the visual characteristics of the image.
        4. Select up to 6 matches (mix of fabrics and styles if relevant).
        5. Return a JSON object with a list of "matches". Each match must include the item 'id', 'type' (fabric or style), and a short 'matchReason'.
      `
    });

    // Add image if present
    if (imageBase64) {
      parts.push({
        inlineData: {
          mimeType: "image/jpeg",
          data: imageBase64.split(',')[1] // Remove data URL prefix
        }
      });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: { parts },
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
        temperature: 0.4
      }
    });

    const result = JSON.parse(response.text || '{"matches": []}');
    return result.matches || [];

  } catch (error) {
    console.error("AI Search Error:", error);
    return [];
  }
};
