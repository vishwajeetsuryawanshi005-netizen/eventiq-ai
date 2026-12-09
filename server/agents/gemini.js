import { GoogleGenAI } from '@google/genai'

export async function askGemini(instructions, data) {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })
  const response = await ai.models.generateContent({
    model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
    contents: `${instructions}\n\nReturn only valid JSON with no markdown.\n\nInput:\n${JSON.stringify(data)}`,
    config: { responseMimeType: 'application/json' },
  })

  if (!response.text) {
    throw new Error('Gemini returned an empty response.')
  }

  try {
    return JSON.parse(response.text)
  } catch {
    throw new Error('Gemini returned invalid JSON. Please try again.')
  }
}
