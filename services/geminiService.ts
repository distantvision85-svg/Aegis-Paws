
import { GoogleGenAI, Type } from "@google/genai";
import { PetMeasurements, ProjectState, AnatomicalNodes } from "../types";

export const analyzePetPhoto = async (base64Image: string, measurements: Partial<PetMeasurements>) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: base64Image.split(',')[1] || base64Image,
            },
          },
          {
            text: `BIOMETRIC SCAN: Extract the anatomical skeleton of this pet in profile view. 
            Translate the silhouette into a node-based coordinate system.
            Map the coordinates to a 1000x1000 grid where (0,0) is roughly the center of the thorax.
            Assume pet is facing left (negative X).
            Return a JSON object containing 'summary' (text assessment) and 'nodes' (object with x,y for head, nose, neck_base, withers, elbow, chest_deep, flank_tuck, stifle, hock, rump, tail_base).`
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING, description: "Technical summary of the pet's anatomy and armor requirements." },
            nodes: {
              type: Type.OBJECT,
              properties: {
                nose: { type: Type.OBJECT, properties: { x: { type: Type.NUMBER }, y: { type: Type.NUMBER } } },
                head: { type: Type.OBJECT, properties: { x: { type: Type.NUMBER }, y: { type: Type.NUMBER } } },
                neck_base: { type: Type.OBJECT, properties: { x: { type: Type.NUMBER }, y: { type: Type.NUMBER } } },
                withers: { type: Type.OBJECT, properties: { x: { type: Type.NUMBER }, y: { type: Type.NUMBER } } },
                elbow: { type: Type.OBJECT, properties: { x: { type: Type.NUMBER }, y: { type: Type.NUMBER } } },
                chest_deep: { type: Type.OBJECT, properties: { x: { type: Type.NUMBER }, y: { type: Type.NUMBER } } },
                flank_tuck: { type: Type.OBJECT, properties: { x: { type: Type.NUMBER }, y: { type: Type.NUMBER } } },
                stifle: { type: Type.OBJECT, properties: { x: { type: Type.NUMBER }, y: { type: Type.NUMBER } } },
                hock: { type: Type.OBJECT, properties: { x: { type: Type.NUMBER }, y: { type: Type.NUMBER } } },
                rump: { type: Type.OBJECT, properties: { x: { type: Type.NUMBER }, y: { type: Type.NUMBER } } },
                tail_base: { type: Type.OBJECT, properties: { x: { type: Type.NUMBER }, y: { type: Type.NUMBER } } },
              }
            }
          },
          required: ["summary", "nodes"]
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini analysis error:", error);
    return {
      summary: "VISION_FAILURE: ANALYSIS_UNAVAILABLE. PROCEED WITH MANUAL CALIBRATION.",
      nodes: null
    };
  }
};

export const generateFabricationAdvice = async (project: ProjectState) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: `Provide expert sheet-metal fabrication advice for the following pet armor project:
      Pet: ${project.petName} (${project.measurements.species})
      Armor Style: ${project.style}
      Metal Gauge: ${project.gauge}
      Active Component: ${project.activePartId}
      Focus on specialized tooling: rotary bead dies for fluting, shrinking vs stretching techniques for dome parts, and articulating joints. 
      Keep it technical and concise.`
    });
    return response.text;
  } catch (error) {
    return "FAB_ADVICE_OFFLINE: Ensure consistent hem width and verify bend radius against material grain.";
  }
};
