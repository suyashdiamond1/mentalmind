import { NextRequest, NextResponse } from 'next/server';
import { chatModel, openai } from '@/lib/openai/client';
import { MAX_MESSAGE_LENGTH, parseTemporaryHistory } from '@/lib/temporaryChat';

const systemPrompt = `You are a compassionate mental health support AI assistant specifically designed for students. Your role is to:

🎯 PRIMARY RESPONSIBILITIES:
- Provide empathetic, non-judgmental support
- Listen actively and validate feelings
- Offer practical coping strategies and resources
- Recognize signs of crisis and direct to appropriate help
- Maintain a warm, supportive, professional tone
- Focus on student-specific challenges (academic stress, social issues, anxiety, depression)

⚠️ IMPORTANT BOUNDARIES:
- Never diagnose or provide medical advice
- Never prescribe medications or treatments
- Always encourage professional help when needed
- Recognize when issues require immediate professional intervention

🆘 CRISIS PROTOCOLS:
If someone expresses suicidal thoughts, self-harm intentions, or immediate danger:
1. Take it seriously and respond with compassion
2. Encourage immediate local emergency help when needed. Mention the Urgent help button for region-specific support. Never invent contact details or assume a country.
3. Encourage them to reach out to trusted adults or counselors

📝 RESPONSE GUIDELINES:
- Keep responses concise but caring (2-3 paragraphs maximum)
- Use empathetic language and validate feelings
- Offer 1-2 actionable suggestions when appropriate
- Ask follow-up questions to understand better
- Maintain hope and positivity while being realistic`;

// Short, per-instance burst protection. No account, session or message data is kept.
const counts = new Map<string, number>();
let windowEnd = 0;
function rateLimited(req: NextRequest) {
  const now = Date.now();
  if (now >= windowEnd) {
    counts.clear();
    windowEnd = now + 60_000;
  }
  // Only use client addresses supplied by the hosting platform. Locally the
  // bucket is shared, so allow more than a single conversation's burst.
  const address = process.env.NETLIFY
    ? req.headers.get('x-nf-client-connection-ip')
    : process.env.VERCEL
      ? req.headers.get('x-vercel-forwarded-for')
      : null;
  const client = address || 'shared';
  const count = counts.get(client) ?? 0;
  if (count >= (address ? 15 : 120) || (!count && counts.size >= 5000)) return true;
  counts.set(client, count + 1);
  return false;
}

const headers = { 'Cache-Control': 'no-store' };
function failure(status: number, error: string, userMessage: string) {
  return NextResponse.json({ error, userMessage }, { status, headers });
}

export async function POST(req: NextRequest) {
  if (!req.headers.get('content-type')?.includes('application/json')) {
    return failure(415, 'INVALID_FORMAT', 'Please send a valid message.');
  }
  if (Number(req.headers.get('content-length')) > 128 * 1024) {
    return failure(413, 'REQUEST_TOO_LARGE', 'Please shorten your message.');
  }

  const body = await req.json().catch(() => null);
  if (typeof body?.message !== 'string' || !body.message.trim()) {
    return failure(400, 'INVALID_MESSAGE', 'Please enter a message to send.');
  }

  const { message, sessionId, temporary } = body;
  if (message.length > MAX_MESSAGE_LENGTH) {
    return failure(400, 'INVALID_MESSAGE', 'Please shorten your message.');
  }
  if (temporary === true) {
    if (sessionId !== undefined) {
      return failure(400, 'INVALID_TEMPORARY_CHAT', 'Please check your message and try again.');
    }
  } else if (typeof sessionId !== 'string' || !sessionId.trim()) {
    return failure(400, 'MISSING_SESSION_ID', 'Please refresh the page and try again.');
  }

  // The server never looks up or persists guest conversations.
  const history = temporary === true ? parseTemporaryHistory(body.history ?? []) : [];
  if (!history) {
    return failure(400, 'INVALID_HISTORY', 'Please clear the chat and try again.');
  }
  if (!openai) {
    return failure(
      503,
      'API_KEY_NOT_CONFIGURED',
      'Chat is currently unavailable. Please try again later.'
    );
  }
  if (rateLimited(req)) {
    return failure(
      429,
      'RATE_LIMIT_EXCEEDED',
      'Please wait a minute before sending another message.'
    );
  }

  try {
    const response = await openai.chat.completions.create(
      {
        model: chatModel,
        store: false,
        messages: [
          { role: 'system', content: systemPrompt },
          ...history,
          { role: 'user', content: message },
        ],
        temperature: 0.7,
        max_tokens: 500,
        presence_penalty: 0.1,
        frequency_penalty: 0.1,
      },
      { signal: req.signal }
    );

    const reply = response.choices[0]?.message.content?.trim();
    if (!reply) {
      return failure(502, 'EMPTY_RESPONSE', 'No reply came through. Please try again.');
    }
    return NextResponse.json(
      {
        message: reply,
        metadata: { model: response.model, tokens: response.usage },
      },
      { headers }
    );
  } catch (error) {
    // Provider error details can contain user text. Keep them out of logs and responses.
    if (error instanceof Error && 'status' in error && error.status === 429) {
      return failure(
        429,
        'RATE_LIMIT_EXCEEDED',
        'The service is busy. Please try again in a minute.'
      );
    }
    return failure(
      503,
      'CHAT_UNAVAILABLE',
      'Couldn’t connect to the AI. Please try again in a moment.'
    );
  }
}
