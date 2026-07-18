
import React from 'react';
import { ExecutionPlan } from '../types';
import { Calendar, Rocket, Users, CreditCard, Send, CheckCircle, FileDown } from 'lucide-react';

interface RoadmapDisplayProps {
  plan: ExecutionPlan;
  onExportPDF?: () => void;
  onExportHTML?: () => void;
  t: any;
}

const RoadmapDisplay: React.FC<RoadmapDisplayProps> = ({ plan, onExportPDF, onExportHTML, t }) => {
  return (
    <div className="space-y-12 animate-fade-in-up">
      <div className="text-center">
        <h2 className="text-3xl font-display font-bold text-white mb-4">{t.roadmap.title}</h2>
        <div className="h-1 w-24 bg-brand-500 mx-auto rounded-full"></div>
      </div>

      {/* GTM Cards */}
      <div className="grid md:grid-cols-3 gap-6">
        <div className="glass-panel p-6 rounded-2xl border-l-4 border-l-brand-400">
          <div className="flex items-center space-x-3 mb-4">
            <Users className="w-5 h-5 text-brand-400" />
            <h4 className="font-bold text-white">{t.roadmap.targetAudience}</h4>
          </div>
          <p className="text-sm text-slate-400">{plan.gtm.targetAudience}</p>
        </div>
        
        <div className="glass-panel p-6 rounded-2xl border-l-4 border-l-purple-400">
          <div className="flex items-center space-x-3 mb-4">
            <CreditCard className="w-5 h-5 text-purple-400" />
            <h4 className="font-bold text-white">{t.roadmap.pricing}</h4>
          </div>
          <p className="text-sm text-slate-400">{plan.gtm.pricingModel}</p>
        </div>

        <div className="glass-panel p-6 rounded-2xl border-l-4 border-l-cyan-400">
          <div className="flex items-center space-x-3 mb-4">
            <Send className="w-5 h-5 text-cyan-400" />
            <h4 className="font-bold text-white">{t.roadmap.channelStrategy}</h4>
          </div>
          <ul className="text-sm text-slate-400 space-y-1">
            {plan.gtm.channels.map((c, i) => (
              <li key={i} className="flex items-center">
                <span className="w-1 h-1 bg-cyan-400 rounded-full mr-2"></span>
                {c}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Vertical Timeline */}
      <div className="relative border-l-2 border-slate-800 ml-4 md:ml-12 space-y-12 pb-12">
        {plan.roadmap.map((phase, idx) => (
          <div key={idx} className="relative pl-8 group">
            <div className="absolute -left-[11px] top-0 w-5 h-5 bg-slate-900 border-2 border-brand-500 rounded-full group-hover:scale-125 transition-transform"></div>
            <div className="glass-panel p-6 rounded-2xl hover:border-brand-500/30 transition-all">
              <div className="flex flex-col md:flex-row md:items-center justify-between mb-4">
                <span className="text-brand-400 font-mono text-xs font-bold uppercase tracking-widest">{phase.period}</span>
                <h4 className="text-xl font-bold text-white">{phase.title}</h4>
              </div>
              <ul className="grid md:grid-cols-2 gap-3">
                {phase.goals.map((goal, i) => (
                  <li key={i} className="flex items-start text-sm text-slate-400">
                    <CheckCircle className="w-4 h-4 text-brand-500 mr-2 shrink-0 mt-0.5" />
                    {goal}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-brand-500/10 border border-brand-500/30 p-6 md:p-8 rounded-3xl text-center no-print">
        <Rocket className="w-12 h-12 text-brand-400 mx-auto mb-4" />
        <h3 className="text-xl md:text-2xl font-bold text-white mb-2">{t.roadmap.readyToAct}</h3>
        <p className="text-sm md:text-base text-slate-400 mb-6">{t.roadmap.readyDesc}</p>
        <div className="flex flex-col md:flex-row items-center justify-center gap-4">
          <button 
            onClick={onExportPDF}
            className="w-full md:w-auto px-8 py-3 bg-brand-500 hover:bg-brand-400 text-white font-bold rounded-xl transition-all shadow-lg shadow-brand-500/20 flex items-center justify-center space-x-2"
          >
            <FileDown className="w-5 h-5" />
            <span>{t.roadmap.downloadPdf}</span>
          </button>
          
          {onExportHTML && (
            <button 
              onClick={onExportHTML}
              className="w-full md:w-auto px-8 py-3 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl transition-all shadow-lg shadow-slate-900/20 flex items-center justify-center space-x-2 border border-slate-700"
            >
              <FileDown className="w-5 h-5" />
              <span>{t.roadmap.downloadHtml}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default RoadmapDisplay;
