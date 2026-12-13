import pg from 'pg';
import { createClient } from '@supabase/supabase-js';
import { generateSeedComplaints } from '../data/dataset.js';

const { Pool } = pg;

const globalCache = globalThis.__pcpDbCache || {
  pgPool: null,
  pgReady: false,
  supabase: null,
  memoryStore: null,
  lastError: null,
};
globalThis.__pcpDbCache = globalCache;

const CREATE_TABLE_SQL = `
CREATE TABLE IF NOT EXISTS public.complaints (
  id BIGSERIAL PRIMARY KEY,
  tracking_id TEXT NOT NULL UNIQUE,
  citizen_name TEXT NOT NULL,
  cnic TEXT DEFAULT 'Not Provided',
  phone TEXT DEFAULT '',
  email TEXT DEFAULT '',
  province TEXT NOT NULL,
  city TEXT NOT NULL,
  department TEXT NOT NULL,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  urgency TEXT NOT NULL DEFAULT 'Medium',
  status TEXT NOT NULL DEFAULT 'Pending',
  sentiment_score DOUBLE PRECISION DEFAULT -0.2,
  predicted_days DOUBLE PRECISION DEFAULT 7,
  predicted_resolution_prob DOUBLE PRECISION DEFAULT 75,
  resolution_days INTEGER,
  satisfaction_rating INTEGER,
  officer_remarks TEXT DEFAULT '',
  ai_confidence DOUBLE PRECISION DEFAULT 80,
  ai_keywords TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  resolved_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_complaints_province ON public.complaints (province);
CREATE INDEX IF NOT EXISTS idx_complaints_category ON public.complaints (category);
CREATE INDEX IF NOT EXISTS idx_complaints_status ON public.complaints (status);
CREATE INDEX IF NOT EXISTS idx_complaints_created_at ON public.complaints (created_at DESC);
`;

function ensureMemoryStore() {
  if (!globalCache.memoryStore) {
    globalCache.memoryStore = generateSeedComplaints(140);
  }
  return globalCache.memoryStore;
}

export function isPgConfigured() {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 15);
}

function resolveSupabaseEnv() {
  const url = (process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
  const key = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_KEY ||
    process.env.SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    ''
  ).trim();
  return { url, key };
}

export function isSupabaseClientConfigured() {
  const { url, key } = resolveSupabaseEnv();
  return Boolean(url && key && url.startsWith('http'));
}

function getSupabaseClient() {
  if (!isSupabaseClientConfigured()) return null;
  if (!globalCache.supabase) {
    const { url, key } = resolveSupabaseEnv();
    globalCache.supabase = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return globalCache.supabase;
}

async function getPgPool() {
  if (!isPgConfigured()) return null;
  if (!globalCache.pgPool) {
    globalCache.pgPool = new Pool({
      connectionString: process.env.DATABASE_URL.trim(),
      ssl: { rejectUnauthorized: false },
      max: 5,
      connectionTimeoutMillis: 8000,
    });
  }
  if (!globalCache.pgReady) {
    await globalCache.pgPool.query(CREATE_TABLE_SQL);
    globalCache.pgReady = true;
    globalCache.lastError = null;
  }
  return globalCache.pgPool;
}

function rowToComplaint(row) {
  if (!row) return null;
  return {
    id: row.id != null ? String(row.id) : row.tracking_id || row.trackingId,
    trackingId: row.tracking_id ?? row.trackingId,
    citizenName: row.citizen_name ?? row.citizenName,
    cnic: row.cnic ?? '',
    phone: row.phone ?? '',
    email: row.email ?? '',
    province: row.province,
    city: row.city,
    department: row.department,
    category: row.category,
    title: row.title,
    description: row.description,
    urgency: row.urgency,
    status: row.status,
    sentimentScore: Number(row.sentiment_score ?? row.sentimentScore ?? -0.2),
    predictedDays: Number(row.predicted_days ?? row.predictedDays ?? 7),
    predictedResolutionProb: Number(row.predicted_resolution_prob ?? row.predictedResolutionProb ?? 75),
    resolutionDays: row.resolution_days ?? row.resolutionDays ?? null,
    satisfactionRating: row.satisfaction_rating ?? row.satisfactionRating ?? null,
    officerRemarks: row.officer_remarks ?? row.officerRemarks ?? '',
    aiConfidence: Number(row.ai_confidence ?? row.aiConfidence ?? 80),
    aiKeywords: Array.isArray(row.ai_keywords ?? row.aiKeywords) ? (row.ai_keywords ?? row.aiKeywords) : [],
    createdAt: new Date(row.created_at ?? row.createdAt ?? Date.now()).toISOString(),
    resolvedAt: (row.resolved_at ?? row.resolvedAt) ? new Date(row.resolved_at ?? row.resolvedAt).toISOString() : null,
  };
}

function complaintToRow(c) {
  return {
    tracking_id: c.trackingId,
    citizen_name: c.citizenName,
    cnic: c.cnic || 'Not Provided',
    phone: c.phone || '',
    email: c.email || '',
    province: c.province,
    city: c.city,
    department: c.department,
    category: c.category,
    title: c.title,
    description: c.description,
    urgency: c.urgency || 'Medium',
    status: c.status || 'Pending',
    sentiment_score: c.sentimentScore ?? -0.2,
    predicted_days: c.predictedDays ?? 7,
    predicted_resolution_prob: c.predictedResolutionProb ?? 75,
    resolution_days: c.resolutionDays ?? null,
    satisfaction_rating: c.satisfactionRating ?? null,
    officer_remarks: c.officerRemarks || '',
    ai_confidence: c.aiConfidence ?? 80,
    ai_keywords: c.aiKeywords || [],
    created_at: c.createdAt || new Date().toISOString(),
    resolved_at: c.resolvedAt || null,
  };
}

async function insertManyPg(pool, records) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const sql = `
      INSERT INTO public.complaints (
        tracking_id, citizen_name, cnic, phone, email, province, city, department, category,
        title, description, urgency, status, sentiment_score, predicted_days,
        predicted_resolution_prob, resolution_days, satisfaction_rating, officer_remarks,
        ai_confidence, ai_keywords, created_at, resolved_at
      ) VALUES (
        $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23
      ) ON CONFLICT (tracking_id) DO NOTHING
    `;
    for (const c of records) {
      const r = complaintToRow(c);
      await client.query(sql, [
        r.tracking_id, r.citizen_name, r.cnic, r.phone, r.email, r.province, r.city,
        r.department, r.category, r.title, r.description, r.urgency, r.status,
        r.sentiment_score, r.predicted_days, r.predicted_resolution_prob, r.resolution_days,
        r.satisfaction_rating, r.officer_remarks, r.ai_confidence, r.ai_keywords,
        r.created_at, r.resolved_at,
      ]);
    }
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export async function getStorageInfo() {
  if (isPgConfigured()) {
    try {
      const pool = await getPgPool();
      const { rows } = await pool.query('SELECT COUNT(*)::int AS cnt FROM public.complaints');
      return {
        mode: 'supabase',
        driver: 'postgres',
        connected: true,
        count: rows[0]?.cnt ?? 0,
        message: `Connected to Supabase PostgreSQL (${rows[0]?.cnt ?? 0} complaints stored).`,
      };
    } catch (err) {
      globalCache.pgReady = false;
      return {
        mode: 'demo-fallback',
        connected: false,
        error: err.message,
        message: `Supabase PostgreSQL connection failed (${err.message}); temporarily serving seeded demo data.`,
      };
    }
  }

  if (isSupabaseClientConfigured()) {
    try {
      const sb = getSupabaseClient();
      const { count, error } = await sb
        .from('complaints')
        .select('id', { count: 'exact' })
        .limit(1);
      if (error) throw error;
      return {
        mode: 'supabase',
        driver: 'supabase-js',
        connected: true,
        count: count ?? 0,
        message: `Connected to Supabase (${count ?? 0} complaints stored).`,
      };
    } catch (err) {
      return {
        mode: 'demo-fallback',
        connected: false,
        error: err.message,
        message: `Supabase table missing or unreachable (${err.message}). Run backend/supabase/schema.sql in Supabase SQL Editor.`,
      };
    }
  }

  return {
    mode: 'demo-memory',
    connected: false,
    message:
      'Running with 140 seeded Pakistan Citizen Portal records (add DATABASE_URL or SUPABASE_URL + SUPABASE_KEY in backend/.env to connect Supabase).',
  };
}

export async function getAllComplaints() {
  if (isPgConfigured()) {
    try {
      const pool = await getPgPool();
      const cntRes = await pool.query('SELECT COUNT(*)::int AS cnt FROM public.complaints');
      if ((cntRes.rows[0]?.cnt ?? 0) === 0) {
        await insertManyPg(pool, generateSeedComplaints(140));
      }
      const { rows } = await pool.query('SELECT * FROM public.complaints ORDER BY created_at DESC');
      return { mode: 'supabase', items: rows.map(rowToComplaint) };
    } catch (err) {
      console.error('[PCP DB] Supabase Postgres read fallback:', err.message);
    }
  }

  if (isSupabaseClientConfigured()) {
    try {
      const sb = getSupabaseClient();
      const { count, error: cntErr } = await sb
        .from('complaints')
        .select('*', { count: 'exact', head: true });
      if (cntErr) throw cntErr;
      if ((count ?? 0) === 0) {
        const seedRows = generateSeedComplaints(140).map(complaintToRow);
        await sb.from('complaints').upsert(seedRows, { onConflict: 'tracking_id' });
      }
      const { data, error } = await sb
        .from('complaints')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return { mode: 'supabase', items: (data || []).map(rowToComplaint) };
    } catch (err) {
      console.error('[PCP DB] Supabase API read fallback:', err.message);
    }
  }

  return { mode: 'demo-memory', items: ensureMemoryStore().map(rowToComplaint) };
}

export async function findComplaintByIdOrTracking(idOrTracking) {
  const clean = String(idOrTracking || '').trim();
  if (!clean) return null;

  if (isPgConfigured()) {
    try {
      const pool = await getPgPool();
      const { rows } = await pool.query(
        'SELECT * FROM public.complaints WHERE LOWER(tracking_id) = LOWER($1) OR id::text = $1 LIMIT 1',
        [clean]
      );
      return rows[0] ? rowToComplaint(rows[0]) : null;
    } catch (err) {
      console.error('[PCP DB] Supabase Postgres find fallback:', err.message);
    }
  }

  if (isSupabaseClientConfigured()) {
    try {
      const sb = getSupabaseClient();
      const { data, error } = await sb
        .from('complaints')
        .select('*')
        .ilike('tracking_id', clean)
        .limit(1);
      if (error) throw error;
      return data?.[0] ? rowToComplaint(data[0]) : null;
    } catch (err) {
      console.error('[PCP DB] Supabase API find fallback:', err.message);
    }
  }

  const found = ensureMemoryStore().find(
    (c) => c.trackingId.toLowerCase() === clean.toLowerCase() || String(c.id) === clean
  );
  return found ? rowToComplaint(found) : null;
}

export async function createComplaintRecord(record) {
  const row = complaintToRow(record);

  if (isPgConfigured()) {
    try {
      const pool = await getPgPool();
      const { rows } = await pool.query(
        `INSERT INTO public.complaints (
          tracking_id, citizen_name, cnic, phone, email, province, city, department, category,
          title, description, urgency, status, sentiment_score, predicted_days,
          predicted_resolution_prob, resolution_days, satisfaction_rating, officer_remarks,
          ai_confidence, ai_keywords, created_at, resolved_at
        ) VALUES (
          $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23
        ) RETURNING *`,
        [
          row.tracking_id, row.citizen_name, row.cnic, row.phone, row.email, row.province,
          row.city, row.department, row.category, row.title, row.description, row.urgency,
          row.status, row.sentiment_score, row.predicted_days, row.predicted_resolution_prob,
          row.resolution_days, row.satisfaction_rating, row.officer_remarks, row.ai_confidence,
          row.ai_keywords, row.created_at, row.resolved_at,
        ]
      );
      return { mode: 'supabase', item: rowToComplaint(rows[0]) };
    } catch (err) {
      console.error('[PCP DB] Supabase Postgres create fallback:', err.message);
    }
  }

  if (isSupabaseClientConfigured()) {
    try {
      const sb = getSupabaseClient();
      const { data, error } = await sb.from('complaints').insert(row).select().single();
      if (error) throw error;
      return { mode: 'supabase', item: rowToComplaint(data) };
    } catch (err) {
      console.error('[PCP DB] Supabase API create fallback:', err.message);
    }
  }

  const store = ensureMemoryStore();
  const item = rowToComplaint({ ...record, createdAt: new Date().toISOString() });
  store.unshift(item);
  return { mode: 'demo-memory', item };
}

export async function updateComplaintRecord(idOrTracking, updates) {
  const clean = String(idOrTracking || '').trim();
  const colMap = {
    status: 'status',
    officerRemarks: 'officer_remarks',
    urgency: 'urgency',
    department: 'department',
    resolutionDays: 'resolution_days',
    satisfactionRating: 'satisfaction_rating',
    resolvedAt: 'resolved_at',
  };

  if (isPgConfigured()) {
    try {
      const pool = await getPgPool();
      const setClauses = ['updated_at = NOW()'];
      const vals = [];
      for (const [k, v] of Object.entries(updates)) {
        if (colMap[k]) {
          vals.push(v);
          setClauses.push(`${colMap[k]} = $${vals.length}`);
        }
      }
      vals.push(clean);
      const { rows } = await pool.query(
        `UPDATE public.complaints SET ${setClauses.join(', ')}
         WHERE LOWER(tracking_id) = LOWER($${vals.length}) OR id::text = $${vals.length}
         RETURNING *`,
        vals
      );
      return rows[0] ? { mode: 'supabase', item: rowToComplaint(rows[0]) } : null;
    } catch (err) {
      console.error('[PCP DB] Supabase Postgres update fallback:', err.message);
    }
  }

  if (isSupabaseClientConfigured()) {
    try {
      const sb = getSupabaseClient();
      const payload = { updated_at: new Date().toISOString() };
      for (const [k, v] of Object.entries(updates)) {
        if (colMap[k]) payload[colMap[k]] = v;
      }
      const { data, error } = await sb
        .from('complaints')
        .update(payload)
        .ilike('tracking_id', clean)
        .select()
        .single();
      if (error) throw error;
      return data ? { mode: 'supabase', item: rowToComplaint(data) } : null;
    } catch (err) {
      console.error('[PCP DB] Supabase API update fallback:', err.message);
    }
  }

  const store = ensureMemoryStore();
  const idx = store.findIndex((c) => c.trackingId.toLowerCase() === clean.toLowerCase());
  if (idx === -1) return null;
  store[idx] = { ...store[idx], ...updates };
  return { mode: 'demo-memory', item: rowToComplaint(store[idx]) };
}

export async function deleteComplaintRecord(idOrTracking) {
  const clean = String(idOrTracking || '').trim();

  if (isPgConfigured()) {
    try {
      const pool = await getPgPool();
      const res = await pool.query(
        'DELETE FROM public.complaints WHERE LOWER(tracking_id) = LOWER($1) OR id::text = $1',
        [clean]
      );
      return res.rowCount > 0;
    } catch (err) {
      console.error('[PCP DB] Supabase Postgres delete fallback:', err.message);
    }
  }

  if (isSupabaseClientConfigured()) {
    try {
      const sb = getSupabaseClient();
      const { error } = await sb.from('complaints').delete().ilike('tracking_id', clean);
      if (error) throw error;
      return true;
    } catch (err) {
      console.error('[PCP DB] Supabase API delete fallback:', err.message);
    }
  }

  const store = ensureMemoryStore();
  const idx = store.findIndex((c) => c.trackingId.toLowerCase() === clean.toLowerCase());
  if (idx === -1) return false;
  store.splice(idx, 1);
  return true;
}

export async function seedDatabase(forceReset = false) {
  const seed = generateSeedComplaints(140);

  if (isPgConfigured()) {
    const pool = await getPgPool();
    if (forceReset) {
      await pool.query('TRUNCATE TABLE public.complaints RESTART IDENTITY');
    }
    await insertManyPg(pool, seed);
    const { rows } = await pool.query('SELECT COUNT(*)::int AS cnt FROM public.complaints');
    return { mode: 'supabase', seeded: seed.length, totalCount: rows[0]?.cnt ?? seed.length };
  }

  if (isSupabaseClientConfigured()) {
    const sb = getSupabaseClient();
    if (forceReset) {
      await sb.from('complaints').delete().neq('tracking_id', '');
    }
    const seedRows = seed.map(complaintToRow);
    const { error } = await sb.from('complaints').upsert(seedRows, { onConflict: 'tracking_id' });
    if (error) throw error;
    const { count } = await sb.from('complaints').select('*', { count: 'exact', head: true });
    return { mode: 'supabase', seeded: seed.length, totalCount: count ?? seed.length };
  }

  globalCache.memoryStore = seed;
  return { mode: 'demo-memory', seeded: seed.length, totalCount: seed.length };
}
