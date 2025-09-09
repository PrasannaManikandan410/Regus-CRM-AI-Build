import { GoogleGenAI, Chat } from "@google/genai";
import type { Contact } from '../types';

// Fix: Aligned with Gemini API guidelines.
// Directly initialize GoogleGenAI with process.env.API_KEY.
// Removed unnecessary API key checks, as per guidelines assuming the key is always present.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY! });

export const generateContactSummary = async (contact: Contact): Promise<string> => {
  const prompt = `
    Based on the following CRM data for a contact, generate a concise, professional summary (2-3 sentences) that highlights their status and potential next steps.
    
    Contact Information:
    - Name: ${contact.name}
    - Company: ${contact.company}
    - Status: ${contact.status}
    - Last Contacted: ${contact.lastContacted}
    
    Generate a summary that an account manager could use to quickly get up to speed.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        temperature: 0.5,
        topP: 0.95,
      }
    });
    
    return response.text.trim();
  } catch (error) {
    console.error("Error generating contact summary:", error);
    return "Could not generate AI summary due to an API error. Please check the console for details.";
  }
};

export const startChatSession = (): Chat => {
    const chat = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
            systemInstruction: "You are an expert AI assistant for the Regus CRM application. Your role is to provide helpful, concise, and friendly advice to users on how to use the CRM's features. Answer questions about managing contacts, deals, tasks, and interpreting reports. Do not go off-topic."
        }
    });
    return chat;
}