import { env } from '../../config/env.js'
import { generateWithDemoProvider } from './demoProvider.js'
import { generateWithOpenAi } from './openAiProvider.js'

/**
 * Modular AI provider entrypoint. Uses OpenAI when OPENAI_API_KEY is configured,
 * and falls back transparently to the structured server-side demo generator otherwise.
 */
export async function generateMarketingContent(input) {
  if (!env.openAiApiKey) {
    return generateWithDemoProvider(input)
  }

  try {
    return await generateWithOpenAi(input)
  } catch (err) {
    console.warn('[AI Studio] OpenAI request failed, returning labeled demo fallback:', err?.message)
    const fallback = generateWithDemoProvider(input)
    return {
      ...fallback,
      fallbackReason: 'OpenAI provider unavailable or returned an error.',
      notice:
        'Live OpenAI generation failed, so AVORA returned clearly labeled demo-generated content instead. Check your OPENAI_API_KEY and quota.',
    }
  }
}
