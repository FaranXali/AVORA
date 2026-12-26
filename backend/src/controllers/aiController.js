import { generateMarketingContent } from '../services/ai/index.js'

export async function generate(req, res, next) {
  try {
    const result = await generateMarketingContent(req.body)
    return res.status(200).json({
      success: true,
      data: {
        result,
        input: {
          product: req.body.product,
          platform: req.body.platform,
          targetAudience: req.body.targetAudience,
          objective: req.body.objective,
          tone: req.body.tone,
          campaignId: req.body.campaignId || null,
        },
      },
    })
  } catch (err) {
    return next(err)
  }
}
