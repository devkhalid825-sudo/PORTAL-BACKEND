import { Router } from 'express';
import { getAllComplaints, getStorageInfo, seedDatabase } from '../config/db.js';
import { computeFullAnalytics, predictComplaintOutcome } from '../engine/datamining.js';

const router = Router();

// GET /api/health
router.get('/health', async (_req, res) => {
  try {
    const storage = await getStorageInfo();
    res.json({
      ok: true,
      service: 'Pakistan Citizen Portal — Data Mining Backend API',
      timestamp: new Date().toISOString(),
      storage,
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// GET /api/analytics
router.get('/analytics', async (_req, res) => {
  try {
    const { mode, items } = await getAllComplaints();
    const analytics = computeFullAnalytics(items);
    res.json({
      ok: true,
      mode,
      generatedAt: new Date().toISOString(),
      ...analytics,
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// POST /api/predict
router.post('/predict', async (req, res) => {
  try {
    const {
      title = '',
      description = '',
      province = 'Punjab',
      category = null,
      department = null,
      urgency = null,
    } = req.body || {};

    if (!`${title} ${description}`.trim()) {
      return res.status(400).json({
        ok: false,
        error: 'Please enter a complaint title or description for prediction.',
      });
    }

    const { mode, items } = await getAllComplaints();
    const result = predictComplaintOutcome(
      {
        title,
        description,
        province,
        category: category && category !== 'Auto-Detect' ? category : null,
        department: department && department !== 'Auto-Assign' ? department : null,
        urgency: urgency && urgency !== 'Auto-Detect' ? urgency : null,
      },
      items
    );

    return res.json({
      ok: true,
      mode,
      corpusSize: items.length,
      ...result,
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

// POST /api/seed
router.post('/seed', async (req, res) => {
  try {
    const reset = Boolean(req.body?.reset);
    const result = await seedDatabase(reset);
    res.json({
      ok: true,
      ...result,
      message: `Database synced with ${result.totalCount} Pakistan Citizen Portal records (${result.mode}).`,
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

export default router;
