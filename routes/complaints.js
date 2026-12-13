import { Router } from 'express';
import {
  createComplaintRecord,
  deleteComplaintRecord,
  findComplaintByIdOrTracking,
  getAllComplaints,
  updateComplaintRecord,
} from '../config/db.js';
import { predictComplaintOutcome } from '../engine/datamining.js';

const router = Router();

// GET /api/complaints
router.get('/', async (req, res) => {
  try {
    const q = req.query || {};
    const { mode, items } = await getAllComplaints();
    let filtered = items;

    if (q.province && q.province !== 'All') {
      filtered = filtered.filter((c) => c.province === q.province);
    }
    if (q.category && q.category !== 'All') {
      filtered = filtered.filter((c) => c.category === q.category);
    }
    if (q.status && q.status !== 'All') {
      filtered = filtered.filter((c) => c.status === q.status);
    }
    if (q.urgency && q.urgency !== 'All') {
      filtered = filtered.filter((c) => c.urgency === q.urgency);
    }
    if (q.search && String(q.search).trim()) {
      const term = String(q.search).trim().toLowerCase();
      filtered = filtered.filter(
        (c) =>
          c.trackingId.toLowerCase().includes(term) ||
          c.title.toLowerCase().includes(term) ||
          c.description.toLowerCase().includes(term) ||
          c.city.toLowerCase().includes(term) ||
          c.department.toLowerCase().includes(term) ||
          c.citizenName.toLowerCase().includes(term)
      );
    }

    const limit = Math.min(500, Math.max(1, Number(q.limit) || 200));
    res.json({
      ok: true,
      mode,
      total: filtered.length,
      complaints: filtered.slice(0, limit),
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// POST /api/complaints
router.post('/', async (req, res) => {
  try {
    const {
      citizenName,
      cnic,
      phone,
      email,
      province,
      city,
      department,
      category,
      title,
      description,
      urgency,
    } = req.body || {};

    if (!citizenName || !province || !city || !title || !description) {
      return res.status(400).json({
        ok: false,
        error: 'Please provide citizenName, province, city, title, and description.',
      });
    }

    const { items: existing } = await getAllComplaints();
    const mlAnalysis = predictComplaintOutcome(
      {
        title,
        description,
        province,
        category: category && category !== 'Auto-Detect' ? category : null,
        department: department && department !== 'Auto-Assign' ? department : null,
        urgency: urgency && urgency !== 'Auto-Detect' ? urgency : null,
      },
      existing
    );

    const randSuffix = Math.floor(2000 + Math.random() * 7999);
    const trackingId = `PCP-2026-${randSuffix}`;

    const record = {
      trackingId,
      citizenName: String(citizenName).trim(),
      cnic: cnic ? String(cnic).trim() : 'Not Provided',
      phone: phone ? String(phone).trim() : '',
      email: email ? String(email).trim() : '',
      province,
      city: String(city).trim(),
      category: mlAnalysis.prediction.effectiveCategory,
      department: mlAnalysis.prediction.effectiveDepartment,
      title: String(title).trim(),
      description: String(description).trim(),
      urgency: mlAnalysis.sentiment.urgency,
      status: 'Pending',
      sentimentScore: mlAnalysis.sentiment.sentimentScore,
      predictedDays: mlAnalysis.prediction.estimatedDays,
      predictedResolutionProb: mlAnalysis.prediction.resolutionProbability,
      resolutionDays: null,
      satisfactionRating: null,
      officerRemarks: `Auto-classified via Naive Bayes (${mlAnalysis.classification.confidence}% confidence) and routed to ${mlAnalysis.prediction.effectiveDepartment}. Estimated resolution: ${mlAnalysis.prediction.estimatedDays} days.`,
      aiConfidence: mlAnalysis.classification.confidence,
      aiKeywords: mlAnalysis.nlp.tfidfTopTerms.slice(0, 6).map((t) => t.term),
      resolvedAt: null,
    };

    const { mode, item } = await createComplaintRecord(record);
    return res.status(201).json({
      ok: true,
      mode,
      complaint: item,
      analysis: mlAnalysis,
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

// GET /api/complaints/:id
router.get('/:id', async (req, res) => {
  try {
    const id = decodeURIComponent(req.params.id || '').trim();
    const complaint = await findComplaintByIdOrTracking(id);
    if (!complaint) {
      return res.status(404).json({
        ok: false,
        error: `No complaint found matching "${id}". Try a tracking ID like PCP-2026-1001.`,
      });
    }

    const { items } = await getAllComplaints();
    const others = items.filter((c) => c.trackingId !== complaint.trackingId);
    const analysis = predictComplaintOutcome(
      {
        title: complaint.title,
        description: complaint.description,
        province: complaint.province,
        category: complaint.category,
        department: complaint.department,
        urgency: complaint.urgency,
      },
      others.length > 5 ? others : items
    );

    return res.json({ ok: true, complaint, analysis });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

// PATCH /api/complaints/:id
router.patch('/:id', async (req, res) => {
  try {
    const id = decodeURIComponent(req.params.id || '').trim();
    const existing = await findComplaintByIdOrTracking(id);
    if (!existing) {
      return res.status(404).json({ ok: false, error: 'Complaint not found.' });
    }

    const body = req.body || {};
    const updates = {};

    if (body.status && ['Pending', 'In Progress', 'Resolved', 'Escalated'].includes(body.status)) {
      updates.status = body.status;
      if (body.status === 'Resolved') {
        updates.resolvedAt = new Date().toISOString();
        const createdMs = new Date(existing.createdAt).getTime();
        const elapsed = Math.max(1, Math.round((Date.now() - createdMs) / (24 * 3600 * 1000)));
        updates.resolutionDays =
          body.resolutionDays != null && !Number.isNaN(Number(body.resolutionDays))
            ? Math.max(1, Number(body.resolutionDays))
            : existing.resolutionDays || elapsed;
      }
    }
    if (typeof body.officerRemarks === 'string') {
      updates.officerRemarks = body.officerRemarks.trim();
    }
    if (body.urgency && ['Critical', 'High', 'Medium', 'Low'].includes(body.urgency)) {
      updates.urgency = body.urgency;
    }
    if (body.department && typeof body.department === 'string') {
      updates.department = body.department.trim();
    }
    if (body.satisfactionRating != null) {
      const rating = Number(body.satisfactionRating);
      if (rating >= 1 && rating <= 5) {
        updates.satisfactionRating = rating;
      }
    }

    const result = await updateComplaintRecord(id, updates);
    if (!result) {
      return res.status(404).json({ ok: false, error: 'Complaint could not be updated.' });
    }
    return res.json({ ok: true, mode: result.mode, complaint: result.item });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

// DELETE /api/complaints/:id
router.delete('/:id', async (req, res) => {
  try {
    const id = decodeURIComponent(req.params.id || '').trim();
    const ok = await deleteComplaintRecord(id);
    if (!ok) {
      return res.status(404).json({ ok: false, error: 'Complaint not found.' });
    }
    return res.json({ ok: true, deleted: id });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

export default router;
