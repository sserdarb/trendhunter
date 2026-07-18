
import React from 'react';
import { MarketAnalysis, Trend, PainPoint, StrategyAnalysis, StrategyState, Competitor } from '../types';
import { 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle2, 
  Zap,
  Target,
  Trophy,
  Users,
  DollarSign,
  MessageSquare,
  ThumbsUp,
  ThumbsDown,
  ExternalLink,
  ShieldAlert,
  Sword,
  MapPin,
  Scale,
  Lightbulb,
  Info,
  ShieldCheck,
  Cpu,
  BarChart4,
  Gem,
  ArrowRight,
  Award,
  Clock,
  Heart,
  Shield,
  Sparkles
} from 'lucide-react';
import TrendChart from './TrendChart';

interface AnalysisDisplayProps {
  data: MarketAnalysis;
  sector: string;
  strategyData: StrategyAnalysis | null;
  strategyState: StrategyState;
  onGenerateStrategy: () => void;
  t: any;
}

const AnalysisDisplay: React.FC<AnalysisDisplayProps> = ({ 
  data, 
  sector, 
  strategyData, 
  strategyState, 
  onGenerateStrategy,
  t
}) => {
  const brand = data.brandInsights;

  const getIntangibleIcon = (benefit: string) => {
    const text = benefit.toLowerCase();
    if (text.includes('statü') || text.includes('itibar') || text.includes('status')) return <Award className="w-3.5 h-3.5" />;
    if (text.includes('zaman') || text.includes('hız') || text.includes('time')) return <Clock className="w-3.5 h-3.5" />;
    if (text.includes('güven') || text.includes('huzur') || text.includes('safety')) return <ShieldCheck className="w-3.5 h-3.5" />;
    if (text.includes('duygu') || text.includes('his') || text.includes('love')) return <Heart className="w-3.5 h-3.5" />;
    if (text.includes('ayrıcalık') || text.includes('özel') || text.includes('exclusive')) return <Gem className="w-3.5 h-3.5" />;
    return <Sparkles className="w-3.5 h-3.5" />;
  };

  return (
    <div className="space-y-12 animate-fade-in pb-20">
      
      <div className="text-center space-y-4">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-brand-100 dark:bg-brand-900/50 border border-brand-200 dark:border-brand-700 text-brand-700 dark:text-brand-300 text-sm">
          <Target className="w-4 h-4" />
          <span>{t.analysis.intelligenceReport}</span>
        </div>
        <h2 className="text-3xl md:text-5xl font-bold text-slate-900 dark:text-white font-display">
          <span className="gradient-text capitalize">{sector}</span>
        </h2>
      </div>

      {brand && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-panel p-6 rounded-2xl border-t-4 border-t-brand-500 shadow-xl flex flex-col group hover:scale-[1.01] transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <Users className="w-5 h-5 text-brand-600 dark:text-brand-400" />
                <h4 className="font-bold text-slate-900 dark:text-white">{t.analysis.audience}</h4>
              </div>
            </div>
            
            <div className="space-y-4 flex-1">
              <div className="flex flex-wrap gap-2">
                {brand.targetAudience?.segments?.map((s, i) => (
                  <span key={i} className="px-2 py-0.5 bg-brand-500/10 text-brand-600 dark:text-brand-300 text-[10px] rounded-full border border-brand-500/20 font-mono">{s}</span>
                ))}
              </div>
              <div className="space-y-3">
                <div className="bg-slate-50 dark:bg-slate-900/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed italic">{brand.targetAudience?.psychographics}</p>
                </div>
                <div className="p-3 bg-brand-500/[0.03] rounded-xl border border-brand-500/10">
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed font-medium">{brand.targetAudience?.industryBenchmarkComparison}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="glass-panel p-6 rounded-2xl border-t-4 border-t-yellow-500 shadow-xl flex flex-col group hover:scale-[1.01] transition-all">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <DollarSign className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
                <h4 className="font-bold text-slate-900 dark:text-white">{t.analysis.pricingValue}</h4>
              </div>
              <Gem className="w-4 h-4 text-yellow-500" />
            </div>
            <div className="space-y-4 flex-1">
              <div className="flex justify-between items-center p-2.5 bg-yellow-500/5 rounded-xl border border-yellow-500/10">
                <div className="text-sm font-bold text-yellow-600 dark:text-yellow-500">{brand.pricingStrategy?.tier}</div>
                <span className="text-[10px] text-slate-500 font-mono bg-white dark:bg-slate-950 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-800">{brand.pricingStrategy?.averagePriceRange}</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {brand.pricingStrategy?.intangibleBenefits?.map((benefit, i) => (
                  <div key={i} className="flex items-center space-x-2 bg-slate-50 dark:bg-slate-900/80 p-2 rounded-lg border border-slate-100 dark:border-slate-800">
                    <div className="text-yellow-600 dark:text-yellow-500 shrink-0">{getIntangibleIcon(benefit)}</div>
                    <span className="text-[10px] text-slate-600 dark:text-slate-300 truncate font-medium">{benefit}</span>
                  </div>
                ))}
              </div>
              <div className="p-4 bg-yellow-500/[0.03] rounded-2xl border border-yellow-500/10 shadow-inner">
                <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">{brand.pricingStrategy?.valuePerceptionDetail}</p>
              </div>
            </div>
          </div>

          <div className="glass-panel p-6 rounded-2xl border-t-4 border-t-purple-500 shadow-xl flex flex-col group hover:scale-[1.01] transition-all">
            <div className="flex items-center space-x-3 mb-4">
              <MessageSquare className="w-5 h-5 text-purple-600 dark:text-purple-400" />
              <h4 className="font-bold text-slate-900 dark:text-white">{t.analysis.sentiment}</h4>
            </div>
            <div className="space-y-4 flex-1">
               <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-900/50 p-2 rounded-lg border border-slate-100 dark:border-slate-800">
                 <div className="flex items-center space-x-2">
                    <div className={`w-2.5 h-2.5 rounded-full ${brand.sentimentAnalysis?.overall?.includes('Pozitif') || brand.sentimentAnalysis?.overall?.includes('Positive') ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
                    <span className="text-xs font-black text-slate-700 dark:text-slate-200 uppercase tracking-widest">{brand.sentimentAnalysis?.overall}</span>
                 </div>
               </div>
               <div className="space-y-2">
                 {brand.sentimentAnalysis?.topPraises?.slice(0, 2).map((p, i) => (
                   <div key={i} className="bg-green-500/5 p-2.5 rounded-lg text-[11px] text-slate-600 dark:text-slate-300 italic border border-green-500/10">"{p}"</div>
                 ))}
                 {brand.sentimentAnalysis?.topComplaints?.slice(0, 2).map((p, i) => (
                   <div key={i} className="bg-red-500/5 p-2.5 rounded-lg text-[11px] text-slate-600 dark:text-slate-300 italic border border-red-500/10">"{p}"</div>
                 ))}
               </div>
            </div>
          </div>
        </div>
      )}

      {data.competitors && data.competitors.length > 0 && (
        <div className="space-y-6">
          <div className="flex items-center space-x-3 mb-6">
            <div className="p-2 bg-brand-500/10 rounded-xl text-brand-500">
              <Sword className="w-6 h-6" />
            </div>
            <h3 className="text-2xl font-display font-bold text-slate-900 dark:text-white">{t.analysis.realtimeMarketReport}</h3>
          </div>
          
          <div className="overflow-x-auto pb-4">
            <table className="w-full min-w-[800px] border-collapse">
              <thead>
                <tr className="border-b-2 border-slate-200 dark:border-slate-700">
                  <th className="text-left p-4 font-bold text-slate-900 dark:text-white w-1/4">{t.analysis.competitor}</th>
                  <th className="text-left p-4 font-bold text-slate-900 dark:text-white w-1/4">{t.analysis.positioning}</th>
                  <th className="text-left p-4 font-bold text-emerald-600 dark:text-emerald-400 w-1/4">{t.analysis.strengths}</th>
                  <th className="text-left p-4 font-bold text-rose-600 dark:text-rose-400 w-1/4">{t.analysis.weaknesses}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {data.competitors.map((comp, idx) => (
                  <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="p-4 align-top">
                      <div className="font-bold text-slate-900 dark:text-white text-lg">{comp.name}</div>
                    </td>
                    <td className="p-4 align-top">
                      <p className="text-sm text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-900/50 p-3 rounded-xl">{comp.positioning}</p>
                    </td>
                    <td className="p-4 align-top">
                      <ul className="space-y-2">
                        {comp.strengths.map((s, i) => (
                          <li key={i} className="flex items-start text-sm text-slate-600 dark:text-slate-300">
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 mr-2 shrink-0 mt-0.5" />
                            <span>{s}</span>
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td className="p-4 align-top">
                      <ul className="space-y-2">
                        {comp.weaknesses.map((w, i) => (
                          <li key={i} className="flex items-start text-sm text-slate-600 dark:text-slate-300">
                            <AlertTriangle className="w-4 h-4 text-rose-500 mr-2 shrink-0 mt-0.5" />
                            <span>{w}</span>
                          </li>
                        ))}
                      </ul>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {brand?.pricingStrategy?.positioningVsCompetitors && (
            <div className="glass-panel p-6 rounded-2xl border-l-4 border-l-brand-500 mt-4">
              <h4 className="font-bold text-slate-900 dark:text-white mb-2 flex items-center">
                <Target className="w-5 h-5 text-brand-500 mr-2" />
                {t.analysis.strategicPricingDiff}
              </h4>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {brand.pricingStrategy.positioningVsCompetitors}
              </p>
            </div>
          )}
        </div>
      )}

      <div className="max-w-4xl mx-auto">
        <TrendChart trends={data.trends || []} t={t} />
      </div>

      <div className="relative glass-panel rounded-3xl p-6 md:p-12 overflow-hidden border-brand-500/30 border shadow-2xl">
        <div className="absolute top-0 right-0 p-32 bg-brand-500/10 blur-[120px] rounded-full pointer-events-none"></div>
        <div className="relative z-10 grid lg:grid-cols-3 gap-8 md:gap-12">
          <div className="lg:col-span-2 space-y-6 md:space-y-8">
            <h3 className="text-3xl md:text-4xl font-display font-bold text-slate-900 dark:text-white">{data.concept?.name}</h3>
            <p className="text-lg md:text-xl text-brand-600 dark:text-brand-300 italic">"{data.concept?.tagline}"</p>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-base md:text-lg">{data.concept?.description}</p>
            <div className="bg-white dark:bg-slate-900/80 p-4 md:p-6 rounded-2xl border border-slate-200 dark:border-slate-700">
              <p className="text-slate-900 dark:text-white text-base md:text-lg">{data.concept?.valueProposition}</p>
            </div>
          </div>
          <div className="bg-slate-100 dark:bg-slate-950/40 rounded-3xl p-6 md:p-8 border border-slate-200 dark:border-slate-800/50 backdrop-blur-md">
            <h4 className="text-slate-900 dark:text-white font-bold mb-6 flex items-center text-lg"><Zap className="w-5 h-5 text-yellow-500 mr-2" /> {t.analysis.features}</h4>
            <ul className="space-y-4">
              {data.concept?.features?.map((f, i) => (
                <li key={i} className="flex items-start text-sm text-slate-600 dark:text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-brand-500 mr-3 shrink-0 mt-1" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {strategyState === StrategyState.IDLE && (
         <div className="text-center pt-8 no-print">
            <button 
              onClick={onGenerateStrategy}
              className="px-10 py-4 bg-brand-500 text-white font-bold rounded-2xl hover:bg-brand-400 hover:scale-105 transition-all shadow-xl shadow-brand-500/10 flex items-center space-x-2 mx-auto"
            >
              <Target className="w-5 h-5" />
              <span>{t.analysis.generateStrategicStrategy}</span>
            </button>
         </div>
      )}

      {strategyState === StrategyState.SUCCESS && strategyData && (
        <div className="space-y-16 animate-fade-in-up border-t border-slate-200 dark:border-slate-800 pt-16">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="glass-panel p-8 rounded-3xl border-t-4 border-t-emerald-500">
                <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-4">{t.analysis.strengths}</h4>
                <ul className="space-y-2">
                  {strategyData.swot.strengths.map((s, i) => <li key={i} className="text-sm text-slate-600 dark:text-slate-300">• {s}</li>)}
                </ul>
              </div>
              <div className="glass-panel p-8 rounded-3xl border-t-4 border-t-rose-500">
                <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-4">{t.analysis.weaknesses}</h4>
                <ul className="space-y-2">
                  {strategyData.swot.weaknesses.map((s, i) => <li key={i} className="text-sm text-slate-600 dark:text-slate-300">• {s}</li>)}
                </ul>
              </div>
            </div>
            <div className="max-w-5xl mx-auto rounded-3xl md:rounded-[3.3rem] bg-slate-900 p-6 md:p-16 border border-slate-800 shadow-2xl">
              <h3 className="text-2xl md:text-5xl font-display font-bold text-white mb-6 md:mb-8">{strategyData.usp}</h3>
              <p className="text-slate-400 text-base md:text-lg">{strategyData.uspRationale}</p>
            </div>
        </div>
      )}
    </div>
  );
};

export default AnalysisDisplay;
