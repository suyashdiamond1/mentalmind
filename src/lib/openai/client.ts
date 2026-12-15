import OpenAI from 'openai';

// A local, OpenAI-compatible model can be selected explicitly for development.
// Production always uses the site's server-side OpenAI key.
const localModel = process.env.NODE_ENV === 'development' && process.env.MENTALMIND_OLLAMA_MODEL;
const apiKey = process.env.OPENAI_API_KEY?.trim();

export const chatModel = localModel || 'gpt-4o-mini';

export const openai = localModel
  ? new OpenAI({
      baseURL: 'http://127.0.0.1:11434/v1',
      apiKey: 'ollama',
      timeout: 90000,
      maxRetries: 0,
    })
  : apiKey
    ? new OpenAI({ apiKey, timeout: 30000, maxRetries: 2 })
    : null;
