// Real Data Mining & Predictive Analytics Engine for Pakistan Citizen Portal
// Implements: NLP Preprocessing (EN + Roman Urdu), TF-IDF, Multinomial Naive Bayes,
// Cosine-Similarity K-NN, Feature Regression, K-Means Clustering, Apriori Association Rules,
// and Stratified 80/20 Train-Test Model Evaluation.

import { CATEGORIES, CATEGORY_DEPARTMENTS, PROVINCES } from '../data/dataset.js';

const STOPWORDS = new Set([
  // English stopwords
  'a', 'an', 'the', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by',
  'from', 'is', 'am', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had',
  'do', 'does', 'did', 'will', 'would', 'should', 'could', 'can', 'may', 'might', 'must',
  'this', 'that', 'these', 'those', 'it', 'its', 'they', 'them', 'their', 'we', 'our', 'us',
  'you', 'your', 'i', 'me', 'my', 'he', 'she', 'his', 'her', 'as', 'if', 'then', 'than',
  'so', 'very', 'just', 'not', 'no', 'nor', 'into', 'out', 'up', 'down', 'over', 'under',
  'again', 'further', 'once', 'here', 'there', 'when', 'where', 'why', 'how', 'all', 'any',
  'both', 'each', 'few', 'more', 'most', 'other', 'some', 'such', 'only', 'own', 'same',
  'too', 'about', 'after', 'before', 'between', 'during', 'through', 'above', 'below',
  'location', 'department', 'please', 'kindly', 'requesting', 'last', 'since', 'every',
  // Roman Urdu stopwords
  'hai', 'hain', 'tha', 'thi', 'the', 'ka', 'ki', 'ke', 'ko', 'se', 'mein', 'me', 'par',
  'pe', 'aur', 'ya', 'lekin', 'magar', 'bhi', 'hi', 'ho', 'hota', 'hoti', 'raha', 'rahi',
  'rahe', 'gaya', 'gayi', 'gaye', 'kar', 'karna', 'karein', 'karwaye', 'nahi', 'na', 'koi',
  'kuch', 'bohat', 'bahut', 'zyada', 'hamare', 'hamara', 'hum', 'ap', 'aap', 'ye', 'yeh',
  'wo', 'woh', 'is', 'us', 'ab', 'din', 'se', 'waqt', 'baja', 'walay', 'wala', 'ke',
]);

const ROMAN_URDU_MARKERS = new Set([
  'bijli', 'paani', 'pani', 'sadak', 'sarak', 'gali', 'mohalla', 'ilaqay', 'ilaqe',
  'hamare', 'nahi', 'bohat', 'pareshani', 'naali', 'gutter', 'choolha', 'meherbani',
  'thana', 'chori', 'gaddhay', 'barish', 'jal', 'band', 'toot', 'khara', 'subah', 'raat',
]);

// Domain keyword priors to strengthen Naive Bayes on short or Roman Urdu queries
const DOMAIN_LEXICON = {
  'Electricity & Power': [
    'electricity', 'power', 'transformer', 'lesco', 'wapda', 'iesco', 'pesco', 'mepco',
    'qesco', 'kelectric', 'feeder', 'voltage', 'load', 'shedding', 'blackout', 'meter',
    'overbilling', 'units', 'wire', 'wires', 'lineman', 'pole', 'electrocution', 'bijli',
    'current', 'cable', 'bill', 'spark',
  ],
  'Water & Sanitation': [
    'water', 'sewage', 'sewerage', 'pipeline', 'wasa', 'kwsb', 'wssp', 'gutter', 'manhole',
    'drain', 'drainage', 'sanitation', 'garbage', 'waste', 'contaminated', 'muddy', 'tap',
    'tanker', 'tube', 'well', 'motor', 'paani', 'pani', 'naali', 'safai', 'drinking', 'odor',
  ],
  'Gas & Energy': [
    'gas', 'sngpl', 'ssgc', 'sui', 'pressure', 'compressor', 'cylinder', 'cooking', 'cook',
    'stove', 'choolha', 'leakage', 'valve', 'winter', 'slab', 'pipeline', 'burner', 'flame',
  ],
  'NADRA & Identity': [
    'nadra', 'cnic', 'nic', 'smart', 'card', 'passport', 'biometric', 'fingerprint', 'bform',
    'frc', 'verification', 'renewal', 'token', 'counter', 'identity', 'spelling', 'immigration',
    'lamination', 'family', 'certificate',
  ],
  'Roads & Municipal': [
    'road', 'roads', 'pothole', 'potholes', 'highway', 'nha', 'municipal', 'street',
    'streetlight', 'streetlights', 'encroachment', 'footpath', 'bridge', 'guardrail',
    'carpeting', 'carpeted', 'underpass', 'lda', 'cda', 'kmc', 'sadak', 'sarak', 'gaddhay',
    'bazar', 'traffic', 'drain',
  ],
  'Healthcare & Hospitals': [
    'hospital', 'doctor', 'doctors', 'medicine', 'medicines', 'insulin', 'pharmacy', 'health',
    'dhq', 'clinic', 'trauma', 'ward', 'patient', 'patients', 'sehat', 'insaf', 'sahulat',
    'surgery', 'xray', 'ultrasound', 'dengue', 'fumigation', 'spray', 'fever', 'ambulance',
    'medical', 'emergency',
  ],
  'Law & Police': [
    'police', 'fir', 'thana', 'stolen', 'theft', 'robbery', 'cctv', 'crime', 'cybercrime',
    'fraud', 'scam', 'harassment', 'warden', 'signal', 'patrol', 'noise', 'corruption',
    'bribe', 'character', 'security', 'chori', 'arrest', 'investigation',
  ],
  'Education & Telecom': [
    'school', 'college', 'university', 'education', 'hec', 'bise', 'degree', 'attestation',
    'result', 'marksheet', 'exam', 'teacher', 'students', 'internet', 'fiber', 'broadband',
    'ptcl', 'pta', 'telecom', 'mobile', 'cellular', 'sim', 'network', 'balance', 'signal',
  ],
};

const CRITICAL_TERMS = new Set([
  'exploded', 'blast', 'electrocution', 'spark', 'fire', 'explosion', 'contaminated',
  'poison', 'sewage', 'dying', 'death', 'accident', 'accidents', 'collapsed', 'emergency',
  'trauma', 'fraud', 'scam', 'stolen', 'blackout', 'insulin', 'absent', 'dengue', 'leakage',
  'jal', 'khatra', 'urgent', 'life', 'dangerous', '48-hour', 'missing', 'flooded',
]);

const HIGH_URGENCY_TERMS = new Set([
  'weeks', 'week', 'days', 'overbilling', 'inflated', 'tripled', 'broken', 'burst',
  'blocked', 'overflowing', 'delayed', 'rejected', 'unannounced', 'shedding', 'zero',
  'pressure', 'shortage', 'fir', 'potholes', 'band', 'toot', 'pareshani', 'sakht', 'harassment',
  'corrupt', 'bribe', 'unresponsive', 'heatwave',
]);

const NEGATIVE_LEXICON = new Set([
  'broken', 'burnt', 'exploded', 'faulty', 'wrong', 'unannounced', 'severe', 'dangerous',
  'delay', 'delayed', 'foul', 'muddy', 'contaminated', 'infections', 'expensive', 'blocked',
  'overflowing', 'stagnant', 'hazard', 'unbearable', 'odor', 'zero', 'leakage', 'fire',
  'inflated', 'penalty', 'offline', 'misspelled', 'stuck', 'failed', 'potholes', 'injured',
  'illegal', 'dead', 'collapsed', 'shortage', 'absent', 'refused', 'stolen', 'fraud', 'scam',
  'gridlock', 'outages', 'unresponsive', 'unauthorized', 'band', 'jal', 'toot', 'pareshani',
  'gaddhay', 'khatam', 'complaint', 'issue', 'problem', 'worst', 'pathetic', 'corrupt',
]);

const POSITIVE_LEXICON = new Set([
  'resolved', 'fixed', 'good', 'appreciate', 'thank', 'helpful', 'clean', 'fast', 'improved',
  'restored', 'working', 'repaired', 'verified', 'prompt',
]);

function stemToken(word) {
  if (word.length <= 4) return word;
  if (word.endsWith('ies') && word.length > 5) return word.slice(0, -3) + 'y';
  if (word.endsWith('ing') && word.length > 6) return word.slice(0, -3);
  if (word.endsWith('ed') && word.length > 5) return word.slice(0, -2);
  if (word.endsWith('es') && word.length > 5 && !word.endsWith('ses')) return word.slice(0, -2);
  if (word.endsWith('s') && word.length > 4 && !word.endsWith('ss')) return word.slice(0, -1);
  return word;
}

export function preprocessText(text = '') {
  const normalized = String(text)
    .toLowerCase()
    .replace(/k-electric/g, 'kelectric')
    .replace(/b-form/g, 'bform')
    .replace(/x-ray/g, 'xray')
    .replace(/[^a-z0-9\s]/g, ' ');

  const rawTokens = normalized.split(/\s+/).filter((t) => t.length >= 2);
  const removedStopwords = [];
  const cleanTokens = [];
  let romanUrduHits = 0;

  for (const tok of rawTokens) {
    if (ROMAN_URDU_MARKERS.has(tok)) romanUrduHits++;
    if (STOPWORDS.has(tok) || /^\d+$/.test(tok)) {
      removedStopwords.push(tok);
    } else {
      cleanTokens.push(tok);
    }
  }

  const stemmedTokens = cleanTokens.map(stemToken);
  const languageDetected =
    romanUrduHits >= 2 ? 'Roman Urdu / Bilingual' : romanUrduHits === 1 ? 'English + Urdu Terms' : 'English';

  return {
    rawTokens,
    cleanTokens,
    stemmedTokens,
    removedStopwords: [...new Set(removedStopwords)].slice(0, 12),
    languageDetected,
  };
}

// ============================================================================
// 1. TF-IDF Vectorizer & Cosine Similarity
// ============================================================================
export function buildTfIdfModel(complaints) {
  const docCount = complaints.length || 1;
  const docFreq = new Map();
  const docTokensList = [];

  for (const c of complaints) {
    const { stemmedTokens } = preprocessText(`${c.title || ''} ${c.description || ''}`);
    docTokensList.push(stemmedTokens);
    const unique = new Set(stemmedTokens);
    for (const term of unique) {
      docFreq.set(term, (docFreq.get(term) || 0) + 1);
    }
  }

  const idf = new Map();
  for (const [term, df] of docFreq.entries()) {
    idf.set(term, Math.log((docCount + 1) / (df + 1)) + 1);
  }

  const vectorize = (text) => {
    const { stemmedTokens, cleanTokens } = preprocessText(text);
    const tf = new Map();
    const origMap = new Map();
    for (let i = 0; i < stemmedTokens.length; i++) {
      const s = stemmedTokens[i];
      tf.set(s, (tf.get(s) || 0) + 1);
      if (!origMap.has(s)) origMap.set(s, cleanTokens[i]);
    }
    const total = stemmedTokens.length || 1;
    const vec = new Map();
    let normSq = 0;
    for (const [term, count] of tf.entries()) {
      const weight = (count / total) * (idf.get(term) || Math.log(docCount + 1) + 1);
      vec.set(term, weight);
      normSq += weight * weight;
    }
    const norm = Math.sqrt(normSq) || 1;
    for (const [term, w] of vec.entries()) {
      vec.set(term, w / norm);
    }
    const topTerms = [...vec.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([term, weight]) => ({
        term: origMap.get(term) || term,
        weight: Number(weight.toFixed(3)),
      }));
    return { vec, topTerms };
  };

  const docVectors = complaints.map((c) => vectorize(`${c.title || ''} ${c.description || ''}`).vec);

  return { idf, vectorize, docVectors };
}

function cosineSimilarity(vecA, vecB) {
  if (!vecA.size || !vecB.size) return 0;
  let dot = 0;
  const [smaller, larger] = vecA.size <= vecB.size ? [vecA, vecB] : [vecB, vecA];
  for (const [term, val] of smaller.entries()) {
    const other = larger.get(term);
    if (other) dot += val * other;
  }
  return dot; // Already L2-normalized
}

// ============================================================================
// 2. Multinomial Naive Bayes Classifier (Supervised Text Mining)
// ============================================================================
export function trainNaiveBayes(complaints) {
  const classDocCounts = {};
  const classTokenCounts = {};
  const classWordFreq = {};
  const vocab = new Set();

  for (const cat of CATEGORIES) {
    classDocCounts[cat] = 0;
    classTokenCounts[cat] = 0;
    classWordFreq[cat] = new Map();
    // Seed weak domain priors (weight = 2) so rare/Roman Urdu phrases generalize cleanly
    for (const kw of DOMAIN_LEXICON[cat] || []) {
      const stem = stemToken(kw);
      vocab.add(stem);
      classWordFreq[cat].set(stem, (classWordFreq[cat].get(stem) || 0) + 2);
      classTokenCounts[cat] += 2;
    }
  }

  for (const c of complaints) {
    if (!classWordFreq[c.category]) continue;
    classDocCounts[c.category]++;
    const { stemmedTokens } = preprocessText(`${c.title || ''} ${c.description || ''}`);
    for (const tok of stemmedTokens) {
      vocab.add(tok);
      classWordFreq[c.category].set(tok, (classWordFreq[c.category].get(tok) || 0) + 1);
      classTokenCounts[c.category]++;
    }
  }

  const totalDocs = Object.values(classDocCounts).reduce((a, b) => a + b, 0) || 1;
  const vocabSize = vocab.size || 1;

  const predict = (text, province = '') => {
    const { stemmedTokens, cleanTokens } = preprocessText(text);
    const alpha = 1.0; // Laplace smoothing
    const logScores = {};
    const termEvidence = {};

    for (const cat of CATEGORIES) {
      const prior = Math.log((classDocCounts[cat] + 1) / (totalDocs + CATEGORIES.length));
      let score = prior;
      const contributions = [];

      for (let i = 0; i < stemmedTokens.length; i++) {
        const tok = stemmedTokens[i];
        const freq = classWordFreq[cat].get(tok) || 0;
        const logLikelihood = Math.log((freq + alpha) / (classTokenCounts[cat] + alpha * vocabSize));
        score += logLikelihood;
        if (freq > 0) {
          contributions.push({ term: cleanTokens[i], freq });
        }
      }
      logScores[cat] = score;
      termEvidence[cat] = contributions;
    }

    // Softmax over log-posteriors (with temperature scaling for readable calibration)
    const maxLog = Math.max(...Object.values(logScores));
    const temp = stemmedTokens.length > 10 ? 1.8 : 1.15;
    let sumExp = 0;
    const rawProbs = {};
    for (const cat of CATEGORIES) {
      const e = Math.exp((logScores[cat] - maxLog) / temp);
      rawProbs[cat] = e;
      sumExp += e;
    }

    const probabilities = CATEGORIES.map((cat) => ({
      category: cat,
      probability: Number(((rawProbs[cat] / sumExp) * 100).toFixed(1)),
    })).sort((a, b) => b.probability - a.probability);

    const top = probabilities[0];
    const suggestedDepartment = suggestDepartmentForCategory(top.category, province, text);

    const uniqueTriggers = [];
    const seen = new Set();
    for (const item of termEvidence[top.category].sort((a, b) => b.freq - a.freq)) {
      if (!seen.has(item.term)) {
        seen.add(item.term);
        uniqueTriggers.push(item.term);
      }
    }

    return {
      predictedCategory: top.category,
      suggestedDepartment,
      confidence: top.probability,
      probabilities,
      topTriggerTerms: uniqueTriggers.slice(0, 6),
    };
  };

  return { predict, vocabSize };
}

export function suggestDepartmentForCategory(category, province = '', text = '') {
  const lower = (text || '').toLowerCase();
  if (lower.includes('lesco')) return 'LESCO';
  if (lower.includes('k-electric') || lower.includes('kelectric')) return 'K-Electric';
  if (lower.includes('iesco')) return 'IESCO';
  if (lower.includes('pesco')) return 'PESCO';
  if (lower.includes('mepco')) return 'MEPCO';
  if (lower.includes('qesco')) return 'QESCO';
  if (lower.includes('wapda')) return 'WAPDA';
  if (lower.includes('wasa')) return province === 'Balochistan' ? 'WASA Quetta' : 'WASA Lahore';
  if (lower.includes('kwsb')) return 'KWSB Karachi';
  if (lower.includes('sngpl')) return 'SNGPL (Sui Northern)';
  if (lower.includes('ssgc')) return 'SSGC (Sui Southern)';
  if (lower.includes('nadra')) return 'NADRA Regional Center';
  if (lower.includes('passport')) return 'Passport & Immigration';
  if (lower.includes('sehat')) return 'Sehat Sahulat Program';
  if (lower.includes('hec')) return 'HEC / BISE Board';
  if (lower.includes('pta') || lower.includes('ptcl')) return 'PTA / Telecom Authority';

  if (category === 'Electricity & Power') {
    if (province === 'Sindh') return 'K-Electric';
    if (province === 'Islamabad (ICT)') return 'IESCO';
    if (province === 'Khyber Pakhtunkhwa') return 'PESCO';
    if (province === 'Balochistan') return 'QESCO';
    if (province === 'Punjab') return 'LESCO';
    return 'WAPDA';
  }
  if (category === 'Water & Sanitation') {
    if (province === 'Sindh') return 'KWSB Karachi';
    if (province === 'Islamabad (ICT)') return 'CDA Water';
    if (province === 'Khyber Pakhtunkhwa') return 'WSSP Peshawar';
    if (province === 'Balochistan') return 'WASA Quetta';
    return 'WASA Lahore';
  }
  if (category === 'Gas & Energy') {
    return province === 'Sindh' || province === 'Balochistan'
      ? 'SSGC (Sui Southern)'
      : 'SNGPL (Sui Northern)';
  }
  const list = CATEGORY_DEPARTMENTS[category] || ['Provincial Administration'];
  return list[0];
}

// ============================================================================
// 3. Sentiment & Urgency Scoring
// ============================================================================
export function analyzeSentimentAndUrgency(text = '', manualUrgency = null) {
  const { cleanTokens } = preprocessText(text);
  let neg = 0;
  let pos = 0;
  let critHits = 0;
  let highHits = 0;
  const riskFactors = [];

  for (const tok of cleanTokens) {
    if (NEGATIVE_LEXICON.has(tok)) neg++;
    if (POSITIVE_LEXICON.has(tok)) pos++;
    if (CRITICAL_TERMS.has(tok)) {
      critHits++;
      if (!riskFactors.includes(`Critical signal: "${tok}"`)) {
        riskFactors.push(`Critical signal: "${tok}"`);
      }
    } else if (HIGH_URGENCY_TERMS.has(tok)) {
      highHits++;
      if (riskFactors.length < 4 && !riskFactors.includes(`Urgency signal: "${tok}"`)) {
        riskFactors.push(`Urgency signal: "${tok}"`);
      }
    }
  }

  // Duration mention heuristic (e.g. "3 weeks", "15 days", "2 months")
  if (/\b(\d+)\s*(week|weeks|month|months)\b/i.test(text) || /\b([5-9]|\d{2,})\s*(day|days|din)\b/i.test(text)) {
    highHits += 2;
    riskFactors.push('Prolonged duration reported');
  }

  const totalPolarity = neg + pos;
  const rawSentiment = totalPolarity === 0 ? -0.18 : (pos - neg) / Math.max(3, totalPolarity + 1.5);
  const sentimentScore = Number(Math.max(-0.98, Math.min(0.95, rawSentiment)).toFixed(2));
  const sentimentLabel =
    sentimentScore <= -0.55 ? 'Highly Negative / Distressed' :
    sentimentScore <= -0.22 ? 'Negative / Dissatisfied' :
    sentimentScore < 0.15 ? 'Neutral / Informational' : 'Positive';

  let computedUrgency = 'Low';
  if (critHits >= 1 || (highHits >= 3 && neg >= 3)) computedUrgency = 'Critical';
  else if (highHits >= 1 || neg >= 2) computedUrgency = 'High';
  else if (neg >= 1 || cleanTokens.length >= 8) computedUrgency = 'Medium';

  const urgency = manualUrgency || computedUrgency;
  const urgencyScore = Math.min(
    99,
    Math.max(
      18,
      Math.round(
        (urgency === 'Critical' ? 84 : urgency === 'High' ? 66 : urgency === 'Medium' ? 44 : 24) +
          critHits * 5 +
          highHits * 3
      )
    )
  );

  return {
    sentimentScore,
    sentimentLabel,
    detectedUrgency: computedUrgency,
    urgency,
    urgencyScore,
    riskFactors: riskFactors.slice(0, 4),
  };
}

// ============================================================================
// 4. Hybrid Resolution Prediction (Cosine K-NN + Empirical Regression)
// ============================================================================
export function predictComplaintOutcome(input, complaints, prebuilt = null) {
  const fullText = `${input.title || ''} ${input.description || ''}`.trim();
  const nlp = preprocessText(fullText);
  const tfidf = prebuilt?.tfidf || buildTfIdfModel(complaints);
  const nb = prebuilt?.nb || trainNaiveBayes(complaints);

  const nbResult = nb.predict(fullText, input.province);
  const effectiveCategory = input.category || nbResult.predictedCategory;
  const effectiveProvince = input.province || 'Punjab';
  const effectiveDepartment =
    input.department || suggestDepartmentForCategory(effectiveCategory, effectiveProvince, fullText);
  const sentiment = analyzeSentimentAndUrgency(fullText, input.urgency || null);
  const { vec: queryVec, topTerms } = tfidf.vectorize(fullText);

  // --- Model A: Weighted K-NN (K = 7) over historical cases ---
  const scoredNeighbors = complaints.map((c, idx) => {
    const textSim = cosineSimilarity(queryVec, tfidf.docVectors[idx]);
    const catMatch = c.category === effectiveCategory ? 0.38 : 0;
    const provMatch = c.province === effectiveProvince ? 0.22 : 0;
    const deptMatch = c.department === effectiveDepartment ? 0.15 : 0;
    const urgMatch = c.urgency === sentiment.urgency ? 0.10 : 0;
    const similarity = Math.min(0.99, textSim * 0.55 + catMatch + provMatch + deptMatch + urgMatch);
    return { complaint: c, similarity };
  });

  scoredNeighbors.sort((a, b) => b.similarity - a.similarity);
  const kNeighbors = scoredNeighbors.slice(0, 7);

  let knnDaySum = 0;
  let knnDayW = 0;
  let knnResProbSum = 0;
  let knnProbW = 0;
  let knnSatSum = 0;
  let knnSatW = 0;

  for (const { complaint, similarity } of kNeighbors) {
    const w = Math.max(0.05, similarity * similarity);
    const isResolved = complaint.status === 'Resolved' ? 1 : 0;
    knnResProbSum += isResolved * w;
    knnProbW += w;
    if (complaint.resolutionDays != null) {
      knnDaySum += complaint.resolutionDays * w;
      knnDayW += w;
    } else if (complaint.predictedDays != null) {
      knnDaySum += complaint.predictedDays * w * 0.6;
      knnDayW += w * 0.6;
    }
    if (complaint.satisfactionRating != null) {
      knnSatSum += complaint.satisfactionRating * w;
      knnSatW += w;
    }
  }

  const knnDays = knnDayW > 0 ? knnDaySum / knnDayW : 9.0;
  const knnProb = knnProbW > 0 ? (knnResProbSum / knnProbW) * 100 : 72;

  // --- Model B: Empirical Multivariate Regression over dataset statistics ---
  const resolvedAll = complaints.filter((c) => c.resolutionDays != null);
  const globalMeanDays =
    resolvedAll.reduce((s, c) => s + c.resolutionDays, 0) / (resolvedAll.length || 1) || 9.0;
  const globalResRate =
    (complaints.filter((c) => c.status === 'Resolved').length / (complaints.length || 1)) * 100 || 72;

  const catSubset = complaints.filter((c) => c.category === effectiveCategory);
  const catResolved = catSubset.filter((c) => c.resolutionDays != null);
  const catMeanDays =
    catResolved.length >= 2
      ? catResolved.reduce((s, c) => s + c.resolutionDays, 0) / catResolved.length
      : globalMeanDays;
  const catResRate =
    catSubset.length >= 2
      ? (catSubset.filter((c) => c.status === 'Resolved').length / catSubset.length) * 100
      : globalResRate;

  const provSubset = complaints.filter((c) => c.province === effectiveProvince);
  const provResolved = provSubset.filter((c) => c.resolutionDays != null);
  const provMeanDays =
    provResolved.length >= 2
      ? provResolved.reduce((s, c) => s + c.resolutionDays, 0) / provResolved.length
      : globalMeanDays;
  const provResRate =
    provSubset.length >= 2
      ? (provSubset.filter((c) => c.status === 'Resolved').length / provSubset.length) * 100
      : globalResRate;

  const catEffectDays = catMeanDays - globalMeanDays;
  const provEffectDays = (provMeanDays - globalMeanDays) * 0.75;
  const urgencyEffectDays =
    sentiment.urgency === 'Critical' ? -1.4 :
    sentiment.urgency === 'High' ? -0.5 :
    sentiment.urgency === 'Medium' ? +0.4 : +1.2;

  const regDays = Math.max(1.5, globalMeanDays + catEffectDays + provEffectDays + urgencyEffectDays);
  const regProb = Math.min(
    96,
    Math.max(
      28,
      globalResRate +
        (catResRate - globalResRate) * 0.8 +
        (provResRate - globalResRate) * 0.65 +
        (sentiment.urgency === 'Critical' ? -4.5 : sentiment.urgency === 'Low' ? +3.5 : 0)
    )
  );

  // Ensemble blend: 52% Weighted K-NN + 48% Empirical Regression
  const estimatedDays = Number(Math.max(1.5, knnDays * 0.52 + regDays * 0.48).toFixed(1));
  const resolutionProbability = Number(
    Math.min(96, Math.max(25, knnProb * 0.5 + regProb * 0.5)).toFixed(1)
  );
  const spread = Number(Math.max(1.2, estimatedDays * 0.24).toFixed(1));
  const minDays = Number(Math.max(1, estimatedDays - spread).toFixed(1));
  const maxDays = Number((estimatedDays + spread).toFixed(1));
  const slaDeadlineDays =
    sentiment.urgency === 'Critical' ? 5 : sentiment.urgency === 'High' ? 10 : 15;
  const escalationRisk = Number(
    Math.min(
      95,
      Math.max(
        8,
        (100 - resolutionProbability) * 0.65 +
          (estimatedDays > slaDeadlineDays ? 22 : 5) +
          (sentiment.urgency === 'Critical' ? 10 : 0)
      )
    ).toFixed(1)
  );

  const expectedSatisfaction = Number(
    Math.min(
      5.0,
      Math.max(
        1.5,
        knnSatW > 0 ? knnSatSum / knnSatW : estimatedDays <= 6 ? 4.4 : estimatedDays <= 11 ? 3.7 : 2.9
      )
    ).toFixed(1)
  );

  const predictedOutcome =
    resolutionProbability >= 75 && estimatedDays <= slaDeadlineDays + 2
      ? 'Likely Resolved Within SLA'
      : resolutionProbability >= 58
        ? 'Moderate Delay Risk'
        : 'High Escalation Risk';

  const featureContributions = [
    {
      feature: `Category Baseline (${effectiveCategory})`,
      impactDays: Number(catEffectDays.toFixed(1)),
      direction: catEffectDays <= 0 ? 'faster' : 'slower',
    },
    {
      feature: `Province SLA Factor (${effectiveProvince})`,
      impactDays: Number(provEffectDays.toFixed(1)),
      direction: provEffectDays <= 0 ? 'faster' : 'slower',
    },
    {
      feature: `Urgency Priority (${sentiment.urgency})`,
      impactDays: Number(urgencyEffectDays.toFixed(1)),
      direction: urgencyEffectDays <= 0 ? 'faster' : 'slower',
    },
    {
      feature: `K-NN Historical Alignment (K=7)`,
      impactDays: Number(((knnDays - regDays) * 0.52).toFixed(1)),
      direction: knnDays <= regDays ? 'faster' : 'slower',
    },
  ];

  const nearestNeighbors = kNeighbors.slice(0, 5).map(({ complaint, similarity }) => ({
    trackingId: complaint.trackingId,
    title: complaint.title,
    province: complaint.province,
    city: complaint.city,
    category: complaint.category,
    department: complaint.department,
    status: complaint.status,
    resolutionDays: complaint.resolutionDays,
    similarity: Number((similarity * 100).toFixed(1)),
  }));

  return {
    nlp: {
      tokenCount: nlp.rawTokens.length,
      cleanTokens: nlp.cleanTokens.slice(0, 18),
      removedStopwords: nlp.removedStopwords,
      languageDetected: nlp.languageDetected,
      tfidfTopTerms: topTerms,
    },
    classification: nbResult,
    sentiment,
    prediction: {
      effectiveCategory,
      effectiveDepartment,
      effectiveProvince,
      estimatedDays,
      confidenceInterval: [minDays, maxDays],
      knnDays: Number(knnDays.toFixed(1)),
      regressionDays: Number(regDays.toFixed(1)),
      resolutionProbability,
      escalationRisk,
      expectedSatisfaction,
      slaDeadlineDays,
      predictedOutcome,
      featureContributions,
    },
    nearestNeighbors,
  };
}

// ============================================================================
// 5. K-Means Clustering (Unsupervised Hotspot Discovery)
// ============================================================================
export function runKMeansHotspots(complaints) {
  // Build regional profiles per Province
  const groups = new Map();
  for (const prov of PROVINCES) {
    groups.set(prov, {
      entity: prov,
      total: 0,
      resolved: 0,
      escalated: 0,
      daysSum: 0,
      daysCount: 0,
      satSum: 0,
      satCount: 0,
    });
  }

  for (const c of complaints) {
    const g = groups.get(c.province);
    if (!g) continue;
    g.total++;
    if (c.status === 'Resolved') g.resolved++;
    if (c.status === 'Escalated') g.escalated++;
    if (c.resolutionDays != null) {
      g.daysSum += c.resolutionDays;
      g.daysCount++;
    }
    if (c.satisfactionRating != null) {
      g.satSum += c.satisfactionRating;
      g.satCount++;
    }
  }

  const points = [...groups.values()]
    .filter((g) => g.total > 0)
    .map((g) => ({
      entity: g.entity,
      volume: g.total,
      avgResolutionDays: Number((g.daysCount ? g.daysSum / g.daysCount : 10).toFixed(1)),
      resolutionRate: Number(((g.resolved / g.total) * 100).toFixed(1)),
      escalationRate: Number(((g.escalated / g.total) * 100).toFixed(1)),
      avgSatisfaction: Number((g.satCount ? g.satSum / g.satCount : 3.5).toFixed(2)),
    }));

  if (points.length < 3) return { clusters: [], iterations: 0 };

  // Feature matrix: [avgResolutionDays, escalationRate, 100 - resolutionRate]
  const rawFeat = points.map((p) => [p.avgResolutionDays, p.escalationRate, 100 - p.resolutionRate]);
  const mins = [0, 1, 2].map((d) => Math.min(...rawFeat.map((r) => r[d])));
  const maxs = [0, 1, 2].map((d) => Math.max(...rawFeat.map((r) => r[d])));

  const normFeat = rawFeat.map((r) =>
    r.map((val, d) => (maxs[d] - mins[d] === 0 ? 0.5 : (val - mins[d]) / (maxs[d] - mins[d])))
  );

  // Deterministic K=3 initialization sorted by composite bottleneck score
  const sortedIdx = normFeat
    .map((f, i) => ({ i, score: f[0] + f[1] + f[2] }))
    .sort((a, b) => a.score - b.score)
    .map((x) => x.i);

  let centroids = [
    [...normFeat[sortedIdx[0]]],
    [...normFeat[sortedIdx[Math.floor(sortedIdx.length / 2)]]],
    [...normFeat[sortedIdx[sortedIdx.length - 1]]],
  ];

  let assignments = new Array(points.length).fill(0);
  let iterations = 0;

  for (let iter = 0; iter < 20; iter++) {
    iterations++;
    let changed = false;
    for (let i = 0; i < normFeat.length; i++) {
      let bestK = 0;
      let bestDist = Infinity;
      for (let k = 0; k < 3; k++) {
        const dist = Math.hypot(
          normFeat[i][0] - centroids[k][0],
          normFeat[i][1] - centroids[k][1],
          normFeat[i][2] - centroids[k][2]
        );
        if (dist < bestDist) {
          bestDist = dist;
          bestK = k;
        }
      }
      if (assignments[i] !== bestK) {
        assignments[i] = bestK;
        changed = true;
      }
    }
    // Recompute centroids
    for (let k = 0; k < 3; k++) {
      const members = normFeat.filter((_, i) => assignments[i] === k);
      if (members.length > 0) {
        centroids[k] = [0, 1, 2].map(
          (d) => members.reduce((s, m) => s + m[d], 0) / members.length
        );
      }
    }
    if (!changed) break;
  }

  // Order cluster labels by average bottleneck intensity (0 = Efficient, 1 = Moderate, 2 = Critical)
  const clusterScores = [0, 1, 2].map((k) => ({
    k,
    score: centroids[k][0] + centroids[k][1] + centroids[k][2],
  })).sort((a, b) => a.score - b.score);

  const labelMap = {};
  const colorMap = {};
  const labels = ['High-Efficiency Zone', 'Moderate Backlog Zone', 'Critical Bottleneck Hotspot'];
  const colors = ['#059669', '#D97706', '#DC2626'];
  clusterScores.forEach((c, rank) => {
    labelMap[c.k] = labels[rank];
    colorMap[c.k] = colors[rank];
  });

  const clusteredPoints = points.map((p, i) => ({
    ...p,
    clusterId: clusterScores.findIndex((c) => c.k === assignments[i]),
    clusterLabel: labelMap[assignments[i]],
    clusterColor: colorMap[assignments[i]],
  }));

  return {
    k: 3,
    iterations,
    points: clusteredPoints.sort((a, b) => a.avgResolutionDays - b.avgResolutionDays),
  };
}

// ============================================================================
// 6. Association Rule Mining (Apriori-style Support, Confidence, Lift)
// ============================================================================
export function mineAssociationRules(complaints) {
  const n = complaints.length || 1;
  const transactions = complaints.map((c) => {
    const items = new Set([
      `Category: ${c.category}`,
      `Province: ${c.province}`,
      `Urgency: ${c.urgency}`,
      `Outcome: ${c.status === 'Resolved' ? 'Resolved' : 'Unresolved/Escalated'}`,
    ]);
    if (c.resolutionDays != null) {
      items.add(c.resolutionDays <= 7 ? 'Speed: Fast (<=7d)' : c.resolutionDays >= 12 ? 'Speed: Slow (>=12d)' : 'Speed: Standard (8-11d)');
    }
    return items;
  });

  const countSet = (itemArray) => {
    let cnt = 0;
    for (const tx of transactions) {
      if (itemArray.every((it) => tx.has(it))) cnt++;
    }
    return cnt;
  };

  // Collect frequent 1-itemsets (min support 6%)
  const itemCounts = new Map();
  for (const tx of transactions) {
    for (const it of tx) itemCounts.set(it, (itemCounts.get(it) || 0) + 1);
  }
  const freqItems = [...itemCounts.entries()]
    .filter(([, cnt]) => cnt / n >= 0.06)
    .map(([it]) => it);

  const consequents = [
    'Outcome: Resolved',
    'Outcome: Unresolved/Escalated',
    'Speed: Fast (<=7d)',
    'Speed: Slow (>=12d)',
  ];

  const rules = [];
  const antecedentsPool = freqItems.filter((it) => !consequents.includes(it));

  // Single antecedent rules (A => B)
  for (const a of antecedentsPool) {
    const countA = itemCounts.get(a);
    for (const b of consequents) {
      const countB = itemCounts.get(b) || 0;
      if (!countB) continue;
      const countAB = countSet([a, b]);
      const support = countAB / n;
      const confidence = countAB / countA;
      const lift = confidence / (countB / n);
      if (support >= 0.05 && confidence >= 0.55 && lift >= 1.08) {
        rules.push({
          antecedent: [a],
          consequent: b,
          support: Number((support * 100).toFixed(1)),
          confidence: Number((confidence * 100).toFixed(1)),
          lift: Number(lift.toFixed(2)),
          count: countAB,
        });
      }
    }
  }

  // Pair antecedent rules (A + B => C)
  for (let i = 0; i < antecedentsPool.length; i++) {
    for (let j = i + 1; j < antecedentsPool.length; j++) {
      const a = antecedentsPool[i];
      const b = antecedentsPool[j];
      // Skip same attribute prefix
      if (a.split(':')[0] === b.split(':')[0]) continue;
      const countAB = countSet([a, b]);
      if (countAB / n < 0.045) continue;

      for (const c of consequents) {
        const countC = itemCounts.get(c) || 0;
        if (!countC) continue;
        const countABC = countSet([a, b, c]);
        const support = countABC / n;
        const confidence = countABC / countAB;
        const lift = confidence / (countC / n);
        if (support >= 0.035 && confidence >= 0.65 && lift >= 1.18) {
          rules.push({
            antecedent: [a, b],
            consequent: c,
            support: Number((support * 100).toFixed(1)),
            confidence: Number((confidence * 100).toFixed(1)),
            lift: Number(lift.toFixed(2)),
            count: countABC,
          });
        }
      }
    }
  }

  // Sort by Lift * Confidence descending and return top 14 diverse rules
  rules.sort((x, y) => y.lift * y.confidence - x.lift * x.confidence);
  return rules.slice(0, 14);
}

// ============================================================================
// 7. Live Stratified 80/20 Model Evaluation (Confusion Matrix, F1, MAE, RMSE)
// ============================================================================
export function evaluateDataMiningModels(complaints) {
  if (complaints.length < 20) {
    return null;
  }

  // Deterministic stratified 80/20 split per category
  const train = [];
  const test = [];
  const byCat = {};
  for (const cat of CATEGORIES) byCat[cat] = [];
  for (const c of complaints) {
    if (byCat[c.category]) byCat[c.category].push(c);
  }

  for (const cat of CATEGORIES) {
    const list = byCat[cat];
    list.forEach((item, idx) => {
      if (idx % 5 === 0) test.push(item);
      else train.push(item);
    });
  }

  const nbModel = trainNaiveBayes(train);
  const tfidfModel = buildTfIdfModel(train);

  // Confusion matrix over CATEGORIES
  const matrix = {};
  const stats = {};
  for (const cat of CATEGORIES) {
    matrix[cat] = {};
    for (const predCat of CATEGORIES) matrix[cat][predCat] = 0;
    stats[cat] = { tp: 0, fp: 0, fn: 0 };
  }

  let correct = 0;
  let absErrSum = 0;
  let sqErrSum = 0;
  let within3Days = 0;
  let regEvalCount = 0;

  for (const sample of test) {
    const pred = nbModel.predict(`${sample.title} ${sample.description}`, sample.province);
    const actual = sample.category;
    const predicted = pred.predictedCategory;

    if (matrix[actual] && matrix[actual][predicted] !== undefined) {
      matrix[actual][predicted]++;
    }
    if (actual === predicted) {
      correct++;
      stats[actual].tp++;
    } else {
      if (stats[actual]) stats[actual].fn++;
      if (stats[predicted]) stats[predicted].fp++;
    }

    // Evaluate resolution days prediction on resolved test samples
    if (sample.resolutionDays != null) {
      const outcome = predictComplaintOutcome(
        {
          title: sample.title,
          description: sample.description,
          province: sample.province,
          category: sample.category,
          department: sample.department,
          urgency: sample.urgency,
        },
        train,
        { tfidf: tfidfModel, nb: nbModel }
      );
      const err = Math.abs(outcome.prediction.estimatedDays - sample.resolutionDays);
      absErrSum += err;
      sqErrSum += err * err;
      if (err <= 3.0) within3Days++;
      regEvalCount++;
    }
  }

  const perClass = CATEGORIES.map((cat) => {
    const { tp, fp, fn } = stats[cat];
    const precision = tp + fp > 0 ? tp / (tp + fp) : 0;
    const recall = tp + fn > 0 ? tp / (tp + fn) : 0;
    const f1 = precision + recall > 0 ? (2 * precision * recall) / (precision + recall) : 0;
    return {
      category: cat,
      precision: Number((precision * 100).toFixed(1)),
      recall: Number((recall * 100).toFixed(1)),
      f1: Number((f1 * 100).toFixed(1)),
      support: tp + fn,
    };
  });

  const activeClasses = perClass.filter((c) => c.support > 0);
  const macroPrecision =
    activeClasses.reduce((s, c) => s + c.precision, 0) / (activeClasses.length || 1);
  const macroRecall =
    activeClasses.reduce((s, c) => s + c.recall, 0) / (activeClasses.length || 1);
  const macroF1 = activeClasses.reduce((s, c) => s + c.f1, 0) / (activeClasses.length || 1);

  const accuracy = Number(((correct / (test.length || 1)) * 100).toFixed(1));
  const mae = regEvalCount > 0 ? Number((absErrSum / regEvalCount).toFixed(2)) : 0;
  const rmse = regEvalCount > 0 ? Number(Math.sqrt(sqErrSum / regEvalCount).toFixed(2)) : 0;
  const within3Accuracy =
    regEvalCount > 0 ? Number(((within3Days / regEvalCount) * 100).toFixed(1)) : 0;

  return {
    split: { trainSize: train.length, testSize: test.length, ratio: '80 / 20 Stratified' },
    classifier: {
      algorithm: 'Multinomial Naive Bayes (TF-IDF + Laplace α=1)',
      vocabSize: nbModel.vocabSize,
      accuracy,
      macroPrecision: Number(macroPrecision.toFixed(1)),
      macroRecall: Number(macroRecall.toFixed(1)),
      macroF1: Number(macroF1.toFixed(1)),
      perClass,
      confusionMatrix: matrix,
    },
    regressor: {
      algorithm: 'Hybrid Ensemble (Cosine K-NN K=7 + Multivariate Regression)',
      evaluatedSamples: regEvalCount,
      mae,
      rmse,
      within3DaysAccuracy: within3Accuracy,
    },
  };
}

// ============================================================================
// 8. Full Dashboard Analytics Aggregation
// ============================================================================
export function computeFullAnalytics(complaints) {
  const total = complaints.length;
  const resolved = complaints.filter((c) => c.status === 'Resolved');
  const pending = complaints.filter((c) => c.status === 'Pending');
  const inProgress = complaints.filter((c) => c.status === 'In Progress');
  const escalated = complaints.filter((c) => c.status === 'Escalated');

  const resolutionRate = total ? Number(((resolved.length / total) * 100).toFixed(1)) : 0;
  const avgResolutionDays = resolved.length
    ? Number(
        (resolved.reduce((s, c) => s + (c.resolutionDays || 0), 0) / resolved.length).toFixed(1)
      )
    : 0;
  const rated = resolved.filter((c) => c.satisfactionRating != null);
  const avgSatisfaction = rated.length
    ? Number((rated.reduce((s, c) => s + c.satisfactionRating, 0) / rated.length).toFixed(2))
    : 0;
  const avgSentiment = total
    ? Number((complaints.reduce((s, c) => s + (c.sentimentScore || 0), 0) / total).toFixed(2))
    : 0;

  // Monthly trends
  const monthMap = new Map();
  for (const c of complaints) {
    const d = new Date(c.createdAt);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const label = d.toLocaleString('en-US', { month: 'short', year: '2-digit' });
    if (!monthMap.has(key)) {
      monthMap.set(key, { key, month: label, total: 0, resolved: 0, escalated: 0, daysSum: 0, daysCount: 0 });
    }
    const m = monthMap.get(key);
    m.total++;
    if (c.status === 'Resolved') {
      m.resolved++;
      if (c.resolutionDays != null) {
        m.daysSum += c.resolutionDays;
        m.daysCount++;
      }
    }
    if (c.status === 'Escalated') m.escalated++;
  }
  const monthlyTrends = [...monthMap.values()]
    .sort((a, b) => a.key.localeCompare(b.key))
    .map((m) => ({
      month: m.month,
      total: m.total,
      resolved: m.resolved,
      escalated: m.escalated,
      resolutionRate: m.total ? Number(((m.resolved / m.total) * 100).toFixed(1)) : 0,
      avgDays: m.daysCount ? Number((m.daysSum / m.daysCount).toFixed(1)) : 0,
    }));

  // Category Breakdown
  const categoryStats = CATEGORIES.map((cat) => {
    const items = complaints.filter((c) => c.category === cat);
    const res = items.filter((c) => c.status === 'Resolved');
    const esc = items.filter((c) => c.status === 'Escalated');
    const avgDays = res.length
      ? Number((res.reduce((s, c) => s + (c.resolutionDays || 0), 0) / res.length).toFixed(1))
      : 0;
    return {
      category: cat,
      shortName: cat.split(' & ')[0],
      total: items.length,
      resolved: res.length,
      escalated: esc.length,
      resolutionRate: items.length ? Number(((res.length / items.length) * 100).toFixed(1)) : 0,
      avgDays,
    };
  }).sort((a, b) => b.total - a.total);

  // Province Breakdown
  const provinceStats = PROVINCES.map((prov) => {
    const items = complaints.filter((c) => c.province === prov);
    const res = items.filter((c) => c.status === 'Resolved');
    const esc = items.filter((c) => c.status === 'Escalated');
    const avgDays = res.length
      ? Number((res.reduce((s, c) => s + (c.resolutionDays || 0), 0) / res.length).toFixed(1))
      : 0;
    return {
      province: prov,
      total: items.length,
      resolved: res.length,
      escalated: esc.length,
      resolutionRate: items.length ? Number(((res.length / items.length) * 100).toFixed(1)) : 0,
      avgDays,
    };
  }).sort((a, b) => b.total - a.total);

  // Urgency Breakdown
  const urgencyOrder = ['Critical', 'High', 'Medium', 'Low'];
  const urgencyStats = urgencyOrder.map((u) => {
    const items = complaints.filter((c) => c.urgency === u);
    const res = items.filter((c) => c.status === 'Resolved');
    return {
      urgency: u,
      count: items.length,
      resolved: res.length,
      resolutionRate: items.length ? Number(((res.length / items.length) * 100).toFixed(1)) : 0,
    };
  });

  // Top Frequent Terms across all complaints (Word Cloud / Term Frequency)
  const termCounts = new Map();
  for (const c of complaints) {
    const { cleanTokens } = preprocessText(`${c.title} ${c.description}`);
    const seen = new Set();
    for (const t of cleanTokens) {
      if (t.length >= 4 && !seen.has(t)) {
        seen.add(t);
        termCounts.set(t, (termCounts.get(t) || 0) + 1);
      }
    }
  }
  const topKeywords = [...termCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 18)
    .map(([term, count]) => ({ term, count }));

  const kmeans = runKMeansHotspots(complaints);
  const associationRules = mineAssociationRules(complaints);
  const modelEvaluation = evaluateDataMiningModels(complaints);

  return {
    summary: {
      total,
      resolved: resolved.length,
      pending: pending.length,
      inProgress: inProgress.length,
      escalated: escalated.length,
      resolutionRate,
      avgResolutionDays,
      avgSatisfaction,
      avgSentiment,
    },
    monthlyTrends,
    categoryStats,
    provinceStats,
    urgencyStats,
    topKeywords,
    kmeans,
    associationRules,
    modelEvaluation,
  };
}
