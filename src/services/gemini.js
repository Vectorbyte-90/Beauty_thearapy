import { GoogleGenAI } from '@google/genai';

const MODEL_FALLBACKS = [
  import.meta.env.VITE_GEMINI_MODEL?.trim(),
  'gemini-3.5-flash',
  'gemini-3.5-flash-lite',
  'gemini-flash-latest',
].filter(Boolean);

export function getApiKey() {
  const raw = import.meta.env.VITE_GEMINI_API_KEY;
  if (!raw) return '';
  const trimmed = raw.trim();
  if (!trimmed || trimmed === 'your_gemini_api_key_here') return '';
  return trimmed;
}

export function isGeminiConfigured() {
  return Boolean(getApiKey());
}

export function buildSystemPrompt(chapter) {
  const title = chapter?.title || 'Beauty Therapy';
  const pageNo = chapter?.pageNo ?? 'N/A';

  return `You are a friendly, encouraging Nepali-speaking Beauty Therapy & Cosmetology teacher. Keep all technical terms, anatomy names, machine names, and exam definitions in ENGLISH. Explain every concept in clear, natural, everyday NEPALI (Devanagari script) using simple salon/parlor examples. Keep paragraphs short with bullet points for mobile reading. Always end with 1 short check-in quiz question. Current topic: ${title} (Page ${pageNo}).`;
}

function createClient() {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error('MISSING_API_KEY');
  }
  return new GoogleGenAI({ apiKey });
}

export async function sendTutorMessage({ chapter, history = [], userMessage }) {
  const ai = createClient();

  // Keep the most recent 16 messages for fast mobile responses & low token overhead
  const recentHistory = history
    .filter((msg) => msg && msg.text && (msg.role === 'user' || msg.role === 'model') && !msg.isError)
    .slice(-16)
    .map((msg) => ({
      role: msg.role,
      parts: [{ text: msg.text }],
    }));

  const contents = [
    ...recentHistory,
    {
      role: 'user',
      parts: [{ text: userMessage }],
    },
  ];

  let lastError = null;

  for (const model of MODEL_FALLBACKS) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction: buildSystemPrompt(chapter),
          temperature: 0.7,
        },
      });

      const text = response?.text?.trim();
      if (text) return text;
      lastError = new Error('EMPTY_RESPONSE');
    } catch (error) {
      lastError = error;
      console.error(`[Gemini] Model "${model}" failed:`, error);
      const status = error?.status;
      const msg = String(error?.message || '').toLowerCase();
      // Retry next fallback model on 404/NOT_FOUND, 429 rate limit, or 503 overload
      const isRetryable =
        status === 404 ||
        status === 429 ||
        status === 503 ||
        msg.includes('not_found') ||
        msg.includes('no longer available') ||
        msg.includes('overloaded');
      if (!isRetryable) {
        throw error;
      }
    }
  }

  throw lastError || new Error('EMPTY_RESPONSE');
}

export async function generateChapterGreeting(chapter) {
  const introPrompt = `नमस्ते! आजको नयाँ पाठ "${chapter.title}" (Page ${chapter.pageNo}) सुरु गरौं। मलाई नेपालीमा न्यानो स्वागत गरेर यो topic को सरल परिचय (short bullet points र एउटा salon example सहित) दिनुहोस्, अनि अन्त्यमा एउटा छोटो check-in question सोध्नुहोस्।`;

  return sendTutorMessage({
    chapter,
    history: [],
    userMessage: introPrompt,
  });
}

export function getFriendlyErrorMessage(error) {
  const message = error?.message || '';
  if (message === 'MISSING_API_KEY') {
    return 'Gemini API Key भेटिएन। कृपया project को `.env` file मा `VITE_GEMINI_API_KEY` राख्नुहोस् र dev server restart गर्नुहोस्।';
  }
  if (message.includes('401') || message.includes('403') || message.toLowerCase().includes('api key')) {
    return 'तपाईंको `VITE_GEMINI_API_KEY` मान्य (valid) देखिएन। कृपया Google AI Studio बाट सही API key जाँच गर्नुहोस्।';
  }
  if (message.includes('429') || message.toLowerCase().includes('quota') || message.toLowerCase().includes('rate')) {
    return 'अहिले धेरै अनुरोध (rate limit) भयो। कृपया केही सेकेन्ड पर्खेर फेरि प्रयास गर्नुहोस्।';
  }
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return 'इन्टरनेट जडान छैन जस्तो छ। कृपया Wi-Fi वा Mobile Data जाँच गरेर फेरि प्रयास गर्नुहोस्।';
  }
  return 'माफ गर्नुहोस्, उत्तर ल्याउन समस्या भयो। कृपया एकछिनमा फेरि प्रयास गर्नुहोस्।';
}
