// Deterministic rich dataset of Pakistan Citizen Portal complaints for Data Mining & MongoDB Seeding

export const PROVINCES = [
  'Punjab',
  'Sindh',
  'Khyber Pakhtunkhwa',
  'Balochistan',
  'Islamabad (ICT)',
  'Gilgit-Baltistan',
  'Azad Kashmir (AJK)',
];

export const PROVINCE_CITIES = {
  Punjab: ['Lahore', 'Rawalpindi', 'Faisalabad', 'Multan', 'Gujranwala', 'Sialkot', 'Bahawalpur'],
  Sindh: ['Karachi', 'Hyderabad', 'Sukkur', 'Larkana', 'Mirpurkhas'],
  'Khyber Pakhtunkhwa': ['Peshawar', 'Mardan', 'Abbottabad', 'Swat', 'Kohat'],
  Balochistan: ['Quetta', 'Gwadar', 'Turbat', 'Khuzdar', 'Sibi'],
  'Islamabad (ICT)': ['Islamabad F-7', 'Islamabad G-11', 'Islamabad I-8', 'Islamabad G-9', 'Islamabad E-11'],
  'Gilgit-Baltistan': ['Gilgit', 'Skardu', 'Hunza'],
  'Azad Kashmir (AJK)': ['Muzaffarabad', 'Mirpur', 'Rawalakot'],
};

export const CATEGORIES = [
  'Electricity & Power',
  'Water & Sanitation',
  'Gas & Energy',
  'NADRA & Identity',
  'Roads & Municipal',
  'Healthcare & Hospitals',
  'Law & Police',
  'Education & Telecom',
];

export const CATEGORY_DEPARTMENTS = {
  'Electricity & Power': ['LESCO', 'K-Electric', 'IESCO', 'PESCO', 'MEPCO', 'QESCO', 'WAPDA'],
  'Water & Sanitation': ['WASA Lahore', 'KWSB Karachi', 'CDA Water', 'WSSP Peshawar', 'WASA Quetta'],
  'Gas & Energy': ['SNGPL (Sui Northern)', 'SSGC (Sui Southern)'],
  'NADRA & Identity': ['NADRA Regional Center', 'NADRA Headquarters', 'Passport & Immigration'],
  'Roads & Municipal': ['NHA (National Highway)', 'Municipal Corporation', 'LDA / CDA Works', 'KMC Works'],
  'Healthcare & Hospitals': ['DHQ / Teaching Hospital', 'Ministry of Health', 'Sehat Sahulat Program'],
  'Law & Police': ['Provincial Police', 'Traffic Police', 'ICT Police', 'Anti-Corruption Cell'],
  'Education & Telecom': ['PTA / Telecom Authority', 'Education Department', 'HEC / BISE Board'],
};

const CITIZEN_NAMES = [
  'Muhammad Usman', 'Ayesha Siddiqui', 'Bilal Ahmed', 'Fatima Noor', 'Hamza Tariq',
  'Sanaullah Khan', 'Zainab Bibi', 'Kamran Qureshi', 'Hina Farooq', 'Tariq Mahmood',
  'Saad Malik', 'Amina Raza', 'Imran Shah', 'Nadia Jabeen', 'Waqas Ali',
  'Sadia Nawaz', 'Faisal Iqbal', 'Mahnoor Aslam', 'Rizwan Haider', 'Bushra Yasmeen',
  'Adnan Yousaf', 'Kiran Zahid', 'Junaid Akram', 'Shazia Parveen', 'Salman Butt',
  'Farhan Abbasi', 'Mehwish Hayat', 'Zubair Afridi', 'Asma Baloch', 'Noman Sheikh',
  'Rabia Gillani', 'Taimoor Gondal', 'Saba Mir', 'Umer Daraz', 'Hira Khalid',
];

const TEMPLATES_BY_CATEGORY = {
  'Electricity & Power': [
    {
      title: 'Transformer burnt causing 48-hour blackout',
      desc: 'Our neighborhood pole-mounted transformer exploded two days ago due to voltage fluctuation. Entire street has no electricity and lineman is not responding to helpline calls.',
      urgency: 'Critical',
    },
    {
      title: 'Excessive overbilling and faulty meter reading',
      desc: 'Received electricity bill of Rs 48,000 despite normal household consumption of 280 units. Meter reader entered wrong units without inspecting the digital meter.',
      urgency: 'High',
    },
    {
      title: 'Unannounced 10-hour load shedding in residential block',
      desc: 'Unscheduled bijli load shedding daily from 8am to 6pm causing severe disruption for students and elderly patients. Feeder trips repeatedly.',
      urgency: 'High',
    },
    {
      title: 'Hanging high-tension live wires near school gate',
      desc: 'Dangerous low-hanging 11kV power cables spark during rain near primary school entrance. Immediate pole repair and insulation required to prevent electrocution.',
      urgency: 'Critical',
    },
    {
      title: 'Delay in new residential electricity meter connection',
      desc: 'Paid demand notice fee 45 days ago for new domestic meter installation. Sub-division office keeps delaying connection without valid reason.',
      urgency: 'Medium',
    },
    {
      title: 'Hamare ilaqay mein 3 din se bijli nahi aa rahi',
      desc: 'Street 4 mein transformer jal gaya hai, 3 din se bijli band hai aur WAPDA office koi action nahi le raha. Bohat sakht garmi aur pareshani hai.',
      urgency: 'Critical',
    },
  ],
  'Water & Sanitation': [
    {
      title: 'Contaminated sewage water mixing in drinking pipeline',
      desc: 'Tap water smells foul and looks muddy for the last 5 days. Broken sewerage line is leaking into clean water supply causing stomach infections in children.',
      urgency: 'Critical',
    },
    {
      title: 'No municipal water supply for two weeks',
      desc: 'Tube well motor has been out of order for 14 days and residents are forced to buy expensive water tankers. WASA complaint number gave no timeline.',
      urgency: 'High',
    },
    {
      title: 'Blocked main gutter and overflowing manhole on road',
      desc: 'Main street manhole cover is missing and stagnant sewage water has flooded the bazaar road creating severe hygiene hazard and mosquito breeding.',
      urgency: 'High',
    },
    {
      title: 'Uncollected garbage heaps behind residential flats',
      desc: 'Sanitation truck has not visited our sector for 10 days. Solid waste piles are blocking pedestrian walkway and causing unbearable odor.',
      urgency: 'Medium',
    },
    {
      title: 'Peene ka saaf paani nahi aa raha aur naali band hai',
      desc: 'Gali mein gutter ubal raha hai aur paani ki line toot gayi hai. WASA walay complaint ke bawajood safai aur repair nahi kar rahe.',
      urgency: 'High',
    },
  ],
  'Gas & Energy': [
    {
      title: 'Zero gas pressure during morning and evening hours',
      desc: 'Complete gas load shedding in our locality from 6am to 10pm. Families cannot cook meals and gas compressor usage by neighbors worsens pressure drop.',
      urgency: 'High',
    },
    {
      title: 'Underground gas pipeline leakage smell on street',
      desc: 'Strong smell of natural gas leaking near corner valve outside residential plaza. Emergency safety risk of fire or explosion; urgent SNGPL team needed.',
      urgency: 'Critical',
    },
    {
      title: 'Inflated winter gas bill with wrong slab calculation',
      desc: 'Gas bill suddenly tripled to Rs 22,500 due to incorrect slow-meter adjustment penalty. Requesting meter lab verification and bill installment.',
      urgency: 'Medium',
    },
    {
      title: 'Pending gas meter installation after fee deposit',
      desc: 'Applied for domestic Sui gas connection and paid challan 4 months ago. Contractor has not yet laid the service line to our house.',
      urgency: 'Low',
    },
    {
      title: 'Sui gas pressure bilkul khatam ho gaya hai',
      desc: 'Subah nashtay aur raat ke khanay ke waqt gas bilkul nahi hoti. Bill poora aa raha hai lekin choolha nahi jalta, meherbani farma kar pressure theek karein.',
      urgency: 'High',
    },
  ],
  'NADRA & Identity': [
    {
      title: 'CNIC renewal delayed beyond executive processing time',
      desc: 'Applied for urgent executive CNIC renewal 28 days ago and tracking still shows under verification. Bank account and passport application are blocked.',
      urgency: 'High',
    },
    {
      title: 'Long queues and broken token system at NADRA center',
      desc: 'Senior citizens wait over 4 hours outside mega center because biometric counters are offline and staff closes windows before scheduled timing.',
      urgency: 'Medium',
    },
    {
      title: 'Wrong father name spelling printed on Smart Card',
      desc: 'Despite submitting verified B-Form and matric certificate, data entry operator misspelled family name on Smart NIC. Requesting free correction.',
      urgency: 'Medium',
    },
    {
      title: 'B-Form and FRC verification stuck in biometric error',
      desc: 'Elderly mother fingerprints failed to verify at NADRA counter and alternate family verification request has been pending for 3 weeks.',
      urgency: 'High',
    },
    {
      title: 'Passport lamination delay at regional passport office',
      desc: 'Urgent fee paid for 5-day passport renewal for student visa interview, yet passport status has not moved to printing after 16 days.',
      urgency: 'High',
    },
  ],
  'Roads & Municipal': [
    {
      title: 'Deep potholes and broken road causing daily accidents',
      desc: 'Main link road has been dug up for 3 months after drainage work and never carpeted. Motorcyclists are getting injured every evening due to darkness.',
      urgency: 'High',
    },
    {
      title: 'Illegal encroachments blocking main commercial footpath',
      desc: 'Shopkeepers and unauthorized stalls have occupied both sides of service road causing severe traffic jam and blocking ambulance passage.',
      urgency: 'Medium',
    },
    {
      title: 'Non-functional streetlights along highway underpass',
      desc: 'Over 25 LED streetlights have been dead for two months near bus stop creating security risk for commuters and pedestrians at night.',
      urgency: 'Medium',
    },
    {
      title: 'Collapsed bridge guardrail after monsoon rains',
      desc: 'Part of concrete side barrier on nullah bridge washed away during heavy rainfall. Vehicles risk falling into drain without immediate reconstruction.',
      urgency: 'Critical',
    },
    {
      title: 'Sadak tooti hui hai aur streetlights band hain',
      desc: 'Main bazar ki sadak par baray gaddhay par gaye hain aur barish ka paani khara rehta hai. Municipal committee repair aur street light theek karwaye.',
      urgency: 'Medium',
    },
    {
      title: 'Broken drainage pipe flooding main road near power pole',
      desc: 'Standing sewage water and electric wire hazard near bus stop road intersection making commuting difficult after rain.',
      urgency: 'High',
    },
  ],
  'Healthcare & Hospitals': [
    {
      title: 'Shortage of essential insulin and emergency medicines at DHQ',
      desc: 'Public hospital pharmacy turns away diabetic and cardiac patients saying free medicines are out of stock, forcing poor families to buy privately.',
      urgency: 'Critical',
    },
    {
      title: 'Absent duty doctors in hospital emergency ward at night',
      desc: 'Brought accident patient to trauma center at 11pm and waited 50 minutes without senior medical officer available on duty.',
      urgency: 'Critical',
    },
    {
      title: 'Sehat Sahulat Card rejected at empaneled private hospital',
      desc: 'Hospital reception refused to process valid Sehat Insaf Card for surgery citing portal sync issue despite active family coverage.',
      urgency: 'High',
    },
    {
      title: 'Broken X-Ray and ultrasound machine at Tehsil clinic',
      desc: 'Diagnostic imaging equipment has been non-functional for six weeks causing daily referrals to expensive private diagnostic labs.',
      urgency: 'High',
    },
    {
      title: 'Dengue fumigation spray needed in high-risk union council',
      desc: 'Multiple confirmed dengue fever cases reported in our neighborhood after rain; municipal health team has not performed anti-dengue spray yet.',
      urgency: 'High',
    },
  ],
  'Law & Police': [
    {
      title: 'Delay in FIR registration for stolen motorcycle',
      desc: 'My motorcycle was stolen outside market with clear CCTV footage, yet local police station has delayed lodging formal FIR for 4 days.',
      urgency: 'High',
    },
    {
      title: 'Traffic signal malfunction causing gridlock at main chowk',
      desc: 'Automatic traffic lights are dead during peak rush hour and no traffic warden is deployed, leading to 45-minute bottlenecks.',
      urgency: 'Medium',
    },
    {
      title: 'Online banking fraud and cyber harassment complaint',
      desc: 'Fraudster impersonated bank officer and withdrew Rs 85,000 via OTP scam. Requesting urgent cybercrime tracing and account freeze.',
      urgency: 'Critical',
    },
    {
      title: 'Noise pollution and illegal late-night construction disturbance',
      desc: 'Commercial plaza excavation runs heavy machinery past 2am violating municipal noise laws; local patrol did not stop work.',
      urgency: 'Low',
    },
    {
      title: 'Police verification certificate pending for employment',
      desc: 'Applied online for police character certificate 18 days ago for overseas job visa. Status still awaits local thana clearance.',
      urgency: 'Medium',
    },
  ],
  'Education & Telecom': [
    {
      title: 'Frequent fiber internet outages and unresolved PTCL ticket',
      desc: 'Broadband connection drops every afternoon affecting remote work and online university classes. Multiple PTA complaint tickets closed without repair.',
      urgency: 'Medium',
    },
    {
      title: 'Degree attestation portal scheduling error at HEC',
      desc: 'Uploaded verified transcripts and paid attestation fee, but portal fails to assign courier slot and helpline remains unresponsive.',
      urgency: 'Medium',
    },
    {
      title: 'Lack of drinking water and fans in government girls school',
      desc: 'Water cooler and classroom ceiling fans are broken at Government High School during extreme heatwave. Education department funds needed urgently.',
      urgency: 'High',
    },
    {
      title: 'Unauthorized mobile balance deduction by cellular operator',
      desc: 'Telecom provider activated paid ringtone and VAS subscriptions without consent and deducted Rs 600 credit despite DND request.',
      urgency: 'Low',
    },
    {
      title: 'Delay in BISE matric result card rechecking verification',
      desc: 'Submitted paper rechecking fee 5 weeks ago before college admission deadline, but board office has not published updated marksheet.',
      urgency: 'High',
    },
  ],
};

// Base SLA resolution profile by category (mean days, base resolution prob)
const CATEGORY_PROFILE = {
  'Electricity & Power': { baseDays: 8.5, baseProb: 0.74 },
  'Water & Sanitation': { baseDays: 10.5, baseProb: 0.68 },
  'Gas & Energy': { baseDays: 13.0, baseProb: 0.62 },
  'NADRA & Identity': { baseDays: 5.5, baseProb: 0.87 },
  'Roads & Municipal': { baseDays: 14.5, baseProb: 0.59 },
  'Healthcare & Hospitals': { baseDays: 7.0, baseProb: 0.78 },
  'Law & Police': { baseDays: 9.0, baseProb: 0.72 },
  'Education & Telecom': { baseDays: 6.0, baseProb: 0.85 },
};

// Province operational speed factor
const PROVINCE_FACTOR = {
  'Islamabad (ICT)': { dayMult: 0.72, probDelta: +0.09 },
  Punjab: { dayMult: 0.86, probDelta: +0.05 },
  'Khyber Pakhtunkhwa': { dayMult: 0.98, probDelta: +0.01 },
  'Azad Kashmir (AJK)': { dayMult: 1.02, probDelta: 0.0 },
  'Gilgit-Baltistan': { dayMult: 1.12, probDelta: -0.04 },
  Sindh: { dayMult: 1.18, probDelta: -0.06 },
  Balochistan: { dayMult: 1.32, probDelta: -0.10 },
};

// Seeded Mulberry32 PRNG for deterministic academic reproducibility
function createRng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick(arr, rng) {
  return arr[Math.floor(rng() * arr.length)];
}

function pickWeighted(items, weights, rng) {
  const total = weights.reduce((s, w) => s + w, 0);
  let r = rng() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

function pickDepartment(category, province, rng) {
  const depts = CATEGORY_DEPARTMENTS[category];
  if (category === 'Electricity & Power') {
    if (province === 'Sindh') return 'K-Electric';
    if (province === 'Islamabad (ICT)') return 'IESCO';
    if (province === 'Khyber Pakhtunkhwa') return 'PESCO';
    if (province === 'Balochistan') return 'QESCO';
    if (province === 'Punjab') return rng() < 0.65 ? 'LESCO' : 'MEPCO';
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
  return pick(depts, rng);
}

export function generateSeedComplaints(count = 140) {
  const rng = createRng(20260414);
  const provinceWeights = [34, 24, 15, 10, 9, 4, 4]; // Realistic population/portal distribution
  const categoryWeights = [22, 17, 12, 12, 11, 10, 8, 8];

  const now = new Date('2026-12-13T18:00:00Z').getTime();
  const sixMonthsMs = 175 * 24 * 60 * 60 * 1000;
  const complaints = [];

  for (let i = 0; i < count; i++) {
    const province = pickWeighted(PROVINCES, provinceWeights, rng);
    const city = pick(PROVINCE_CITIES[province], rng);
    const category = pickWeighted(CATEGORIES, categoryWeights, rng);
    const department = pickDepartment(category, province, rng);
    const template = pick(TEMPLATES_BY_CATEGORY[category], rng);
    const citizenName = pick(CITIZEN_NAMES, rng);

    // Date spread across last 6 months (weighted slightly towards recent months)
    const offsetMs = Math.floor(Math.pow(rng(), 0.85) * sixMonthsMs);
    const createdAt = new Date(now - offsetMs);
    const ageDays = Math.max(1, Math.round((now - createdAt.getTime()) / (24 * 3600 * 1000)));

    const catProf = CATEGORY_PROFILE[category];
    const provFac = PROVINCE_FACTOR[province];
    const urgencyMult =
      template.urgency === 'Critical' ? 0.82 :
      template.urgency === 'High' ? 0.94 :
      template.urgency === 'Medium' ? 1.05 : 1.18;

    const urgencyProbAdj =
      template.urgency === 'Critical' ? -0.05 :
      template.urgency === 'High' ? -0.02 :
      template.urgency === 'Medium' ? +0.02 : +0.05;

    // Realistic expected resolution time & probability
    const noise = 0.72 + rng() * 0.56;
    const rawResolutionDays = Math.max(
      1,
      Math.round(catProf.baseDays * provFac.dayMult * urgencyMult * noise)
    );
    const effectiveProb = Math.min(
      0.95,
      Math.max(0.32, catProf.baseProb + provFac.probDelta + urgencyProbAdj)
    );

    let status;
    let resolutionDays = null;
    let resolvedAt = null;
    let satisfactionRating = null;
    let officerRemarks = '';

    if (ageDays < 14 && rng() < 0.72) {
      status = rng() < 0.62 ? 'Pending' : 'In Progress';
      officerRemarks =
        status === 'In Progress'
          ? `Assigned to ${department} field inspection unit (${city}).`
          : 'Complaint registered and auto-routed via Citizen Portal NLP classifier.';
    } else if (rng() < effectiveProb) {
      status = 'Resolved';
      resolutionDays = Math.min(ageDays, rawResolutionDays);
      resolvedAt = new Date(createdAt.getTime() + resolutionDays * 24 * 3600 * 1000);
      // Higher satisfaction when resolved fast
      const baseRating = resolutionDays <= 5 ? 4.6 : resolutionDays <= 10 ? 3.9 : 3.0;
      satisfactionRating = Math.min(5, Math.max(1, Math.round(baseRating + (rng() - 0.45) * 1.6)));
      officerRemarks = `Issue verified and resolved by ${department} ${city} team within ${resolutionDays} days. Citizen notified.`;
    } else {
      const escThreshold =
        province === 'Islamabad (ICT)' || province === 'Punjab' ? 0.18 :
        province === 'Sindh' || province === 'Balochistan' ? 0.68 : 0.4;
      status = rng() < escThreshold ? 'Escalated' : 'In Progress';
      officerRemarks =
        status === 'Escalated'
          ? `SLA threshold breached; escalated to Provincial Chief Secretary Delivery Unit (${province}).`
          : `Under departmental technical review with ${department} (${city}).`;
    }

    const sentimentScore =
      template.urgency === 'Critical' ? Number((-0.78 - rng() * 0.18).toFixed(2)) :
      template.urgency === 'High' ? Number((-0.48 - rng() * 0.25).toFixed(2)) :
      template.urgency === 'Medium' ? Number((-0.22 - rng() * 0.24).toFixed(2)) :
      Number((-0.05 - rng() * 0.18).toFixed(2));

    const trackingNum = 1001 + i;
    const trackingId = `PCP-2026-${trackingNum}`;

    // Masked CNIC style
    const cnicPrefix = 31000 + Math.floor(rng() * 50000);
    const cnicMid = 1000000 + Math.floor(rng() * 8999999);
    const cnicEnd = 1 + Math.floor(rng() * 9);

    complaints.push({
      trackingId,
      citizenName,
      cnic: `${cnicPrefix}-XXXXXXX-${cnicEnd}`,
      phone: `03${Math.floor(rng() * 4)}${Math.floor(rng() * 10)}-${1000000 + Math.floor(rng() * 8999999)}`,
      province,
      city,
      department,
      category,
      title: `${template.title} (${city})`,
      description: `${template.desc} Location: ${city}, ${province}. Department: ${department}.`,
      urgency: template.urgency,
      status,
      sentimentScore,
      predictedDays: Number((catProf.baseDays * provFac.dayMult * urgencyMult).toFixed(1)),
      predictedResolutionProb: Number((effectiveProb * 100).toFixed(1)),
      resolutionDays,
      satisfactionRating,
      officerRemarks,
      createdAt: createdAt.toISOString(),
      resolvedAt: resolvedAt ? resolvedAt.toISOString() : null,
      aiConfidence: Number((76 + rng() * 21).toFixed(1)),
      aiKeywords: extractQuickKeywords(template.title + ' ' + template.desc),
    });
  }

  // Sort newest first
  complaints.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  return complaints;
}

function extractQuickKeywords(text) {
  const stop = new Set([
    'the', 'and', 'for', 'with', 'from', 'that', 'this', 'have', 'been', 'are', 'was',
    'not', 'has', 'our', 'after', 'into', 'near', 'due', 'during', 'without', 'over',
    'mein', 'hai', 'aur', 'nahi', 'rahi', 'gaya', 'kar', 'par', 'hain', 'bohat', 'ki', 'ka', 'ke',
  ]);
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 3 && !stop.has(w));
  return [...new Set(words)].slice(0, 6);
}
