
import { GoogleGenAI, Type } from "@google/genai";
import { MarketAnalysis, StrategyAnalysis, ExecutionPlan, MarketingAnalysis, Language } from "../types";

const MODEL_NAME = "gemini-3.1-pro-preview";

const getSystemInstruction = (lang: Language) => {
  const langNames: Record<Language, string> = {
    'tr': 'Türkçe',
    'en': 'English',
    'sv': 'Swedish (Svenska)'
  };

  return `You are the world's best brand and market strategist. Use Google Search to scan the internet for the current status of the brand/sector.
  Compare target audience with industry standards (industryBenchmarkComparison).
  Elaborate on value perception (valuePerceptionDetail) in terms of tangible and intangible benefits.
  'intangibleBenefits' list must include psychological values beyond physical features.
  CRITICAL: You MUST respond in ${langNames[lang]}. All content in the JSON must be in ${langNames[lang]}.`;
};

const analysisSchema = {
  type: Type.OBJECT,
  properties: {
    trends: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          impact: { type: Type.STRING },
          growthScore: { type: Type.INTEGER },
          growthHistory: { type: Type.ARRAY, items: { type: Type.INTEGER } },
          radarMetrics: {
            type: Type.OBJECT,
            properties: {
              marketImpact: { type: Type.INTEGER },
              techMaturity: { type: Type.INTEGER },
              consumerInterest: { type: Type.INTEGER },
              scalability: { type: Type.INTEGER },
              competitorGap: { type: Type.INTEGER }
            },
            required: ["marketImpact", "techMaturity", "consumerInterest", "scalability", "competitorGap"]
          }
        },
        required: ["title", "description", "impact", "growthScore", "growthHistory", "radarMetrics"]
      }
    },
    painPoints: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          intensity: { type: Type.INTEGER }
        },
        required: ["title", "description", "intensity"]
      }
    },
    competitors: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          positioning: { type: Type.STRING },
          strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
          weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["name", "positioning", "strengths", "weaknesses"]
      }
    },
    concept: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING },
        tagline: { type: Type.STRING },
        description: { type: Type.STRING },
        features: { type: Type.ARRAY, items: { type: Type.STRING } },
        valueProposition: { type: Type.STRING }
      },
      required: ["name", "tagline", "description", "features", "valueProposition"]
    },
    brandInsights: {
      type: Type.OBJECT,
      properties: {
        targetAudience: {
          type: Type.OBJECT,
          properties: {
            segments: { type: Type.ARRAY, items: { type: Type.STRING } },
            demographics: { type: Type.STRING },
            psychographics: { type: Type.STRING },
            industryBenchmarkComparison: { type: Type.STRING }
          },
          required: ["segments", "demographics", "psychographics", "industryBenchmarkComparison"]
        },
        pricingStrategy: {
          type: Type.OBJECT,
          properties: {
            tier: { type: Type.STRING },
            averagePriceRange: { type: Type.STRING },
            valuePerception: { type: Type.STRING },
            valuePerceptionDetail: { type: Type.STRING },
            intangibleBenefits: { type: Type.ARRAY, items: { type: Type.STRING } },
            positioningVsCompetitors: { type: Type.STRING }
          },
          required: ["tier", "averagePriceRange", "valuePerception", "valuePerceptionDetail", "intangibleBenefits", "positioningVsCompetitors"]
        },
        sentimentAnalysis: {
          type: Type.OBJECT,
          properties: {
            overall: { type: Type.STRING },
            customerFeedbackSummary: { type: Type.STRING },
            topComplaints: { type: Type.ARRAY, items: { type: Type.STRING } },
            topPraises: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["overall", "customerFeedbackSummary", "topComplaints", "topPraises"]
        }
      },
      required: ["targetAudience", "pricingStrategy", "sentimentAnalysis"]
    }
  },
  required: ["trends", "painPoints", "competitors", "concept", "brandInsights"]
};

const strategySchema = {
  type: Type.OBJECT,
  properties: {
    swot: {
      type: Type.OBJECT,
      properties: {
        strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
        weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
        opportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
        threats: { type: Type.ARRAY, items: { type: Type.STRING } }
      },
      required: ["strengths", "weaknesses", "opportunities", "threats"]
    },
    differentiation: {
      type: Type.OBJECT,
      properties: {
        customerExperience: { type: Type.STRING },
        technology: { type: Type.STRING }
      },
      required: ["customerExperience", "technology"]
    },
    usp: { type: Type.STRING },
    uspRationale: { type: Type.STRING }
  },
  required: ["swot", "differentiation", "usp", "uspRationale"]
};

const executionSchema = {
  type: Type.OBJECT,
  properties: {
    roadmap: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          period: { type: Type.STRING },
          title: { type: Type.STRING },
          goals: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["period", "title", "goals"]
      }
    },
    gtm: {
      type: Type.OBJECT,
      properties: {
        channels: { type: Type.ARRAY, items: { type: Type.STRING } },
        pricingModel: { type: Type.STRING },
        targetAudience: { type: Type.STRING }
      },
      required: ["channels", "pricingModel", "targetAudience"]
    }
  },
  required: ["roadmap", "gtm"]
};

const marketingSchema = {
  type: Type.OBJECT,
  properties: {
    targetMarket: {
      type: Type.OBJECT,
      properties: {
        segments: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              description: { type: Type.STRING },
              size: { type: Type.STRING },
              priority: { type: Type.STRING }
            },
            required: ["name", "description", "size", "priority"]
          }
        },
        idealCustomerProfile: { type: Type.STRING },
        marketSize: { type: Type.STRING }
      },
      required: ["segments", "idealCustomerProfile", "marketSize"]
    },
    marketingStrategy: {
      type: Type.OBJECT,
      properties: {
        channels: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              strategy: { type: Type.STRING },
              expectedROI: { type: Type.STRING }
            },
            required: ["name", "strategy", "expectedROI"]
          }
        },
        positioningStatement: { type: Type.STRING },
        keyMessages: { type: Type.ARRAY, items: { type: Type.STRING } }
      },
      required: ["channels", "positioningStatement", "keyMessages"]
    },
    pricingBehavior: {
      type: Type.OBJECT,
      properties: {
        model: { type: Type.STRING },
        strategy: { type: Type.STRING },
        psychologicalPricing: { type: Type.STRING },
        competitorComparison: { type: Type.STRING }
      },
      required: ["model", "strategy", "psychologicalPricing", "competitorComparison"]
    }
  },
  required: ["targetMarket", "marketingStrategy", "pricingBehavior"]
};

export const analyzeMarket = async (input: string, lang: Language = 'tr'): Promise<MarketAnalysis> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: `Analyze this brand or sector: "${input}". 
    Focus on 2026 trends and projections.
    1. Competitor positioning (at least 3 direct competitors).
    2. Deep Target Audience Benchmarking: Compare the segments specifically against standard industry averages.
    3. Comprehensive Value Perception: Explain exactly WHY customers feel this product is worth its price.
    Identify at least 3 intangible benefits.`,
    config: {
      systemInstruction: getSystemInstruction(lang),
      responseMimeType: "application/json",
      responseSchema: analysisSchema,
      tools: [{ googleSearch: {} }]
    }
  });

  const analysis = JSON.parse(response.text) as MarketAnalysis;
  
  const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
    title: chunk.web?.title || 'Source',
    uri: chunk.web?.uri || ''
  })).filter((s: any) => s.uri) || [];

  return { ...analysis, sources };
};

export const generateStrategy = async (sector: string, marketData: MarketAnalysis, lang: Language = 'tr'): Promise<StrategyAnalysis> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: `Generate a SWOT and USP strategy for ${marketData.concept.name} in the ${sector} market. Use the competitor data: ${JSON.stringify(marketData.competitors)} and insights: ${JSON.stringify(marketData.brandInsights)}. 
    Respond in ${lang === 'tr' ? 'Turkish' : lang === 'sv' ? 'Swedish' : 'English'}.`,
    config: {
      systemInstruction: `You are a strategic consultant. Provide SWOT, USP, and USP Rationale in ${lang === 'tr' ? 'Turkish' : lang === 'sv' ? 'Swedish' : 'English'}. Include how to exploit competitor weaknesses. Return JSON format.`,
      responseMimeType: "application/json",
      responseSchema: strategySchema
    }
  });
  return JSON.parse(response.text) as StrategyAnalysis;
};

export const generateExecutionPlan = async (sector: string, concept: any, lang: Language = 'tr'): Promise<ExecutionPlan> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: `Create a 6-month roadmap for 2026 for: ${JSON.stringify(concept)}. Target sector: ${sector}. Respond in ${lang === 'tr' ? 'Turkish' : lang === 'sv' ? 'Swedish' : 'English'}.`,
    config: {
      systemInstruction: `You are an Operations Expert. Provide roadmap and GTM strategy in ${lang === 'tr' ? 'Turkish' : lang === 'sv' ? 'Swedish' : 'English'}. Return JSON format.`,
      responseMimeType: "application/json",
      responseSchema: executionSchema
    }
  });
  return JSON.parse(response.text) as ExecutionPlan;
};

export const generateMarketingAnalysis = async (sector: string, marketData: MarketAnalysis, lang: Language = 'tr'): Promise<MarketingAnalysis> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: `Analyze target market, marketing strategy, and pricing behavior for ${marketData.concept.name} in ${sector}. 
    Use market data: ${JSON.stringify(marketData)}.
    Respond in ${lang === 'tr' ? 'Turkish' : lang === 'sv' ? 'Swedish' : 'English'}.`,
    config: {
      systemInstruction: `You are a Marketing and Pricing Specialist. Provide detailed target market segments, marketing channels, and pricing behavior analysis in ${lang === 'tr' ? 'Turkish' : lang === 'sv' ? 'Swedish' : 'English'}. Return JSON format.`,
      responseMimeType: "application/json",
      responseSchema: marketingSchema
    }
  });
  return JSON.parse(response.text) as MarketingAnalysis;
};
