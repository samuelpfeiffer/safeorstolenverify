/**
 * Shared Anthropic Claude API helper for all AI edge functions.
 * Default model: claude-sonnet-4-5 (resolves to the latest snapshot).
 */

const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages';
const DEFAULT_MODEL = 'claude-sonnet-4-5';

interface AnthropicMessage {
  role: 'user' | 'assistant';
  content: string | Array<{ type: string; text?: string; source?: any; image_url?: any }>;
}

interface AnthropicOptions {
  system: string;
  messages: AnthropicMessage[];
  maxTokens?: number;
  temperature?: number;
  model?: string;
  stream?: boolean;
}

interface AnthropicResponse {
  content: Array<{ type: string; text: string }>;
  model: string;
  stop_reason: string;
}

export function getAnthropicKey(): string {
  const key = Deno.env.get('ANTHROPIC_API_KEY');
  if (!key) throw new Error('ANTHROPIC_API_KEY is not configured');
  return key;
}

/**
 * Call Anthropic Claude API (non-streaming).
 * Returns the text content from the response.
 */
// Dec 13 2026: the Anthropic account ran out of credit, which made every function that calls
// Claude fail (listing analyzer, photo reader, identifier detector and more). Like ai-chat-stream,
// fall back to the Lovable AI gateway (already set up as LOVABLE_API_KEY) when Claude is not
// available, and skip Claude for 15 minutes after it fails so each request is not slowed down.
let anthropicDownUntil = 0;
const LOVABLE_GATEWAY_URL = 'https://ai.gateway.lovable.dev/v1/chat/completions';
const LOVABLE_MODEL = 'google/gemini-2.5-flash';

function toOpenAIContent(content: AnthropicMessage['content']): any {
  if (typeof content === 'string') return content;
  return content.map((part) => {
    if (part.type === 'text') return { type: 'text', text: part.text ?? '' };
    if (part.type === 'image' && part.source?.type === 'base64') {
      return { type: 'image_url', image_url: { url: `data:${part.source.media_type};base64,${part.source.data}` } };
    }
    if (part.type === 'image' && part.source?.type === 'url') {
      return { type: 'image_url', image_url: { url: part.source.url } };
    }
    if (part.type === 'image_url') return { type: 'image_url', image_url: part.image_url };
    return { type: 'text', text: part.text ?? '' };
  });
}

async function callLovableGateway(options: AnthropicOptions): Promise<string> {
  const key = Deno.env.get('LOVABLE_API_KEY');
  if (!key) throw new AnthropicError('No AI provider is available right now.', 503);
  const response = await fetch(LOVABLE_GATEWAY_URL, {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: LOVABLE_MODEL,
      max_tokens: options.maxTokens || 2048,
      temperature: options.temperature ?? 0.3,
      messages: [
        { role: 'system', content: options.system },
        ...options.messages.map((m) => ({ role: m.role, content: toOpenAIContent(m.content) })),
      ],
    }),
  });
  if (!response.ok) {
    const errorText = await response.text().catch(() => '');
    throw new AnthropicError(`AI gateway error: ${response.status} - ${errorText.slice(0, 300)}`, response.status);
  }
  const data = await response.json();
  return data?.choices?.[0]?.message?.content || '';
}

export async function callClaude(options: AnthropicOptions): Promise<string> {
  const apiKey = Deno.env.get('ANTHROPIC_API_KEY');
  if (apiKey && Date.now() >= anthropicDownUntil) {
    try {
      const response = await fetch(ANTHROPIC_API_URL, {
        method: 'POST',
        headers: {
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: options.model || DEFAULT_MODEL,
          max_tokens: options.maxTokens || 2048,
          temperature: options.temperature ?? 0.3,
          system: options.system,
          messages: options.messages,
        }),
      });
      if (response.ok) {
        const data: AnthropicResponse = await response.json();
        return data.content?.[0]?.text || '';
      }
      const errorText = await response.text();
      console.error(`[anthropic] ${response.status} ${errorText.slice(0, 200)} -- using the backup AI`);
      if (response.status !== 429) anthropicDownUntil = Date.now() + 15 * 60_000;
    } catch (e) {
      console.error('[anthropic] request failed -- using the backup AI', e instanceof Error ? e.message : String(e));
    }
  }
  return await callLovableGateway(options);
}

/**
 * Call Anthropic Claude API with streaming.
 * Returns the raw Response object for SSE forwarding.
 */
export async function callClaudeStream(options: AnthropicOptions): Promise<Response> {
  const apiKey = getAnthropicKey();

  const response = await fetch(ANTHROPIC_API_URL, {
    method: 'POST',
    headers: {
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: options.model || DEFAULT_MODEL,
      max_tokens: options.maxTokens || 1024,
      temperature: options.temperature ?? 0.7,
      system: options.system,
      messages: options.messages,
      stream: true,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    if (response.status === 429) {
      throw new AnthropicError('Rate limit exceeded. Please try again later.', 429);
    }
    if (response.status === 402) {
      throw new AnthropicError('Anthropic API payment required.', 402);
    }
    throw new AnthropicError(`Anthropic API error: ${response.status} - ${errorText}`, response.status);
  }

  return response;
}

/**
 * Parse JSON from Claude's text response, handling markdown code blocks.
 */
export function parseJsonResponse<T = any>(content: string): T | null {
  if (!content) return null;

  // Try removing markdown code blocks first
  let jsonStr = content.replace(/```(?:json)?\s*([\s\S]*?)```/g, '$1').trim();
  
  // Try to extract JSON object
  const jsonMatch = jsonStr.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    try {
      return JSON.parse(jsonMatch[0]);
    } catch {
      // Fall through
    }
  }

  // Try parsing the whole thing
  try {
    return JSON.parse(jsonStr);
  } catch {
    return null;
  }
}

export class AnthropicError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
    this.name = 'AnthropicError';
  }
}
