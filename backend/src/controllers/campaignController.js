import {
  createCampaign,
  deleteCampaign,
  getCampaignById,
  listCampaigns,
  updateCampaign,
  updateCampaignStatus,
} from '../services/campaignService.js'

export async function list(req, res, next) {
  try {
    const campaigns = await listCampaigns(req.query)
    return res.status(200).json({
      success: true,
      data: { campaigns, count: campaigns.length },
    })
  } catch (err) {
    return next(err)
  }
}

export async function getOne(req, res, next) {
  try {
    const campaign = await getCampaignById(req.params.id)
    return res.status(200).json({
      success: true,
      data: { campaign },
    })
  } catch (err) {
    return next(err)
  }
}

export async function create(req, res, next) {
  try {
    const campaign = await createCampaign(req.body, req.user.id)
    return res.status(201).json({
      success: true,
      message: 'Campaign created successfully.',
      data: { campaign },
    })
  } catch (err) {
    return next(err)
  }
}

export async function update(req, res, next) {
  try {
    const campaign = await updateCampaign(req.params.id, req.body)
    return res.status(200).json({
      success: true,
      message: 'Campaign updated successfully.',
      data: { campaign },
    })
  } catch (err) {
    return next(err)
  }
}

export async function updateStatus(req, res, next) {
  try {
    const campaign = await updateCampaignStatus(req.params.id, req.body.status)
    return res.status(200).json({
      success: true,
      message: `Campaign status updated to ${req.body.status}.`,
      data: { campaign },
    })
  } catch (err) {
    return next(err)
  }
}

export async function remove(req, res, next) {
  try {
    const removed = await deleteCampaign(req.params.id)
    return res.status(200).json({
      success: true,
      message: 'Campaign deleted successfully.',
      data: { deleted: removed },
    })
  } catch (err) {
    return next(err)
  }
}
