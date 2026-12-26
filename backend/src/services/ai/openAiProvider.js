import { env } from '../../config/env.js'

const OPENAI_URL = 'https://api.openai.com/v1/chat/completions'

/**
 * Generates structured marketing copy via the OpenAI Chat Completions API.
 * Credentials are read strictly from backend environment variables.
 */
export async function generateWithOpenAi(input) {
  if (!env.openAiApiKey) {
    throw new Error('OPENAI_API_KEY is not configured.')
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 20000)

  const systemPrompt = [
    'You are AVORA AI Studio, a sharp editorial marketing copywriter for small businesses.',
    'Return strictly valid JSON with keys: "headline" (string), "caption" (string), "callToAction" (string), "hashtags" (array of 4 to 7 strings each starting with #).',
    'Match the requested tone and platform conventions closely. Keep copy concise, authentic, and ready to publish.',
  ].join(' ')

  const userPrompt = JSON.stringify({
    product: input.product,
    platform: input.platform,
    targetAudience: input.targetAudience,
    objective: input.objective,
    tone: input.tone,
    additionalInstructions: input.instructions || '',
    variation: input.variationSeed || 0,
  })

  try {
    const response = await fetch(OPENAI_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${env.openAiApiKey}`,
      },
      body: JSON.stringify({
        model: env.openAiModel,
        temperature: 0.85,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
      signal: controller.signal,
    })

    if (!response.ok) {
      const errorText = await response.text().catch(() => '')
      throw new Error(`OpenAI API returned ${response.status}${errorText ? `: ${errorText.slice(0, 180)}` : ''}`)
    }

    const payload = await response.json()
    const rawContent = payload?.choices?.[0]?.message?.content
    if (!rawContent) {
      throw new Error('OpenAI returned an empty response.')
    }

    const parsed = JSON.parse(rawContent)
    if (
      typeof parsed.headline !== 'string' ||
      typeof parsed.caption !== 'string' ||
      typeof parsed.callToAction !== 'string' ||
      !Array.isArray(parsed.hashtags)
    ) {
      throw new Error('OpenAI returned an unexpected JSON shape.')
    }

    return {
      headline: parsed.headline.trim(),
      caption: parsed.caption.trim(),
      callToAction: parsed.callToAction.trim(),
      hashtags: parsed.hashtags
        .map((tag) => String(tag).trim())
        .filter(Boolean)
        .map((tag) => (tag.startsWith('#') ? tag : `#${tag}`))
        .slice(0, 8),
      provider: 'openai',
      model: env.openAiModel,
      isDemoFallback: false,
      label: 'OpenAI-generated content',
      notice: null,
    }
  } finally {
    clearTimeout(timeout)
  }
}
