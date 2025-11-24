import { GoogleGenAI, Type, Schema, Modality, Content } from "@google/genai";
import { Recipe, ProductPrice, ChatMessage, FoodNutrition } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

const cleanJSON = (text: string) => {
  if (!text) return "";
  const firstOpenBrace = text.indexOf('{');
  const firstOpenBracket = text.indexOf('[');
  let firstOpen = -1;
  if (firstOpenBrace !== -1 && firstOpenBracket !== -1) firstOpen = Math.min(firstOpenBrace, firstOpenBracket);
  else if (firstOpenBrace !== -1) firstOpen = firstOpenBrace;
  else firstOpen = firstOpenBracket;

  const lastCloseBrace = text.lastIndexOf('}');
  const lastCloseBracket = text.lastIndexOf(']');
  const lastClose = Math.max(lastCloseBrace, lastCloseBracket);

  if (firstOpen !== -1 && lastClose !== -1) return text.substring(firstOpen, lastClose + 1);
  return text.replace(/^```json\s*/, '').replace(/\s*```$/, '');
};

const isRateLimit = (error: any) => {
  if (!error) return false;
  const msg = error.message || error.toString();
  if (msg.includes('429') || msg.includes('quota') || msg.includes('RESOURCE_EXHAUSTED')) return true;
  if (error.status === 429) return true;
  if (error.error?.code === 429) return true;
  if (error.error?.status === 'RESOURCE_EXHAUSTED') return true;
  return false;
};

export const GeminiService = {
  async *streamChatResponse(history: ChatMessage[], currentMessage: string, context: { learningLanguage: string | null, userName: string }) {
    const model = 'gemini-2.5-flash';
    const conversationHistory: Content[] = history.slice(-60).filter(msg => msg.text && msg.text.trim().length > 0).map(msg => ({ role: msg.sender === 'user' ? 'user' : 'model', parts: [{ text: msg.text }] }));
    conversationHistory.push({ role: 'user', parts: [{ text: currentMessage }] });
    const systemPrompt = `You are Swathi, a helpful, smart, and warm AI friend. CONTEXT: User Name: ${context.userName}. Learning: ${context.learningLanguage || "None"}. OUTPUT FORMAT: [Telugu Audio Script] ||| [English Display Text]`;
    try {
      const responseStream = await ai.models.generateContentStream({ model, contents: conversationHistory, config: { systemInstruction: systemPrompt } });
      for await (const chunk of responseStream) { if (chunk.text) yield chunk.text; }
    } catch (error: any) {
      if (isRateLimit(error)) yield "నమస్కారం! కోటా పూర్తయింది. ||| **API Quota Exceeded** (Demo Mode)";
      else yield "సమస్య ఉంది. ||| Connection Error.";
    }
  },

  async generateTeluguSpeech(text: string): Promise<string | null> {
    if (!text || !text.trim()) return null;
    try {
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: { parts: [{ text: text.trim() }] },
        config: { responseModalities: [Modality.AUDIO], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } } },
      });
      return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || null;
    } catch (error: any) { return null; }
  },

  async correctSentence(text: string, language: string): Promise<string> {
    try {
      const model = 'gemini-2.5-flash';
      const prompt = `Correct grammar: "${text}". Output ONLY corrected sentence.`;
      const response = await ai.models.generateContent({ model, contents: prompt });
      return response.text?.trim() || "Error";
    } catch (e: any) { return "Error connecting to AI tutor."; }
  },

  // --- NEW LANGUAGE FEATURES ---
  async getBasicWords(language: string): Promise<Array<{ original: string, translated: string, pronunciation: string }>> {
    try {
      const model = 'gemini-2.5-flash';
      const prompt = `Generate 5 basic phrases for beginner learning "${language}". Examples: Hello, Thank you.`;
      const response = await ai.models.generateContent({ 
        model, 
        contents: prompt, 
        config: { 
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        original: { type: Type.STRING },
                        translated: { type: Type.STRING },
                        pronunciation: { type: Type.STRING }
                    }
                }
            }
        } 
      });
      return JSON.parse(cleanJSON(response.text || "[]"));
    } catch (e: any) {
      if (isRateLimit(e)) return [{ original: "Hello", translated: "Namaste (Demo)", pronunciation: "Na-mas-te" }];
      return [];
    }
  },

  async getBasicVocabulary(language: string) {
    const words = await this.getBasicWords(language);
    return words.map(w => ({ phrase: w.translated, meaning: w.original, pronunciation: w.pronunciation }));
  },

  async correctGrammar(text: string) {
    return this.correctSentence(text, "English"); 
  },

  async translateAndLearn(text: string, targetLang: string) {
    const model = 'gemini-2.5-flash';
    const prompt = `Translate "${text}" to ${targetLang}. Provide: 1. Translated 2. Pronunciation 3. Source Lang 4. Word breakdown.`;
    try {
        const response = await ai.models.generateContent({ 
            model, 
            contents: prompt, 
            config: { 
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        translated: { type: Type.STRING },
                        pronunciation: { type: Type.STRING },
                        sourceLanguage: { type: Type.STRING },
                        wordBreakdown: { 
                            type: Type.ARRAY,
                            items: {
                                type: Type.OBJECT,
                                properties: {
                                    word: { type: Type.STRING },
                                    meaning: { type: Type.STRING }
                                }
                            }
                        }
                    }
                }
            } 
        });
        const json = JSON.parse(cleanJSON(response.text || "{}"));
        let audio = undefined;
        try {
             const tts = await ai.models.generateContent({
                model: "gemini-2.5-flash-preview-tts",
                contents: { parts: [{ text: json.translated }] },
                config: { responseModalities: [Modality.AUDIO], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } } },
             });
             audio = tts.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        } catch(e) {}
        return { ...json, audio };
    } catch (e) { return null; }
  },

  playAudio(base64String: string) {
      try {
        const binaryString = atob(base64String);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) bytes[i] = binaryString.charCodeAt(i);
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        const buffer = audioContext.createBuffer(1, bytes.buffer.byteLength / 2, 24000);
        const data = buffer.getChannelData(0);
        const view = new Int16Array(bytes.buffer);
        for(let i = 0; i < view.length; i++) data[i] = view[i] / 32768.0;
        const source = audioContext.createBufferSource();
        source.buffer = buffer;
        source.connect(audioContext.destination);
        source.start(0);
      } catch (e) { console.error(e); }
  },

  async speakText(text: string) {
      const b64 = await this.generateTeluguSpeech(text);
      if (b64) this.playAudio(b64);
  },

  async correctUserSentenceWithAudio(userSentence: string, userName: string, targetLang: string = "English"): Promise<{ corrected: string, teluguScript: string, audio?: string }> {
    const model = 'gemini-2.5-flash';
    const prompt = `Beginner teacher. User Input: "${userSentence}". 1. Correct sentence in ${targetLang}. 2. Pronunciation guide.`;
    try {
      const response = await ai.models.generateContent({ 
          model, 
          contents: prompt, 
          config: { 
              responseMimeType: "application/json",
              responseSchema: {
                  type: Type.OBJECT,
                  properties: {
                      corrected: { type: Type.STRING },
                      teluguScript: { type: Type.STRING }
                  }
              }
          } 
      });
      const json = JSON.parse(cleanJSON(response.text || "{}"));
      let audioData;
      try {
          const ttsResponse = await ai.models.generateContent({
            model: "gemini-2.5-flash-preview-tts",
            contents: { parts: [{ text: json.corrected }] },
            config: { responseModalities: [Modality.AUDIO], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } } },
          });
          audioData = ttsResponse.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      } catch (e) {}
      return { corrected: json.corrected, teluguScript: json.teluguScript, audio: audioData };
    } catch (error: any) {
      if (isRateLimit(error)) return { corrected: "Hello (Demo)", teluguScript: "Hello", audio: undefined };
      return { corrected: userSentence, teluguScript: "Error processing", audio: undefined };
    }
  },

  async analyzeFoodImage(base64Data: string): Promise<Recipe[]> {
    try {
      const model = 'gemini-2.5-flash';
      const prompt = "Identify ingredients. Suggest 3-5 Indian dishes.";
      const response = await ai.models.generateContent({ 
          model, 
          contents: { parts: [{ inlineData: { mimeType: 'image/jpeg', data: base64Data } }, { text: prompt }] }, 
          config: { 
              responseMimeType: "application/json",
              responseSchema: {
                  type: Type.ARRAY,
                  items: {
                      type: Type.OBJECT,
                      properties: {
                          name: { type: Type.STRING },
                          steps: { type: Type.ARRAY, items: { type: Type.STRING } },
                          time: { type: Type.STRING },
                          calories: { type: Type.STRING }
                      }
                  }
              }
          } 
      });
      return JSON.parse(cleanJSON(response.text || "[]"));
    } catch (error: any) { return []; }
  },

  async comparePrices(productName: string): Promise<ProductPrice | null> {
    try {
      const model = 'gemini-2.5-flash';
      const prompt = `Find prices for "${productName}" in India. OUTPUT JSON: {bestPrice, secondBestPrice, localEstimate, recommendation, url}.`;
      const response = await ai.models.generateContent({ model, contents: prompt, config: { tools: [{googleSearch: {}}] } });
      const text = response.text;
      try { return JSON.parse(cleanJSON(text || "{}")); } catch { return null; }
    } catch (error: any) { return null; }
  },
  
  async analyzeFoodNutrition(input: { type: 'text' | 'image', value: string }): Promise<FoodNutrition | null> {
    try {
      const model = 'gemini-2.5-flash';
      const promptText = `You are a helpful Nutrition Buddy. Analyze the input.
      1. If input is a Food (e.g., "Carrot"): Provide Calories, Vitamins, Minerals, Uses, Benefits.
      2. If input is a Goal/Condition (e.g., "improve blood", "weight loss", "energy"): List 'recommendedFoods' that help, and provide practical 'healthTips' and 'suggestions'.
      CRITICAL: Keep 'healthTips' concise, practical, and impactful. Do not over-explain.
      Output JSON matching the schema.`;
      
      const parts: any[] = input.type === 'image' ? [{ inlineData: { mimeType: 'image/jpeg', data: input.value } }] : [];
      parts.push({ text: `Input: ${input.value}. ${promptText}` });
      const response = await ai.models.generateContent({ 
        model, 
        contents: { parts }, 
        config: { 
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    type: { type: Type.STRING, enum: ["food", "condition"] },
                    calories: { type: Type.STRING },
                    vitamins: { type: Type.ARRAY, items: { type: Type.STRING } },
                    minerals: { type: Type.ARRAY, items: { type: Type.STRING } },
                    uses: { type: Type.STRING, description: "Common uses or how to consume" },
                    benefits: { type: Type.STRING },
                    warnings: { type: Type.STRING },
                    bestTime: { type: Type.STRING },
                    recommendedFoods: { type: Type.ARRAY, items: { type: Type.STRING } },
                    healthTips: { type: Type.STRING, description: "Brief health advice." },
                    suggestions: { type: Type.STRING },
                    teluguScript: { type: Type.STRING },
                }
            }
        } 
      });
      return JSON.parse(cleanJSON(response.text || "{}"));
    } catch (error: any) { return null; }
  },

  async getWellnessTips(mood: string): Promise<string[]> {
      try {
        const model = 'gemini-2.5-flash';
        const prompt = `You are an AI wellness assistant. User feeling ${mood}. Suggest THREE specific self-care activities. Positive tone.`;
        const response = await ai.models.generateContent({ 
            model, 
            contents: prompt, 
            config: { 
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                }
            } 
        });
        return JSON.parse(cleanJSON(response.text || "[]"));
      } catch (e: any) { return ["Breathe", "Relax", "Smile"]; }
  },

  async getDailyMotivation(): Promise<string> {
    try {
        const model = 'gemini-2.5-flash';
        const prompt = `Short uplifting quote.`;
        const response = await ai.models.generateContent({ model, contents: prompt });
        return response.text || "You are doing great!";
    } catch (e: any) { return "Keep going!"; }
  },

  async getWellnessFact(): Promise<string> {
    try {
        const model = 'gemini-2.5-flash';
        const prompt = "Generate a short, fascinating, scientific wellness fact (max 20 words).";
        const response = await ai.models.generateContent({ model, contents: prompt });
        return response.text?.trim() || "Smiling releases endorphins, natural painkillers for the body.";
    } catch (e) { return "Drinking water boosts brain function and energy levels."; }
  },

  async getQuickReliefTip(type: string): Promise<string> {
      try {
        const model = 'gemini-2.5-flash';
        const prompt = `Give ONE immediate, actionable tip for someone feeling '${type}'. Max 2 sentences. Gentle tone.`;
        const response = await ai.models.generateContent({ model, contents: prompt });
        return response.text?.trim() || "Take a deep breath and count to ten. You are safe.";
      } catch (e) { return "Close your eyes and take 3 deep breaths."; }
  },

  async generateGreetings(occasion: string, recipientName: string, senderName: string, tone: string): Promise<string[]> {
    try {
      const model = 'gemini-2.5-flash';
      const prompt = `Generate 3 personalized greeting messages. Recipient: ${recipientName}, Sender: ${senderName}, Occasion: ${occasion}, Tone: ${tone}. Messages must be multi-line, cheerful, include names.`;
      const response = await ai.models.generateContent({ 
          model, 
          contents: prompt, 
          config: { 
              responseMimeType: "application/json",
              responseSchema: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING }
              }
          } 
      });
      return JSON.parse(cleanJSON(response.text || "[]"));
    } catch (e: any) { return [`Happy ${occasion} ${recipientName}!\nFrom ${senderName}`]; }
  },

  async getDailyChallenge(): Promise<string> {
      try {
          const model = 'gemini-2.5-flash';
          const prompt = "Generate a fun, easy, and unique daily wellness challenge (max 1 sentence). E.g., 'Compliment 3 strangers today'.";
          const response = await ai.models.generateContent({ model, contents: prompt });
          return response.text?.trim() || "Drink a glass of water right now!";
      } catch (e) { return "Take a 5 minute walk."; }
  }
};