
export type Language = 'tr' | 'en' | 'sv';
export type Theme = 'dark' | 'light';

export interface Competitor {
  name: string;
  strengths: string[];
  weaknesses: string[];
  positioning: string;
}

export interface Trend {
  title: string;
  description: string;
  impact: 'Yüksek' | 'Orta' | 'Düşük' | 'High' | 'Medium' | 'Low' | 'Hög' | 'Medel' | 'Låg';
  growthScore: number; 
  growthHistory: number[]; 
  radarMetrics: {
    marketImpact: number;
    techMaturity: number;
    consumerInterest: number;
    scalability: number;
    competitorGap: number;
  };
}

export interface PainPoint {
  title: string;
  description: string;
  intensity: number; 
}

export interface Concept {
  name: string;
  tagline: string;
  description: string;
  features: string[];
  valueProposition: string;
}

export interface BrandInsights {
  targetAudience: {
    segments: string[];
    demographics: string;
    psychographics: string;
    industryBenchmarkComparison: string;
  };
  pricingStrategy: {
    tier: string;
    averagePriceRange: string;
    valuePerception: string;
    valuePerceptionDetail: string;
    intangibleBenefits: string[];
    positioningVsCompetitors: string;
  };
  sentimentAnalysis: {
    overall: string;
    customerFeedbackSummary: string;
    topComplaints: string[];
    topPraises: string[];
  };
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface MarketAnalysis {
  trends: Trend[];
  painPoints: PainPoint[];
  competitors: Competitor[];
  concept: Concept;
  brandInsights?: BrandInsights;
  sources?: GroundingSource[];
}

export interface Swot {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
}

export interface Differentiation {
  customerExperience: string;
  technology: string;
}

export interface StrategyAnalysis {
  swot: Swot;
  differentiation: Differentiation;
  usp: string;
  uspRationale: string;
}

export interface RoadmapPhase {
  period: string;
  title: string;
  goals: string[];
}

export interface GTMStrategy {
  channels: string[];
  pricingModel: string;
  targetAudience: string;
}

export interface ExecutionPlan {
  roadmap: RoadmapPhase[];
  gtm: GTMStrategy;
}

export interface MarketingAnalysis {
  targetMarket: {
    segments: {
      name: string;
      description: string;
      size: string;
      priority: 'Yüksek' | 'Orta' | 'Düşük' | 'High' | 'Medium' | 'Low';
    }[];
    idealCustomerProfile: string;
    marketSize: string;
  };
  marketingStrategy: {
    channels: {
      name: string;
      strategy: string;
      expectedROI: string;
    }[];
    positioningStatement: string;
    keyMessages: string[];
  };
  pricingBehavior: {
    model: string;
    strategy: string;
    psychologicalPricing: string;
    competitorComparison: string;
  };
}

export interface SavedSession {
  id: string;
  sector: string;
  analysis: MarketAnalysis;
  strategy: StrategyAnalysis | null;
  marketing: MarketingAnalysis | null;
  execution: ExecutionPlan | null;
  timestamp: number;
}

export enum MarketingState {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}

export enum AppState {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}

export enum StrategyState {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}

export enum ExecutionState {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}
