import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { getCorsHeaders, handleCorsPreFlight } from '../_shared/cors.ts';
import { checkRateLimit } from '../_shared/rate-limit.ts';
import { callClaude, parseJsonResponse, AnthropicError } from '../_shared/anthropic.ts';

serve(async (req) => {
  const corsPreFlight = handleCorsPreFlight(req);
  if (corsPreFlight) return corsPreFlight;

  const corsHeaders = getCorsHeaders(req.headers.get('origin'));

  const clientIp = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || req.headers.get('cf-connecting-ip');
  const rl = checkRateLimit(clientIp, { maxRequests: 5, windowMs: 60_000 });
  if (!rl.allowed) {
    return new Response(JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }), {
      status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  try {
    const { imageBase64 } = await req.json();

    if (!imageBase64 || typeof imageBase64 !== 'string') {
      return new Response(
        JSON.stringify({ error: 'Base64 image data required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (imageBase64.length > 14_000_000) {
      return new Response(
        JSON.stringify({ error: 'Image too large. Maximum 10MB.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Dec 15 2026: go through the shared helper, which uses Claude and falls back to the
    // backup AI when Claude is unavailable (the Claude account ran out of credit Dec 2026).
    let content = '';
    try {
      content = await callClaude({
        model: 'claude-sonnet-4-5',
        maxTokens: 1500,
        temperature: 0.1,
        system: `You are an OCR expert for SafeOrStolen. Extract identifiers from photos of VIN plates, IMEI stickers, serial number labels, phone settings screens, or any item with a visible identifier.

Rules:
1. Extract the EXACT text — do not guess or fabricate characters
2. Clean up formatting (remove spaces, dashes) for the extractedValue
3. Identify the type: imei, vin, plate, serial, firearm, bike
4. If multiple identifiers are visible, return all of them
5. If no identifier is visible, say so clearly

Respond with JSON only, no markdown:
{
  "found": true,
  "identifiers": [
    {
      "type": "imei|vin|plate|serial|firearm|bike",
      "rawText": "exact text as seen in image",
      "extractedValue": "cleaned value (no spaces/dashes)",
      "confidence": 0-100,
      "location": "where in image"
    }
  ],
  "deviceInfo": "optional: device brand/model if visible",
  "tip": "helpful context about what was found"
}

If nothing found:
{
  "found": false,
  "identifiers": [],
  "tip": "Suggestion for better photo"
}`,
        messages: [{
          role: 'user',
          content: [
            { type: 'text', text: 'Extract any IMEI, VIN, serial number, or license plate from this image.' },
            { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: imageBase64 } },
          ],
        }],
      });
    } catch (e) {
      console.error('[ai-visual-ocr] AI error:', e instanceof Error ? e.message : String(e));
      const status = e instanceof AnthropicError && e.status === 429 ? 429 : 500;
      return new Response(JSON.stringify({ error: status === 429 ? 'Rate limit exceeded.' : 'AI service temporarily unavailable' }), {
        status, headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const result = parseJsonResponse(content);
    if (result) {
      console.log(`[ai-visual-ocr] Found ${result.identifiers?.length || 0} identifiers`);
      return new Response(JSON.stringify(result), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(
      JSON.stringify({ found: false, identifiers: [], tip: 'Could not process image. Try a clearer photo.' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('[ai-visual-ocr] Error:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'OCR failed' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
