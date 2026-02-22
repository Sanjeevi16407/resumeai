import { GoogleGenAI } from "@google/genai";
import { Tone, Template } from "../types";

export const generateResume = async (input: string, tone: Tone, template: Template): Promise<string> => {
  // Prefer the user-selected API key (API_KEY) over the default one (GEMINI_API_KEY)
  const apiKey = process.env.API_KEY || process.env.GEMINI_API_KEY || '';
  const ai = new GoogleGenAI({ apiKey });
  const model = "gemini-3.1-pro-preview";
  
  const prompt = `
    Generate a professional, ATS-friendly resume based on the following input:
    "${input}"
    
    Tone: ${tone}
    Template Style: ${template}
    
    Requirements:
    - Format cleanly with sections: Contact Information, Professional Summary, Skills, Work Experience, Education, Certifications (if any), Projects (if any).
    - Use strong action verbs.
    - Quantify achievements where possible.
    - Output in Markdown format.
    - Adapt the structure and formatting to the ${template} style.
      - Modern: Clean, balanced, uses subtle dividers.
      - Classic: Traditional, centered headers, conservative layout.
      - Minimalist: Very clean, lots of white space, simple typography.
      - Executive: Dense, high-impact, focused on leadership and results.
      - Corporate: High-class, professional corporate layout. 
        - Clean, modern, minimal design with dark blue/charcoal accents.
        - ATS-friendly.
        - Structure: Header with Name, Title, and Contact. Sections for Summary, Experience, Education, Skills, Certifications, and Projects.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
  });

  return response.text || "Failed to generate resume.";
};
