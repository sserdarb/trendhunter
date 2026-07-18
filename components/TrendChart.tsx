
import React, { useState } from 'react';
import { Trend } from '../types';
import { ChevronRight, TrendingUp, Compass, LineChart, Target, Info } from 'lucide-react';

interface TrendChartProps {
  trends: Trend[];
  t: any;
}

const TrendChart: React.FC<TrendChartProps> = ({ trends, t }) => {
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const selectedTrend = trends[selectedIndex] || trends[0];

  const handleMouseMove = (e: React.MouseEvent) => {
    setMousePos({ x: e.clientX, y: e.clientY });
  };

  const radarLabels = [
    { 
      key: 'marketImpact', 
      label: t.trend.labels.marketImpact,
      description: t.trend.descriptions.marketImpact
    },
    { 
      key: 'techMaturity', 
      label: t.trend.labels.techMaturity,
      description: t.trend.descriptions.techMaturity
    },
    { 
      key: 'consumerInterest', 
      label: t.trend.labels.consumerInterest,
      description: t.trend.descriptions.consumerInterest
    },
    { 
      key: 'scalability', 
      label: t.trend.labels.scalability,
      description: t.trend.descriptions.scalability
    },
    { 
      key: 'competitorGap', 
      label: t.trend.labels.competitorGap,
      description: t.trend.descriptions.competitorGap
    }
  ];

  const size = 300;
  const center = size / 2;
  const radius = (size / 2) - 40;

  const getCoordinates = (index: number, value: number) => {
    const angle = (Math.PI * 2 * index) / radarLabels.length - Math.PI / 2;
    const x = center + radius * (value / 100) * Math.cos(angle);
    const y = center + radius * (value / 100) * Math.sin(angle);
    return { x, y };
  };

  const generateLinePath = (history: number[], width: number, height: number) => {
    if (!history || !history.length) return "";
    const points = history.map((val, i) => {
      const x = (i / (history.length - 1)) * width;
      const y = height - (val / 100) * height;
      return `${x},${y}`;
    });
    return `M ${points.join(" L ")}`;
  };

  // Radar Background Polygons
  const gridLevels = [25, 50, 75, 100];
  const gridPaths = gridLevels.map(level => {
    return radarLabels.map((_, i) => {
      const { x, y } = getCoordinates(i, level);
      return `${i === 0 ? 'M' : 'L'} ${x},${y}`;
    }).join(' ') + ' Z';
  });

  // Trend Radar Path
  const trendPath = radarLabels.map((label, i) => {
    const value = (selectedTrend.radarMetrics as any)[label.key] || 50;
    const { x, y } = getCoordinates(i, value);
    return `${i === 0 ? 'M' : 'L'} ${x},${y}`;
  }).join(' ') + ' Z';

  return (
    <div className="space-y-6" onMouseMove={handleMouseMove}>
      {/* Floating Tooltip */}
      {hoveredLabel && (
        <div 
          className="fixed z-[200] pointer-events-none bg-slate-900/95 border border-slate-700/50 p-3 rounded-xl shadow-2xl max-w-[200px] animate-in fade-in zoom-in-95 duration-200"
          style={{ 
            left: mousePos.x + 15, 
            top: mousePos.y + 15 
          }}
        >
          <div className="flex items-center space-x-2 mb-1">
            <Info className="w-3 h-3 text-brand-400" />
            <span className="text-[10px] font-bold text-white uppercase tracking-widest">{hoveredLabel}</span>
          </div>
          <p className="text-[10px] text-slate-400 leading-relaxed italic">
            {radarLabels.find(l => l.label === hoveredLabel)?.description}
          </p>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-8">
        
        {/* RADAR CHART PANEL */}
        <div className="glass-panel p-4 md:p-8 rounded-3xl border border-slate-700/50 flex flex-col items-center relative overflow-hidden">
          <div className="w-full flex items-center justify-between mb-4 md:mb-8">
            <h4 className="text-base md:text-lg font-bold text-white flex items-center">
              <Compass className="w-4 h-4 md:w-5 md:h-5 text-brand-400 mr-2" />
              {t.trend.radarAnalysis}
            </h4>
            <div className="px-2 py-0.5 rounded bg-brand-500/10 border border-brand-500/20 text-[10px] text-brand-300 font-mono">
              {t.trend.trend} T{selectedIndex + 1}
            </div>
          </div>

          <div className="relative group/radar scale-75 md:scale-100 origin-top">
            <svg width={size} height={size} className="overflow-visible">
              {/* Grid */}
              {gridPaths.map((path, i) => (
                <path 
                  key={i} 
                  d={path} 
                  fill="none" 
                  stroke="rgba(255,255,255,0.05)" 
                  strokeWidth="1" 
                />
              ))}
              
              {/* Axes */}
              {radarLabels.map((_, i) => {
                const { x, y } = getCoordinates(i, 100);
                return (
                  <line 
                    key={i} 
                    x1={center} y1={center} 
                    x2={x} y2={y} 
                    stroke="rgba(255,255,255,0.1)" 
                    strokeDasharray="4 4"
                  />
                );
              })}

              {/* Data Area */}
              <path 
                d={trendPath} 
                fill="rgba(20, 184, 166, 0.2)" 
                stroke="#14b8a6" 
                strokeWidth="2"
                className="transition-all duration-700 ease-in-out"
              />

              {/* Labels */}
              {radarLabels.map((label, i) => {
                const { x, y } = getCoordinates(i, 115);
                const isActive = hoveredLabel === label.label;
                return (
                  <text 
                    key={i} 
                    x={x} y={y} 
                    textAnchor="middle" 
                    onMouseEnter={() => setHoveredLabel(label.label)}
                    onMouseLeave={() => setHoveredLabel(null)}
                    className={`text-[10px] font-bold uppercase tracking-wider cursor-help transition-all duration-300 ${
                      isActive ? 'fill-brand-400 scale-110' : 'fill-slate-500'
                    }`}
                  >
                    {label.label}
                  </text>
                );
              })}
            </svg>
          </div>
          
          {/* Tooltip Description Panel */}
          <div className="w-full mt-6 min-h-[60px] p-4 bg-slate-900/50 rounded-2xl border border-slate-800/50 transition-all duration-300 flex items-start space-x-3">
            <div className={`p-2 rounded-lg transition-colors ${hoveredLabel ? 'bg-brand-500/20 text-brand-400' : 'bg-slate-800 text-slate-600'}`}>
              <Info className="w-4 h-4" />
            </div>
            <div className="flex-1">
              <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                {hoveredLabel || t.trend.metricDetail}
              </h5>
              <p className="text-[11px] text-slate-500 leading-relaxed italic">
                {hoveredLabel 
                  ? radarLabels.find(l => l.label === hoveredLabel)?.description 
                  : t.trend.hoverInfo}
              </p>
            </div>
          </div>

          <div className="w-full mt-4 grid grid-cols-2 gap-4">
             {radarLabels.map((label, i) => (
                <div 
                  key={i} 
                  onMouseEnter={() => setHoveredLabel(label.label)}
                  onMouseLeave={() => setHoveredLabel(null)}
                  className={`flex items-center justify-between p-2 rounded-lg border transition-all cursor-default ${
                    hoveredLabel === label.label 
                      ? 'bg-brand-500/10 border-brand-500/30' 
                      : 'bg-slate-800/40 border-slate-700/50'
                  }`}
                >
                  <span className={`text-[10px] font-bold ${hoveredLabel === label.label ? 'text-brand-300' : 'text-slate-400'}`}>
                    {label.label}
                  </span>
                  <span className="text-[10px] text-brand-400 font-mono font-bold">
                    %{(selectedTrend.radarMetrics as any)[label.key]}
                  </span>
                </div>
             ))}
          </div>
        </div>

        {/* GROWTH & DETAIL PANEL */}
        <div className="space-y-6">
          <div className="glass-panel p-8 rounded-3xl border border-slate-700/50 h-full flex flex-col">
            <div className="flex items-center space-x-3 mb-6">
              <div className="p-2 bg-brand-500/10 rounded-xl text-brand-400">
                <Target className="w-5 h-5" />
              </div>
              <div>
                <h5 className="font-bold text-white text-lg leading-tight">{selectedTrend.title}</h5>
                <span className="text-xs text-brand-400 uppercase tracking-widest font-bold">{t.trend.marketProjection}</span>
              </div>
            </div>

            <p className="text-sm text-slate-400 leading-relaxed mb-8 flex-1">
              {selectedTrend.description}
            </p>

            <div className="relative h-40 bg-slate-950/50 rounded-2xl border border-slate-800 p-6">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] font-bold text-slate-500 flex items-center">
                  <LineChart className="w-3 h-3 mr-1" />
                  {t.trend.growthCurve}
                </span>
                <span className="text-[10px] text-brand-400 font-mono font-bold">%{selectedTrend.growthScore} {t.trend.momentum}</span>
              </div>
              
              <svg className="w-full h-16 overflow-visible">
                <path
                  d={generateLinePath(selectedTrend.growthHistory, 300, 64)}
                  fill="none"
                  stroke="url(#grad)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  className="animate-draw-line"
                  style={{ width: '100%' }}
                />
                <defs>
                  <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#134e4a" />
                    <stop offset="100%" stopColor="#2dd4bf" />
                  </linearGradient>
                </defs>
              </svg>

              <div className="flex justify-between mt-4 text-[9px] text-slate-600 font-mono">
                <span>{t.trend.start}</span>
                <span>{t.trend.today}</span>
                <span>{t.trend.projection}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* TREND SELECTION TABS */}
      <div className="flex flex-wrap gap-2 pt-4 border-t border-slate-800/50">
        {trends.map((t, i) => (
          <button 
            key={i} 
            onClick={() => setSelectedIndex(i)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center space-x-2 border ${
              selectedIndex === i 
                ? 'bg-brand-500 text-white border-brand-400 shadow-lg shadow-brand-500/20' 
                : 'bg-slate-900 text-slate-500 border-slate-800 hover:border-slate-700 hover:text-slate-300'
            }`}
          >
            <span className={selectedIndex === i ? 'text-white' : 'text-slate-600'}>T{i+1}</span>
            <span className="truncate max-w-[120px]">{t.title}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default TrendChart;
