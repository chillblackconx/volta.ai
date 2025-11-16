
import { GoogleGenAI, Type } from "@google/genai";
import type { AnalysisResult } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const prompt = `
Vous êtes un expert de classe mondiale en détection de médias générés par l'IA. Analysez la séquence d'images suivante, extraite d'une vidéo.
Votre tâche est de déterminer la probabilité que cette vidéo ait été générée par une IA.

Examinez attentivement les images à la recherche d'artefacts courants de l'IA, tels que :
- Textures non naturelles ou trop lisses (peau, arrière-plans).
- Éclairage et ombres incohérents.
- Morphing étrange ou transitions illogiques entre les objets.
- Caractéristiques faciales ou corporelles asymétriques ou déformées.
- Détails fins manquant de logique (doigts, yeux, motifs répétitifs).
- Mouvements non naturels.

Fournissez votre analyse au format JSON en respectant le schéma défini. Le raisonnement doit être en français.
`;

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    probability: {
      type: Type.INTEGER,
      description: "Un nombre entier de 0 à 100 représentant la probabilité que la vidéo soit générée par une IA.",
    },
    verdict: {
      type: Type.STRING,
      description: "Un verdict concis en français (par ex. 'Probablement authentique', 'Très probablement générée par IA').",
    },
    reasoning: {
      type: Type.STRING,
      description: "Une explication détaillée en français des raisons de votre verdict, en citant des exemples visuels si possible.",
    },
  },
  required: ["probability", "verdict", "reasoning"],
};

const fileToGenerativePart = (base64Data: string, mimeType: string) => {
  return {
    inlineData: {
      data: base64Data,
      mimeType,
    },
  };
};

export const analyzeVideoFrames = async (frames: string[]): Promise<AnalysisResult> => {
  const imageParts = frames.map(frame => fileToGenerativePart(frame, 'image/jpeg'));

  const contents = {
    parts: [
      { text: prompt },
      ...imageParts
    ],
  };

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: contents,
      config: {
        responseMimeType: "application/json",
        responseSchema: responseSchema,
      },
    });

    const jsonText = response.text.trim();
    const result = JSON.parse(jsonText);
    
    return result as AnalysisResult;

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to get analysis from Gemini API.");
  }
};
