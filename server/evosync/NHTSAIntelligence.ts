import { 
  fetchAllNhtsaData,
  isValidVin,
  getEmptyNhtsaData,
  NhtsaData,
  NhtsaRecall,
  NhtsaComplaint,
  NhtsaInvestigation,
  NhtsaCommunication,
  NhtsaSafetyRating,
  NhtsaCrashTest,
} from '../services/nhtsaService';

export interface RecallSummary {
  totalCount: number;
  activeCount: number;
  criticalCount: number;
  categories: { category: string; count: number }[];
  recentRecalls: NhtsaRecall[];
  severityLevel: 'none' | 'low' | 'medium' | 'high' | 'critical';
}

export interface ComplaintTrends {
  totalComplaints: number;
  crashesReported: number;
  firesReported: number;
  injuriesReported: number;
  deathsReported: number;
  topComponents: { component: string; count: number; severity: number }[];
  trendDirection: 'increasing' | 'stable' | 'decreasing';
  recentComplaints: NhtsaComplaint[];
}

export interface InvestigationRisk {
  activeInvestigations: number;
  closedInvestigations: number;
  totalUnitsAffected: number;
  riskLevel: 'none' | 'low' | 'medium' | 'high' | 'critical';
  investigations: NhtsaInvestigation[];
}

export interface TSBImpact {
  totalBulletins: number;
  categories: { category: string; count: number }[];
  recentBulletins: NhtsaCommunication[];
  impactLevel: 'none' | 'low' | 'medium' | 'high';
}

export interface SafetyScoreImpact {
  overallScore: number;
  frontCrashScore: number;
  sideCrashScore: number;
  rolloverScore: number;
  weakestArea: string;
  rating: NhtsaSafetyRating | null;
}

export interface CrashTestInsights {
  overallRating: string;
  vulnerabilities: string[];
  strengths: string[];
  rolloverRisk: number;
  crashTest: NhtsaCrashTest | null;
}

export interface SystemRiskBreakdown {
  system: string;
  riskScore: number;
  complaintCount: number;
  recallCount: number;
  investigationCount: number;
  tsbCount: number;
  priority: 'low' | 'medium' | 'high' | 'critical';
}

export interface PredictedFailure {
  system: string;
  component: string;
  probability: number;
  timeframe: string;
  basedOn: string;
  confidence: number;
}

export interface RecommendedAction {
  action: string;
  priority: 'routine' | 'soon' | 'urgent' | 'immediate';
  reason: string;
  system: string;
  estimatedCost: number;
}

export interface NHTSAIntelligenceReport {
  available: boolean;
  message?: string;
  vehicleId: string;
  make: string;
  model: string;
  year: number;
  vin: string | null;
  generatedAt: Date;
  recallSummary: RecallSummary;
  complaintTrends: ComplaintTrends;
  investigationRisk: InvestigationRisk;
  tsbImpact: TSBImpact;
  safetyScoreImpact: SafetyScoreImpact;
  crashTestInsights: CrashTestInsights;
  systemRiskBreakdown: SystemRiskBreakdown[];
  predictedFailures: PredictedFailure[];
  severityScore: number;
  recommendedActions: RecommendedAction[];
  rawData: NhtsaData;
}

function getEmptyIntelligenceReport(
  vehicleId: string,
  vin: string | null,
  make: string,
  model: string,
  year: number,
  message: string
): NHTSAIntelligenceReport {
  return {
    available: false,
    message,
    vehicleId,
    make,
    model,
    year,
    vin,
    generatedAt: new Date(),
    recallSummary: {
      totalCount: 0,
      activeCount: 0,
      criticalCount: 0,
      categories: [],
      recentRecalls: [],
      severityLevel: 'none',
    },
    complaintTrends: {
      totalComplaints: 0,
      crashesReported: 0,
      firesReported: 0,
      injuriesReported: 0,
      deathsReported: 0,
      topComponents: [],
      trendDirection: 'stable',
      recentComplaints: [],
    },
    investigationRisk: {
      activeInvestigations: 0,
      closedInvestigations: 0,
      totalUnitsAffected: 0,
      riskLevel: 'none',
      investigations: [],
    },
    tsbImpact: {
      totalBulletins: 0,
      categories: [],
      recentBulletins: [],
      impactLevel: 'none',
    },
    safetyScoreImpact: {
      overallScore: 0,
      frontCrashScore: 0,
      sideCrashScore: 0,
      rolloverScore: 0,
      weakestArea: '',
      rating: null,
    },
    crashTestInsights: {
      overallRating: 'Not Available',
      vulnerabilities: [],
      strengths: [],
      rolloverRisk: 0,
      crashTest: null,
    },
    systemRiskBreakdown: [],
    predictedFailures: [],
    severityScore: 0,
    recommendedActions: [],
    rawData: getEmptyNhtsaData(),
  };
}

export async function buildNHTSAIntelligence(
  vehicleId: string,
  vin: string | null,
  make: string,
  model: string,
  year: number
): Promise<NHTSAIntelligenceReport> {
  if (!isValidVin(vin)) {
    console.log(`[NHTSA Intelligence] Skipping report - VIN required (got: ${vin || 'null'})`);
    return getEmptyIntelligenceReport(
      vehicleId,
      vin,
      make,
      model,
      year,
      'VIN required for NHTSA Safety Intelligence. Enter a valid 17-character VIN to enable real recall data and safety analysis.'
    );
  }

  try {
    console.log(`[NHTSA Intelligence] Building report for ${year} ${make} ${model} (VIN: ${vin})`);
    
    const rawData = await fetchAllNhtsaData(vin, make, model, year);
    
    const recallSummary = summarizeRecalls(rawData.recalls);
    const complaintTrends = analyzeComplaintPatterns(rawData.complaints);
    const investigationRisk = evaluateInvestigationHazards(rawData.investigations);
    const tsbImpact = interpretTSBs(rawData.communications);
    const safetyScoreImpact = computeSafetyRatingScore(rawData.safetyRatings);
    const crashTestInsights = extractCrashTestVulnerabilities(rawData.crashTests);
    const systemRiskBreakdown = assessSystemFailures(
      rawData.complaints,
      rawData.recalls,
      rawData.investigations,
      rawData.communications
    );
    const predictedFailures = predictFutureFailures(rawData.complaints, rawData.recalls);
    const severityScore = computeOverallRiskScore(
      recallSummary,
      complaintTrends,
      investigationRisk,
      safetyScoreImpact
    );
    const recommendedActions = generateRecommendedMaintenance(
      systemRiskBreakdown,
      predictedFailures,
      recallSummary,
      complaintTrends
    );

    return {
      available: true,
      vehicleId,
      make,
      model,
      year,
      vin,
      generatedAt: new Date(),
      recallSummary,
      complaintTrends,
      investigationRisk,
      tsbImpact,
      safetyScoreImpact,
      crashTestInsights,
      systemRiskBreakdown,
      predictedFailures,
      severityScore,
      recommendedActions,
      rawData,
    };
  } catch (error: any) {
    console.error(`[NHTSA Intelligence] Error building report for ${year} ${make} ${model}:`, error?.message || error);
    return getEmptyIntelligenceReport(
      vehicleId,
      vin,
      make,
      model,
      year,
      'NHTSA data temporarily unavailable. Safety analysis will be available when the service is restored.'
    );
  }
}

function summarizeRecalls(recalls: NhtsaRecall[]): RecallSummary {
  if (!recalls || recalls.length === 0) {
    return {
      totalCount: 0,
      activeCount: 0,
      criticalCount: 0,
      categories: [],
      recentRecalls: [],
      severityLevel: 'none',
    };
  }

  const criticalKeywords = ['fire', 'crash', 'death', 'fatal', 'explosion', 'rollover'];
  const categories: Record<string, number> = {};
  let criticalCount = 0;

  for (const recall of recalls) {
    const component = recall.component || 'Other';
    categories[component] = (categories[component] || 0) + 1;
    
    const text = `${recall.summary} ${recall.consequence}`.toLowerCase();
    if (criticalKeywords.some(kw => text.includes(kw))) {
      criticalCount++;
    }
  }

  const sortedCategories = Object.entries(categories)
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count);

  let severityLevel: RecallSummary['severityLevel'] = 'none';
  if (criticalCount > 0) severityLevel = 'critical';
  else if (recalls.length > 5) severityLevel = 'high';
  else if (recalls.length > 2) severityLevel = 'medium';
  else if (recalls.length > 0) severityLevel = 'low';

  return {
    totalCount: recalls.length,
    activeCount: recalls.length,
    criticalCount,
    categories: sortedCategories,
    recentRecalls: recalls.slice(0, 5),
    severityLevel,
  };
}

function analyzeComplaintPatterns(complaints: NhtsaComplaint[]): ComplaintTrends {
  if (!complaints || complaints.length === 0) {
    return {
      totalComplaints: 0,
      crashesReported: 0,
      firesReported: 0,
      injuriesReported: 0,
      deathsReported: 0,
      topComponents: [],
      trendDirection: 'stable',
      recentComplaints: [],
    };
  }

  const componentCounts: Record<string, { count: number; severity: number }> = {};
  let crashes = 0;
  let fires = 0;
  let injuries = 0;
  let deaths = 0;

  for (const complaint of complaints) {
    if (complaint.crash) crashes++;
    if (complaint.fire) fires++;
    injuries += complaint.numberOfInjuries;
    deaths += complaint.numberOfDeaths;

    const component = complaint.components || 'Other';
    if (!componentCounts[component]) {
      componentCounts[component] = { count: 0, severity: 0 };
    }
    componentCounts[component].count++;
    if (complaint.crash || complaint.fire) {
      componentCounts[component].severity += 3;
    } else if (complaint.numberOfInjuries > 0) {
      componentCounts[component].severity += 2;
    } else {
      componentCounts[component].severity += 1;
    }
  }

  const topComponents = Object.entries(componentCounts)
    .map(([component, data]) => ({
      component,
      count: data.count,
      severity: Math.round(data.severity / data.count),
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  return {
    totalComplaints: complaints.length,
    crashesReported: crashes,
    firesReported: fires,
    injuriesReported: injuries,
    deathsReported: deaths,
    topComponents,
    trendDirection: complaints.length > 20 ? 'increasing' : 'stable',
    recentComplaints: complaints.slice(0, 5),
  };
}

function evaluateInvestigationHazards(investigations: NhtsaInvestigation[]): InvestigationRisk {
  if (!investigations || investigations.length === 0) {
    return {
      activeInvestigations: 0,
      closedInvestigations: 0,
      totalUnitsAffected: 0,
      riskLevel: 'none',
      investigations: [],
    };
  }

  let active = 0;
  let closed = 0;
  let totalUnits = 0;

  for (const inv of investigations) {
    if (inv.closedDate) {
      closed++;
    } else {
      active++;
    }
    totalUnits += inv.potentialNumberOfUnitsAffected;
  }

  let riskLevel: InvestigationRisk['riskLevel'] = 'none';
  if (active > 2) riskLevel = 'critical';
  else if (active > 0) riskLevel = 'high';
  else if (closed > 3) riskLevel = 'medium';
  else if (closed > 0) riskLevel = 'low';

  return {
    activeInvestigations: active,
    closedInvestigations: closed,
    totalUnitsAffected: totalUnits,
    riskLevel,
    investigations,
  };
}

function interpretTSBs(communications: NhtsaCommunication[]): TSBImpact {
  if (!communications || communications.length === 0) {
    return {
      totalBulletins: 0,
      categories: [],
      recentBulletins: [],
      impactLevel: 'none',
    };
  }

  const categories: Record<string, number> = {};
  for (const comm of communications) {
    const component = comm.components || 'General';
    categories[component] = (categories[component] || 0) + 1;
  }

  const sortedCategories = Object.entries(categories)
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count);

  let impactLevel: TSBImpact['impactLevel'] = 'none';
  if (communications.length > 10) impactLevel = 'high';
  else if (communications.length > 5) impactLevel = 'medium';
  else if (communications.length > 0) impactLevel = 'low';

  return {
    totalBulletins: communications.length,
    categories: sortedCategories,
    recentBulletins: communications.slice(0, 5),
    impactLevel,
  };
}

function computeSafetyRatingScore(ratings: NhtsaSafetyRating | null): SafetyScoreImpact {
  if (!ratings) {
    return {
      overallScore: 50,
      frontCrashScore: 50,
      sideCrashScore: 50,
      rolloverScore: 50,
      weakestArea: 'Unknown',
      rating: null,
    };
  }

  const parseRating = (r: string): number => {
    const num = parseInt(r);
    return isNaN(num) ? 3 : num;
  };

  const overall = parseRating(ratings.overallRating) * 20;
  const front = parseRating(ratings.frontCrashRating) * 20;
  const side = parseRating(ratings.sideCrashRating) * 20;
  const rollover = parseRating(ratings.rolloverRating) * 20;

  const scores = [
    { area: 'Front Crash', score: front },
    { area: 'Side Crash', score: side },
    { area: 'Rollover', score: rollover },
  ];
  const weakest = scores.sort((a, b) => a.score - b.score)[0];

  return {
    overallScore: overall,
    frontCrashScore: front,
    sideCrashScore: side,
    rolloverScore: rollover,
    weakestArea: weakest.area,
    rating: ratings,
  };
}

function extractCrashTestVulnerabilities(crashTest: NhtsaCrashTest | null): CrashTestInsights {
  if (!crashTest) {
    return {
      overallRating: 'Not Rated',
      vulnerabilities: [],
      strengths: [],
      rolloverRisk: 0,
      crashTest: null,
    };
  }

  const vulnerabilities: string[] = [];
  const strengths: string[] = [];
  const parseRating = (r: string): number => parseInt(r) || 0;

  if (parseRating(crashTest.frontCrashDriverside) < 4) {
    vulnerabilities.push('Front crash protection for driver below average');
  } else if (parseRating(crashTest.frontCrashDriverside) === 5) {
    strengths.push('Excellent front crash protection for driver');
  }

  if (parseRating(crashTest.sideCrashDriverside) < 4) {
    vulnerabilities.push('Side crash protection below average');
  } else if (parseRating(crashTest.sideCrashDriverside) === 5) {
    strengths.push('Excellent side crash protection');
  }

  if (crashTest.rolloverPossibility > 20) {
    vulnerabilities.push(`Elevated rollover risk (${crashTest.rolloverPossibility}%)`);
  }

  return {
    overallRating: crashTest.overallRating,
    vulnerabilities,
    strengths,
    rolloverRisk: crashTest.rolloverPossibility,
    crashTest,
  };
}

function assessSystemFailures(
  complaints: NhtsaComplaint[],
  recalls: NhtsaRecall[],
  investigations: NhtsaInvestigation[],
  communications: NhtsaCommunication[]
): SystemRiskBreakdown[] {
  const systemMap: Record<string, SystemRiskBreakdown> = {};

  const addToSystem = (
    component: string,
    type: 'complaint' | 'recall' | 'investigation' | 'tsb',
    severity: number = 1
  ) => {
    const system = normalizeSystem(component);
    if (!systemMap[system]) {
      systemMap[system] = {
        system,
        riskScore: 0,
        complaintCount: 0,
        recallCount: 0,
        investigationCount: 0,
        tsbCount: 0,
        priority: 'low',
      };
    }

    switch (type) {
      case 'complaint':
        systemMap[system].complaintCount++;
        systemMap[system].riskScore += severity;
        break;
      case 'recall':
        systemMap[system].recallCount++;
        systemMap[system].riskScore += severity * 3;
        break;
      case 'investigation':
        systemMap[system].investigationCount++;
        systemMap[system].riskScore += severity * 5;
        break;
      case 'tsb':
        systemMap[system].tsbCount++;
        systemMap[system].riskScore += severity * 0.5;
        break;
    }
  };

  for (const c of complaints) {
    const severity = c.crash || c.fire ? 3 : c.numberOfInjuries > 0 ? 2 : 1;
    addToSystem(c.components, 'complaint', severity);
  }

  for (const r of recalls) {
    addToSystem(r.component, 'recall', 2);
  }

  for (const i of investigations) {
    addToSystem(i.components, 'investigation', 3);
  }

  for (const t of communications) {
    addToSystem(t.components, 'tsb', 1);
  }

  for (const key in systemMap) {
    const s = systemMap[key];
    if (s.riskScore > 30) s.priority = 'critical';
    else if (s.riskScore > 15) s.priority = 'high';
    else if (s.riskScore > 5) s.priority = 'medium';
    else s.priority = 'low';
  }

  return Object.values(systemMap)
    .sort((a, b) => b.riskScore - a.riskScore)
    .slice(0, 12);
}

function normalizeSystem(component: string): string {
  if (!component) return 'Other';
  const c = component.toLowerCase();
  
  if (c.includes('brake')) return 'Brakes';
  if (c.includes('engine') || c.includes('motor')) return 'Engine';
  if (c.includes('transmission') || c.includes('transaxle')) return 'Transmission';
  if (c.includes('steer')) return 'Steering';
  if (c.includes('suspension')) return 'Suspension';
  if (c.includes('electrical') || c.includes('battery') || c.includes('wiring')) return 'Electrical';
  if (c.includes('fuel')) return 'Fuel System';
  if (c.includes('airbag') || c.includes('air bag')) return 'Airbags';
  if (c.includes('tire') || c.includes('wheel')) return 'Tires/Wheels';
  if (c.includes('seat')) return 'Seats';
  if (c.includes('door') || c.includes('latch')) return 'Doors/Latches';
  if (c.includes('light') || c.includes('lamp')) return 'Lighting';
  if (c.includes('cool') || c.includes('radiator')) return 'Cooling';
  if (c.includes('exhaust')) return 'Exhaust';
  if (c.includes('belt') || c.includes('seatbelt')) return 'Seatbelts';
  
  return component.split(':')[0].trim() || 'Other';
}

function predictFutureFailures(
  complaints: NhtsaComplaint[],
  recalls: NhtsaRecall[]
): PredictedFailure[] {
  const predictions: PredictedFailure[] = [];
  const componentFrequency: Record<string, number> = {};

  for (const c of complaints) {
    const system = normalizeSystem(c.components);
    componentFrequency[system] = (componentFrequency[system] || 0) + 1;
  }

  for (const r of recalls) {
    const system = normalizeSystem(r.component);
    componentFrequency[system] = (componentFrequency[system] || 0) + 3;
  }

  const sorted = Object.entries(componentFrequency)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  for (const [system, frequency] of sorted) {
    if (frequency >= 3) {
      predictions.push({
        system,
        component: system,
        probability: Math.min(0.9, 0.3 + frequency * 0.05),
        timeframe: frequency > 10 ? '6 months' : frequency > 5 ? '12 months' : '24 months',
        basedOn: `${frequency} reported issues in NHTSA database`,
        confidence: Math.min(95, 50 + frequency * 3),
      });
    }
  }

  return predictions;
}

function computeOverallRiskScore(
  recalls: RecallSummary,
  complaints: ComplaintTrends,
  investigations: InvestigationRisk,
  safety: SafetyScoreImpact
): number {
  let score = 100;

  score -= recalls.totalCount * 5;
  score -= recalls.criticalCount * 10;
  
  score -= Math.min(20, complaints.totalComplaints * 0.5);
  score -= complaints.crashesReported * 5;
  score -= complaints.firesReported * 5;
  score -= complaints.deathsReported * 10;
  
  score -= investigations.activeInvestigations * 10;
  score -= investigations.closedInvestigations * 3;
  
  score -= (100 - safety.overallScore) * 0.2;

  return Math.max(0, Math.min(100, Math.round(score)));
}

function generateRecommendedMaintenance(
  systemRisks: SystemRiskBreakdown[],
  predictions: PredictedFailure[],
  recalls: RecallSummary,
  complaints: ComplaintTrends
): RecommendedAction[] {
  const actions: RecommendedAction[] = [];

  for (const recall of recalls.recentRecalls.slice(0, 3)) {
    actions.push({
      action: `Address recall: ${recall.summary.slice(0, 100)}...`,
      priority: 'immediate',
      reason: `Active NHTSA recall (${recall.campaignNumber})`,
      system: normalizeSystem(recall.component),
      estimatedCost: 0,
    });
  }

  for (const risk of systemRisks.filter(r => r.priority === 'critical' || r.priority === 'high')) {
    actions.push({
      action: `Inspect ${risk.system} system - high complaint/recall frequency detected`,
      priority: risk.priority === 'critical' ? 'urgent' : 'soon',
      reason: `${risk.complaintCount} complaints, ${risk.recallCount} recalls in NHTSA database`,
      system: risk.system,
      estimatedCost: getEstimatedCost(risk.system),
    });
  }

  for (const pred of predictions.slice(0, 3)) {
    if (pred.probability > 0.5) {
      actions.push({
        action: `Proactive ${pred.system} inspection recommended`,
        priority: pred.probability > 0.7 ? 'soon' : 'routine',
        reason: `${Math.round(pred.probability * 100)}% failure probability within ${pred.timeframe}`,
        system: pred.system,
        estimatedCost: getEstimatedCost(pred.system),
      });
    }
  }

  return actions.slice(0, 10);
}

function getEstimatedCost(system: string): number {
  const costs: Record<string, number> = {
    'Brakes': 350,
    'Engine': 800,
    'Transmission': 1200,
    'Steering': 400,
    'Suspension': 500,
    'Electrical': 250,
    'Fuel System': 450,
    'Airbags': 600,
    'Tires/Wheels': 400,
    'Cooling': 300,
    'Exhaust': 350,
  };
  return costs[system] || 200;
}
