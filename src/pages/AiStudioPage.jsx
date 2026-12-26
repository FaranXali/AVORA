import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  CalendarDays,
  Check,
  Copy,
  Loader2,
  RefreshCw,
  Save,
  ShieldAlert,
  Sparkles,
} from 'lucide-react'
import { aiApi, campaignsApi, postsApi } from '../services/api'
import { useAuth } from '../hooks/useAuth'
import { SectionLabel } from '../components/ui/SectionLabel'
import {
  AI_TONE_OPTIONS,
  PLATFORM_OPTIONS,
  isManagerOrAdmin,
} from '../utils/marketing'

export function AiStudioPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const canUseStudio = isManagerOrAdmin(user)

  const [campaigns, setCampaigns] = useState([])
  const [product, setProduct] = useState('')
  const [platform, setPlatform] = useState('INSTAGRAM')
  const [targetAudience, setTargetAudience] = useState('')
  const [objective, setObjective] = useState('')
  const [tone, setTone] = useState('Creative')
  const [instructions, setInstructions] = useState('')
  const [campaignId, setCampaignId] = useState('')
  const [variationSeed, setVariationSeed] = useState(0)

  const [generating, setGenerating] = useState(false)
  const [saving, setSaving] = useState('')
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')

  const [meta, setMeta] = useState(null)
  const [headline, setHeadline] = useState('')
  const [caption, setCaption] = useState('')
  const [callToAction, setCallToAction] = useState('')
  const [hashtagsText, setHashtagsText] = useState('')
  const [copiedKey, setCopiedKey] = useState('')

  useEffect(() => {
    let active = true
    campaignsApi
      .list({ sortBy: 'createdAt', sortOrder: 'desc' })
      .then((res) => {
        if (!active) return
        const list = res?.data?.campaigns || []
        setCampaigns(list)
        if (list.length > 0) setCampaignId(list[0].id)
      })
      .catch(() => {
        // Non-blocking: AI Studio can still generate copy without campaigns loaded.
      })
    return () => {
      active = false
    }
  }, [])

  const showToast = (msg) => {
    setFeedback(msg)
    setTimeout(() => setFeedback(''), 3500)
  }

  const runGenerate = async (nextTone = tone, nextSeed = variationSeed) => {
    if (!product.trim() || !targetAudience.trim() || !objective.trim()) {
      setError('Fill in product/service, target audience, and campaign objective first.')
      return
    }

    setError('')
    setGenerating(true)
    try {
      const res = await aiApi.generate({
        product: product.trim(),
        platform,
        targetAudience: targetAudience.trim(),
        objective: objective.trim(),
        tone: nextTone,
        instructions: instructions.trim() || undefined,
        campaignId: campaignId || null,
        variationSeed: nextSeed,
      })

      const result = res?.data?.result
      if (result) {
        setMeta({
          provider: result.provider,
          model: result.model,
          isDemoFallback: result.isDemoFallback,
          label: result.label,
          notice: result.notice,
        })
        setHeadline(result.headline || '')
        setCaption(result.caption || '')
        setCallToAction(result.callToAction || '')
        setHashtagsText((result.hashtags || []).join(' '))
      }
    } catch (err) {
      setError(err?.message || 'Unable to generate content.')
    } finally {
      setGenerating(false)
    }
  }

  const handleFormSubmit = (e) => {
    e.preventDefault()
    runGenerate(tone, variationSeed)
  }

  const handleRegenerate = () => {
    const nextSeed = variationSeed + 1
    setVariationSeed(nextSeed)
    runGenerate(tone, nextSeed)
  }

  const handleToneChangeAndRegenerate = (nextTone) => {
    setTone(nextTone)
    if (meta) {
      const nextSeed = variationSeed + 1
      setVariationSeed(nextSeed)
      runGenerate(nextTone, nextSeed)
    }
  }

  const copyText = async (key, text) => {
    if (!text) return
    try {
      await navigator.clipboard.writeText(text)
      setCopiedKey(key)
      setTimeout(() => setCopiedKey(''), 1800)
    } catch {
      setError('Clipboard access was denied by your browser.')
    }
  }

  const buildCombinedCaption = () =>
    [caption.trim(), callToAction.trim(), hashtagsText.trim()].filter(Boolean).join('\n\n')

  const saveToCalendar = async (navigateAfter = false) => {
    if (!headline.trim()) {
      setError('Generate or enter a headline before saving.')
      return
    }
    if (!campaignId) {
      setError('Select an associated campaign to save this post as a draft.')
      return
    }

    setError('')
    setSaving(navigateAfter ? 'send' : 'draft')
    try {
      await postsApi.create({
        title: headline.trim().slice(0, 140),
        caption: buildCombinedCaption(),
        channel: platform,
        format: platform === 'YOUTUBE' ? 'Video' : platform === 'EMAIL' ? 'Text' : 'Image',
        campaignId,
      })

      if (navigateAfter) {
        navigate(`/calendar?campaignId=${encodeURIComponent(campaignId)}`)
        return
      }
      showToast('Saved as a draft in your Content Calendar.')
    } catch (err) {
      setError(err?.message || 'Unable to save draft post.')
    } finally {
      setSaving('')
    }
  }

  const hasOutput = Boolean(meta || headline || caption)

  return (
    <div className="space-y-8">
      {/* Header */}
      <section className="flex flex-col gap-5 border-b border-[#171717]/10 pb-7 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <SectionLabel variant="coral">AI Studio</SectionLabel>
          <h2 className="mt-3 text-[32px] font-extrabold leading-[1.06] tracking-[-0.035em] text-[#171717] sm:text-[42px]">
            Sharp copy, tuned to your brand.
          </h2>
          <p className="mt-2 max-w-2xl text-[14.5px] font-medium text-[#171717]/65">
            Uses OpenAI when <code className="rounded bg-[#F5E9E2] px-1.5 py-0.5 text-[12px] font-bold">OPENAI_API_KEY</code> is set on the backend, and transparently falls back to a clearly labeled demo generator otherwise.
          </p>
        </div>

        {meta && (
          <span
            className={`inline-flex shrink-0 items-center gap-2 self-start rounded-full px-4 py-2 text-[11px] font-extrabold uppercase tracking-[0.08em] lg:self-auto ${
              meta.isDemoFallback
                ? 'bg-[#FF5738] text-[#171717]'
                : 'bg-[#171717] text-[#FFF9F5]'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            {meta.label}
          </span>
        )}
      </section>

      {!canUseStudio && (
        <div className="flex items-start gap-3 rounded-2xl border border-[#171717]/12 bg-[#F5E9E2] p-5 text-[13.5px] font-semibold text-[#171717]">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#FF5738]" />
          <div>
            <p className="font-extrabold">Admin or Marketing Manager required</p>
            <p className="mt-0.5 font-medium text-[#171717]/68">
              AI Studio generation is restricted to Admin and Marketing Manager roles on the backend.
            </p>
          </div>
        </div>
      )}

      {feedback && (
        <div className="rounded-xl bg-[#171717] px-4 py-3 text-[13px] font-semibold text-[#FFF9F5]">
          {feedback}
        </div>
      )}
      {error && (
        <div
          className="flex items-start gap-2.5 rounded-xl border border-[#FF5738]/40 bg-[#FF5738]/10 px-4 py-3 text-[13px] font-semibold text-[#171717]"
          role="alert"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FF5738]" />
          <span>{error}</span>
        </div>
      )}

      {/* Two-column studio layout */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left: Brief Form */}
        <form
          onSubmit={handleFormSubmit}
          className="space-y-4 rounded-2xl border border-[#171717]/10 bg-[#FFFFFF] p-5 sm:p-7 xl:col-span-5"
        >
          <div>
            <SectionLabel variant="peach">Creative Brief</SectionLabel>
            <h3 className="mt-2.5 text-[20px] font-extrabold tracking-[-0.025em] text-[#171717]">
              Describe what you are promoting.
            </h3>
          </div>

          <div>
            <label
              htmlFor="ai-product"
              className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/65"
            >
              Product or service *
            </label>
            <input
              id="ai-product"
              type="text"
              required
              disabled={!canUseStudio}
              value={product}
              onChange={(e) => setProduct(e.target.value)}
              placeholder="e.g. Heavyweight Organic Cotton Hoodie"
              className="w-full rounded-xl border border-[#171717]/15 bg-[#FFF9F5] px-4 py-2.5 text-[14px] font-medium text-[#171717] placeholder:text-[#171717]/35 focus:border-[#171717] focus:outline-none focus:ring-2 focus:ring-[#FF5738]/30 disabled:opacity-60"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="ai-platform"
                className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/65"
              >
                Platform *
              </label>
              <select
                id="ai-platform"
                disabled={!canUseStudio}
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                className="w-full rounded-xl border border-[#171717]/15 bg-[#FFF9F5] px-3.5 py-2.5 text-[14px] font-semibold text-[#171717] focus:border-[#171717] focus:outline-none disabled:opacity-60"
              >
                {PLATFORM_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="ai-campaign"
                className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/65"
              >
                Campaign <span className="font-medium normal-case text-[#171717]/42">(optional)</span>
              </label>
              <select
                id="ai-campaign"
                disabled={!canUseStudio}
                value={campaignId}
                onChange={(e) => setCampaignId(e.target.value)}
                className="w-full rounded-xl border border-[#171717]/15 bg-[#FFF9F5] px-3.5 py-2.5 text-[14px] font-semibold text-[#171717] focus:border-[#171717] focus:outline-none disabled:opacity-60"
              >
                <option value="">None selected</option>
                {campaigns.map((camp) => (
                  <option key={camp.id} value={camp.id}>
                    {camp.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="ai-audience"
              className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/65"
            >
              Target audience *
            </label>
            <input
              id="ai-audience"
              type="text"
              required
              disabled={!canUseStudio}
              value={targetAudience}
              onChange={(e) => setTargetAudience(e.target.value)}
              placeholder="e.g. Design-conscious urban commuters"
              className="w-full rounded-xl border border-[#171717]/15 bg-[#FFF9F5] px-4 py-2.5 text-[14px] font-medium text-[#171717] placeholder:text-[#171717]/35 focus:border-[#171717] focus:outline-none focus:ring-2 focus:ring-[#FF5738]/30 disabled:opacity-60"
            />
          </div>

          <div>
            <label
              htmlFor="ai-objective"
              className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/65"
            >
              Campaign objective *
            </label>
            <input
              id="ai-objective"
              type="text"
              required
              disabled={!canUseStudio}
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
              placeholder="e.g. Drive early access waitlist signups"
              className="w-full rounded-xl border border-[#171717]/15 bg-[#FFF9F5] px-4 py-2.5 text-[14px] font-medium text-[#171717] placeholder:text-[#171717]/35 focus:border-[#171717] focus:outline-none focus:ring-2 focus:ring-[#FF5738]/30 disabled:opacity-60"
            />
          </div>

          <div>
            <span className="mb-2 block text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/65">
              Tone
            </span>
            <div className="flex flex-wrap gap-2">
              {AI_TONE_OPTIONS.map((item) => (
                <button
                  key={item}
                  type="button"
                  disabled={!canUseStudio || generating}
                  onClick={() => handleToneChangeAndRegenerate(item)}
                  className={`rounded-full px-3.5 py-1.5 text-[12px] font-bold transition-colors disabled:opacity-50 ${
                    tone === item
                      ? 'bg-[#171717] text-[#FFF9F5]'
                      : 'border border-[#171717]/15 bg-[#FFF9F5] text-[#171717] hover:bg-[#F5E9E2]'
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="ai-instructions"
              className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.08em] text-[#171717]/65"
            >
              Additional instructions
            </label>
            <textarea
              id="ai-instructions"
              rows={2}
              disabled={!canUseStudio}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Mention limited launch pricing, keep it under 3 lines..."
              className="w-full rounded-xl border border-[#171717]/15 bg-[#FFF9F5] px-4 py-2.5 text-[13.5px] font-medium text-[#171717] placeholder:text-[#171717]/35 focus:border-[#171717] focus:outline-none disabled:opacity-60"
            />
          </div>

          <button
            type="submit"
            disabled={!canUseStudio || generating}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#171717] px-5 py-3.5 text-[14px] font-bold text-[#FFF9F5] transition-colors hover:bg-[#FF5738] hover:text-[#171717] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {generating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Generating copy...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>Generate content</span>
              </>
            )}
          </button>
        </form>

        {/* Right: Editable Generated Outputs */}
        <div className="flex flex-col rounded-2xl border border-[#171717]/10 bg-[#FFFFFF] p-5 sm:p-7 xl:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#171717]/10 pb-4">
            <div>
              <SectionLabel variant="ink">Generated Copy</SectionLabel>
              <h3 className="mt-2.5 text-[20px] font-extrabold tracking-[-0.025em] text-[#171717]">
                Edit, copy, or send to your calendar.
              </h3>
            </div>
            {hasOutput && (
              <button
                type="button"
                disabled={generating || !canUseStudio}
                onClick={handleRegenerate}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#171717]/15 bg-[#FFF9F5] px-4 py-2 text-[12px] font-bold text-[#171717] hover:bg-[#F5E9E2] disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${generating ? 'animate-spin' : ''}`} />
                Regenerate
              </button>
            )}
          </div>

          {meta?.notice && (
            <div className="mt-4 rounded-xl border border-[#FF5738]/40 bg-[#FF5738]/10 px-4 py-3 text-[12.5px] font-semibold leading-relaxed text-[#171717]">
              <span className="mr-2 inline-flex rounded-full bg-[#FF5738] px-2 py-0.5 text-[9.5px] font-extrabold uppercase tracking-[0.08em]">
                Demo Fallback
              </span>
              {meta.notice}
            </div>
          )}

          {!hasOutput ? (
            <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-[#171717]/16 bg-[#FFF9F5] px-6 py-16 text-center mt-5">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FF5738] text-[#171717]">
                <Sparkles className="h-5 w-5" />
              </div>
              <p className="text-[16px] font-extrabold text-[#171717]">
                Ready when you are.
              </p>
              <p className="mt-1.5 max-w-sm text-[13px] font-medium text-[#171717]/60">
                Complete the brief on the left to generate a headline, caption, call to action, and hashtags.
              </p>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              {[
                {
                  key: 'headline',
                  label: 'Headline',
                  value: headline,
                  setter: setHeadline,
                  rows: 1,
                },
                {
                  key: 'caption',
                  label: 'Social Media Caption',
                  value: caption,
                  setter: setCaption,
                  rows: 4,
                },
                {
                  key: 'cta',
                  label: 'Call to Action',
                  value: callToAction,
                  setter: setCallToAction,
                  rows: 1,
                },
                {
                  key: 'hashtags',
                  label: 'Relevant Hashtags',
                  value: hashtagsText,
                  setter: setHashtagsText,
                  rows: 2,
                },
              ].map((field) => (
                <div
                  key={field.key}
                  className="rounded-xl border border-[#171717]/10 bg-[#FFF9F5] p-4"
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <label
                      htmlFor={`out-${field.key}`}
                      className="text-[10.5px] font-extrabold uppercase tracking-[0.09em] text-[#171717]/58"
                    >
                      {field.label}
                    </label>
                    <button
                      type="button"
                      onClick={() => copyText(field.key, field.value)}
                      className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold text-[#171717]/65 transition-colors hover:bg-[#F5E9E2] hover:text-[#171717]"
                    >
                      {copiedKey === field.key ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#FF5738]" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                  {field.rows === 1 ? (
                    <input
                      id={`out-${field.key}`}
                      type="text"
                      value={field.value}
                      onChange={(e) => field.setter(e.target.value)}
                      className="w-full rounded-lg border border-[#171717]/10 bg-[#FFFFFF] px-3.5 py-2.5 text-[14px] font-bold text-[#171717] focus:border-[#171717] focus:outline-none"
                    />
                  ) : (
                    <textarea
                      id={`out-${field.key}`}
                      rows={field.rows}
                      value={field.value}
                      onChange={(e) => field.setter(e.target.value)}
                      className="w-full rounded-lg border border-[#171717]/10 bg-[#FFFFFF] px-3.5 py-2.5 text-[13.5px] font-medium leading-relaxed text-[#171717] focus:border-[#171717] focus:outline-none"
                    />
                  )}
                </div>
              ))}

              <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#171717]/10 pt-4">
                <button
                  type="button"
                  disabled={Boolean(saving) || !campaignId}
                  onClick={() => saveToCalendar(false)}
                  className="inline-flex items-center gap-2 rounded-full border border-[#171717]/15 bg-[#FFFFFF] px-5 py-2.5 text-[13px] font-bold text-[#171717] hover:bg-[#F5E9E2] disabled:opacity-50"
                >
                  {saving === 'draft' ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  Save as draft
                </button>
                <button
                  type="button"
                  disabled={Boolean(saving) || !campaignId}
                  onClick={() => saveToCalendar(true)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#FF5738] px-5 py-2.5 text-[13px] font-bold text-[#171717] hover:bg-[#171717] hover:text-[#FFF9F5] disabled:opacity-50"
                >
                  {saving === 'send' ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <CalendarDays className="h-4 w-4" />
                  )}
                  Send to Content Calendar
                </button>
              </div>
              {!campaignId && (
                <p className="text-right text-[11px] font-medium text-[#171717]/50">
                  Select an associated campaign on the left to enable saving as a draft.
                </p>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
