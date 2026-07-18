
import React from 'react';
import { MarketingAnalysis } from '../types';
import { Target, Users, DollarSign, TrendingUp, CheckCircle2, MessageSquare, Layers } from 'lucide-react';

interface MarketingDisplayProps {
  data: MarketingAnalysis;
  t: any;
}

const MarketingDisplay: React.FC<MarketingDisplayProps> = ({ data, t }) => {
  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Target Market Section */}
      <section>
        <div className="flex items-center space-x-3 mb-8">
          <div className="p-2 bg-brand-500/10 rounded-xl text-brand-400">
            <Target className="w-6 h-6" />
          </div>
          <h3 className="text-2xl font-display font-bold text-slate-900 dark:text-white">Hedef Pazar Analizi</h3>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="glass-panel p-8 rounded-3xl border border-slate-200 dark:border-slate-800">
            <h4 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-6 flex items-center">
              <Users className="w-4 h-4 mr-2" /> Pazar Segmentleri
            </h4>
            <div className="space-y-4">
              {data.targetMarket.segments.map((segment, i) => (
                <div key={i} className="p-4 bg-slate-50 dark:bg-slate-950/50 rounded-2xl border border-slate-200 dark:border-slate-800">
                  <div className="flex justify-between items-start mb-2">
                    <h5 className="font-bold text-slate-900 dark:text-white">{segment.name}</h5>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      segment.priority === 'Yüksek' || segment.priority === 'High' 
                        ? 'bg-red-500/10 text-red-500' 
                        : 'bg-brand-500/10 text-brand-500'
                    }`}>
                      {segment.priority}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">{segment.description}</p>
                  <div className="text-[10px] font-mono text-slate-500">Tahmini Boyut: {segment.size}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div className="glass-panel p-8 rounded-3xl border border-slate-200 dark:border-slate-800">
              <h4 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">İdeal Müşteri Profili (ICP)</h4>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed italic">
                "{data.targetMarket.idealCustomerProfile}"
              </p>
            </div>
            <div className="glass-panel p-8 rounded-3xl border border-slate-200 dark:border-slate-800 bg-brand-500/5">
              <h4 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-2">Toplam Pazar Boyutu</h4>
              <div className="text-3xl font-display font-bold text-brand-500">{data.targetMarket.marketSize}</div>
            </div>
          </div>
        </div>
      </section>

      {/* Marketing Strategy Section */}
      <section>
        <div className="flex items-center space-x-3 mb-8">
          <div className="p-2 bg-purple-500/10 rounded-xl text-purple-400">
            <TrendingUp className="w-6 h-6" />
          </div>
          <h3 className="text-2xl font-display font-bold text-slate-900 dark:text-white">Pazarlama Stratejisi</h3>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {data.marketingStrategy.channels.map((channel, i) => (
            <div key={i} className="glass-panel p-6 rounded-3xl border border-slate-200 dark:border-slate-800 hover:border-purple-500/30 transition-all">
              <div className="flex items-center justify-between mb-4">
                <h5 className="font-bold text-slate-900 dark:text-white">{channel.name}</h5>
                <div className="text-[10px] font-bold text-purple-500 uppercase tracking-widest">ROI: {channel.expectedROI}</div>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400">{channel.strategy}</p>
            </div>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="glass-panel p-8 rounded-3xl border border-slate-200 dark:border-slate-800">
            <h4 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center">
              <Layers className="w-4 h-4 mr-2" /> Konumlandırma Mesajı
            </h4>
            <p className="text-lg font-display font-medium text-slate-800 dark:text-slate-200 leading-relaxed">
              {data.marketingStrategy.positioningStatement}
            </p>
          </div>
          <div className="glass-panel p-8 rounded-3xl border border-slate-200 dark:border-slate-800">
            <h4 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center">
              <MessageSquare className="w-4 h-4 mr-2" /> Temel Mesajlar
            </h4>
            <ul className="space-y-3">
              {data.marketingStrategy.keyMessages.map((msg, i) => (
                <li key={i} className="flex items-start space-x-3 text-sm text-slate-600 dark:text-slate-400">
                  <CheckCircle2 className="w-5 h-5 text-purple-500 shrink-0 mt-0.5" />
                  <span>{msg}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Pricing Behavior Section */}
      <section>
        <div className="flex items-center space-x-3 mb-8">
          <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-400">
            <DollarSign className="w-6 h-6" />
          </div>
          <h3 className="text-2xl font-display font-bold text-slate-900 dark:text-white">Fiyatlama Davranışı</h3>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div className="glass-panel p-8 rounded-3xl border border-slate-200 dark:border-slate-800">
              <h4 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-2">Fiyatlama Modeli</h4>
              <div className="text-xl font-bold text-slate-900 dark:text-white mb-4">{data.pricingBehavior.model}</div>
              <p className="text-sm text-slate-600 dark:text-slate-400">{data.pricingBehavior.strategy}</p>
            </div>
            <div className="glass-panel p-8 rounded-3xl border border-slate-200 dark:border-slate-800 bg-emerald-500/5">
              <h4 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-2">Psikolojik Fiyatlama</h4>
              <p className="text-slate-700 dark:text-slate-300">{data.pricingBehavior.psychologicalPricing}</p>
            </div>
          </div>
          <div className="glass-panel p-8 rounded-3xl border border-slate-200 dark:border-slate-800 flex flex-col justify-center">
            <h4 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">Rakip Karşılaştırması</h4>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              {data.pricingBehavior.competitorComparison}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default MarketingDisplay;
