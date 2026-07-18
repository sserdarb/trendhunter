
import React, { useState, useEffect } from 'react';
import { analyzeMarket, generateStrategy, generateMarketingAnalysis, generateExecutionPlan } from './services/geminiService';
import { MarketAnalysis, StrategyAnalysis, ExecutionPlan, MarketingAnalysis, AppState, StrategyState, ExecutionState, MarketingState, SavedSession, Language, Theme } from './types';
import AnalysisDisplay from './components/AnalysisDisplay';
import RoadmapDisplay from './components/RoadmapDisplay';
import MarketingDisplay from './components/MarketingDisplay';
import FeedbackModal from './components/FeedbackModal';
import FeedbackHistoryModal from './components/FeedbackHistoryModal';
import { jsPDF } from 'jspdf';
import { 
  Activity as ActivityIcon,
  Search as SearchIcon,
  Sparkles as SparklesIcon,
  Loader2 as LoaderIcon,
  X as XIcon,
  HelpCircle as HelpIcon,
  Rocket as RocketIcon,
  History as HistoryIcon,
  Trash2 as TrashIcon,
  Clock as ClockIcon,
  ChevronRight as ChevronRightIcon,
  MessageSquare as MessageSquareIcon,
  MessageCircle as FeedbackIcon,
  Sun as SunIcon,
  Moon as MoonIcon,
  Globe as GlobeIcon,
  ChevronDown as ChevronDownIcon
} from 'lucide-react';

import { translations } from './translations';

const STORAGE_KEY = 'trendhunter_history_v2';
const THEME_KEY = 'trendhunter_theme';
const LANG_KEY = 'trendhunter_lang';

const Modal: React.FC<{ 
  isOpen: boolean; 
  onClose: () => void; 
  title: string; 
  children: React.ReactNode 
}> = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
          <h3 className="text-xl font-display font-bold text-slate-900 dark:text-white">{title}</h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg text-slate-500 dark:text-slate-400 transition-colors">
            <XIcon className="w-6 h-6" />
          </button>
        </div>
        <div className="p-6 text-slate-700 dark:text-slate-300 leading-relaxed max-h-[70vh] overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [sector, setSector] = useState('');
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [analysis, setAnalysis] = useState<MarketAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const [strategyState, setStrategyState] = useState<StrategyState>(StrategyState.IDLE);
  const [strategyAnalysis, setStrategyAnalysis] = useState<StrategyAnalysis | null>(null);

  const [execState, setExecState] = useState<ExecutionState>(ExecutionState.IDLE);
  const [executionPlan, setExecutionPlan] = useState<ExecutionPlan | null>(null);

  const [marketingState, setMarketingState] = useState<MarketingState>(MarketingState.IDLE);
  const [marketingAnalysis, setMarketingAnalysis] = useState<MarketingAnalysis | null>(null);

  const [history, setHistory] = useState<SavedSession[]>([]);
  const [showHowItWorks, setShowHowItWorks] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [showFeedbackHistory, setShowFeedbackHistory] = useState(false);

  const [theme, setTheme] = useState<Theme>(() => (localStorage.getItem(THEME_KEY) as Theme) || 'dark');
  const [lang, setLang] = useState<Language>(() => (localStorage.getItem(LANG_KEY) as Language) || 'tr');

  const t = translations[lang];

  useEffect(() => {
    document.documentElement.className = theme;
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(LANG_KEY, lang);
  }, [lang]);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await fetch('/api/history');
        if (res.ok) {
          const data = await res.json();
          setHistory(data);
        }
      } catch (e) {
        console.error('Failed to fetch history', e);
      }
    };
    fetchHistory();
  }, []);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  const updateSessionInHistory = async (s: string, a: MarketAnalysis, st: StrategyAnalysis | null = null, ex: ExecutionPlan | null = null, mk: MarketingAnalysis | null = null) => {
    const session: SavedSession = {
      id: s.toLowerCase().replace(/\s+/g, '-'),
      sector: s,
      analysis: a,
      strategy: st,
      marketing: mk,
      execution: ex,
      timestamp: Date.now()
    };
    
    try {
      const res = await fetch('/api/history', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(session)
      });
      if (res.ok) {
        const data = await res.json();
        setHistory(data.history);
      }
    } catch (e) {
      console.error('Failed to save history', e);
    }
  };

  const clearHistory = async () => {
    try {
      await fetch('/api/history', { method: 'DELETE' });
      setHistory([]);
    } catch (e) {
      console.error('Failed to clear history', e);
    }
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sector.trim()) return;
    setAppState(AppState.ANALYZING);
    setError(null);
    setAnalysis(null);
    setStrategyAnalysis(null);
    setMarketingAnalysis(null);
    setExecutionPlan(null);
    setStrategyState(StrategyState.IDLE);
    setMarketingState(MarketingState.IDLE);
    setExecState(ExecutionState.IDLE);
    try {
      const result = await analyzeMarket(sector, lang);
      setAnalysis(result);
      setAppState(AppState.SUCCESS);
      updateSessionInHistory(sector, result);
    } catch (err: any) {
      setError(err.message || t.error);
      setAppState(AppState.ERROR);
    }
  };

  const handleGenerateStrategy = async () => {
    if (!analysis || !sector) return;
    setStrategyState(StrategyState.ANALYZING);
    try {
      const result = await generateStrategy(sector, analysis, lang);
      setStrategyAnalysis(result);
      setStrategyState(StrategyState.SUCCESS);
      updateSessionInHistory(sector, analysis, result, executionPlan, marketingAnalysis);
    } catch (err) { setStrategyState(StrategyState.ERROR); }
  };

  const handleGenerateMarketing = async () => {
    if (!analysis || !sector) return;
    setMarketingState(MarketingState.ANALYZING);
    try {
      const result = await generateMarketingAnalysis(sector, analysis, lang);
      setMarketingAnalysis(result);
      setMarketingState(MarketingState.SUCCESS);
      updateSessionInHistory(sector, analysis, strategyAnalysis, executionPlan, result);
    } catch (err) { setMarketingState(MarketingState.ERROR); }
  };

  const handleGenerateExecution = async () => {
    if (!analysis || !sector) return;
    setExecState(ExecutionState.ANALYZING);
    try {
      const result = await generateExecutionPlan(sector, analysis.concept, lang);
      setExecutionPlan(result);
      setExecState(ExecutionState.SUCCESS);
      updateSessionInHistory(sector, analysis, strategyAnalysis, result, marketingAnalysis);
    } catch (err) { setExecState(ExecutionState.ERROR); }
  };

  const handleExportPDF = () => {
    if (!analysis) return;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const labels = t.pdfLabels;

    const colors = {
      primary: [20, 184, 166],   // Teal-500
      secondary: [15, 23, 42],   // Slate-950
      textMain: [15, 23, 42],
      textMuted: [100, 116, 139],
      white: [255, 255, 255]
    };

    const margin = 20;
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const contentWidth = pageWidth - (margin * 2);

    const addFooter = (pageNum: number) => {
      doc.setFontSize(8);
      doc.setTextColor(colors.textMuted[0], colors.textMuted[1], colors.textMuted[2]);
      doc.text(`TrendHunter AI | ${labels.report} | Page ${pageNum}`, pageWidth / 2, pageHeight - 10, { align: 'center' });
    };

    const addHeader = (title: string) => {
      doc.setFillColor(colors.secondary[0], colors.secondary[1], colors.secondary[2]);
      doc.rect(0, 0, pageWidth, 45, 'F');
      doc.setFillColor(colors.primary[0], colors.primary[1], colors.primary[2]);
      doc.roundedRect(margin, 15, 12, 12, 2, 2, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      doc.text('TrendHunter AI', margin + 16, 23);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(180, 180, 180);
      doc.text(title.toUpperCase(), pageWidth - margin, 23, { align: 'right' });
    };

    // Helper for drawing polygons safely (replaces missing doc.polygon)
    const drawFilledPolygon = (points: [number, number][], r: number, g: number, b: number, alpha: number = 1) => {
      doc.setFillColor(r, g, b);
      if (alpha < 1) {
        // Simple alpha workaround for jsPDF if needed, but standard GState is complex.
        // We'll just stick to solid colors or light tones.
      }
      const relativeLines = [];
      for (let i = 1; i < points.length; i++) {
        relativeLines.push([points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]]);
      }
      doc.lines(relativeLines, points[0][0], points[0][1], [1, 1], 'F', true);
    };

    let currentPage = 1;
    let currentY = 60;

    const checkPageBreak = (heightNeeded: number, title: string) => {
      if (currentY + heightNeeded > pageHeight - margin) {
        doc.addPage();
        currentPage++;
        addHeader(title);
        addFooter(currentPage);
        currentY = 60; // Reset Y below header
        return true;
      }
      return false;
    };

    // --- PAGE 1: LUXURY COVER ---
    doc.setFillColor(colors.secondary[0], colors.secondary[1], colors.secondary[2]);
    doc.rect(0, 0, pageWidth, pageHeight, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(54);
    doc.setFont('helvetica', 'bold');
    doc.text('2026', margin, 110);
    doc.text(labels.report, margin, 128);
    doc.setDrawColor(colors.primary[0], colors.primary[1], colors.primary[2]);
    doc.setLineWidth(1.5);
    doc.line(margin, 138, margin + 40, 138);
    doc.setFontSize(28);
    doc.setTextColor(colors.primary[0], colors.primary[1], colors.primary[2]);
    doc.text(sector.toUpperCase(), margin, 155);
    doc.setFontSize(10);
    doc.setTextColor(150, 150, 150);
    doc.text(`${labels.date}: ${new Date().toLocaleDateString()}`, margin, 175);
    addFooter(currentPage);

    // --- PAGE 2: ANALYSIS ---
    doc.addPage();
    currentPage++;
    addHeader(labels.pazarAnalizi);
    currentY = 60;
    addFooter(currentPage);

    doc.setTextColor(colors.primary[0], colors.primary[1], colors.primary[2]);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text(labels.degerOnerisi, margin, currentY);
    currentY += 10;
    
    doc.setTextColor(colors.textMain[0], colors.textMain[1], colors.textMain[2]);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const conceptLines = doc.splitTextToSize(analysis.concept.description, contentWidth);
    
    checkPageBreak(conceptLines.length * 5 + 15, labels.pazarAnalizi);
    doc.text(conceptLines, margin, currentY);
    currentY += (conceptLines.length * 5) + 15;

    if (analysis.brandInsights) {
      checkPageBreak(50, labels.pazarAnalizi); // Check for title space
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(colors.primary[0], colors.primary[1], colors.primary[2]);
      doc.text(labels.profilleme, margin, currentY);
      currentY += 10;
      
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(colors.textMain[0], colors.textMain[1], colors.textMain[2]);
      
      const segmentText = `Segments: ${analysis.brandInsights.targetAudience.segments.join(', ')}`;
      const segmentLines = doc.splitTextToSize(segmentText, contentWidth);
      checkPageBreak(segmentLines.length * 5 + 10, labels.pazarAnalizi);
      doc.text(segmentLines, margin, currentY);
      currentY += (segmentLines.length * 5) + 8;

      const benchText = `Benchmarking: ${analysis.brandInsights.targetAudience.industryBenchmarkComparison}`;
      const benchLines = doc.splitTextToSize(benchText, contentWidth);
      checkPageBreak(benchLines.length * 5 + 15, labels.pazarAnalizi);
      doc.text(benchLines, margin, currentY);
      currentY += (benchLines.length * 5) + 15;
    }

    // --- PAGE 3: TRENDS & RADAR VISUAL ---
    doc.addPage();
    currentPage++;
    addHeader(labels.trendler);
    currentY = 60;
    addFooter(currentPage);

    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(colors.primary[0], colors.primary[1], colors.primary[2]);
    doc.text(labels.radar, margin, currentY);
    currentY += 15;

    // Visual Radar Grid Simulation
    // Check if we have space for radar (approx 80 units)
    checkPageBreak(80, labels.trendler);
    
    const radarCenterX = pageWidth / 2;
    const radarCenterY = currentY + 30;
    const radarRadius = 30;
    doc.setDrawColor(230, 230, 230);
    [0.3, 0.6, 1].forEach(r => doc.circle(radarCenterX, radarCenterY, radarRadius * r, 'S'));
    
    // Plot a sample trend's metrics if available
    if (analysis.trends.length > 0) {
      const metrics = analysis.trends[0].radarMetrics;
      const metricValues = [metrics.marketImpact, metrics.techMaturity, metrics.consumerInterest, metrics.scalability, metrics.competitorGap];
      const points: [number, number][] = metricValues.map((v, i) => {
        const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
        return [
          radarCenterX + (radarRadius * (v / 100) * Math.cos(angle)),
          radarCenterY + (radarRadius * (v / 100) * Math.sin(angle))
        ];
      });
      drawFilledPolygon(points, colors.primary[0], colors.primary[1], colors.primary[2]);
    }

    currentY += 75;

    analysis.trends.slice(0, 4).forEach((t, i) => {
      const titleText = `• ${t.title} [${t.impact}]`;
      const trendDesc = doc.splitTextToSize(t.description, contentWidth - 5);
      const blockHeight = 6 + (trendDesc.length * 4.5) + 6;
      
      checkPageBreak(blockHeight, labels.trendler);

      doc.setFontSize(11);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(colors.textMain[0], colors.textMain[1], colors.textMain[2]);
      doc.text(titleText, margin, currentY);
      currentY += 6;
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.text(trendDesc, margin + 5, currentY);
      currentY += (trendDesc.length * 4.5) + 6;
    });

    // --- PAGE 4: STRATEGY ---
    if (strategyAnalysis) {
      doc.addPage();
      currentPage++;
      addHeader(labels.konumlandırma);
      currentY = 60;
      addFooter(currentPage);

      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(colors.primary[0], colors.primary[1], colors.primary[2]);
      doc.text(labels.swot, margin, currentY);
      currentY += 15;

      const boxW = (contentWidth / 2) - 5;
      const drawSwotBox = (label: string, items: string[], x: number, y: number, color: number[]) => {
        doc.setFillColor(color[0], color[1], color[2], 0.05);
        doc.roundedRect(x, y, boxW, 55, 2, 2, 'F');
        doc.setTextColor(color[0], color[1], color[2]);
        doc.setFontSize(10);
        doc.text(label, x + 5, y + 8);
        doc.setFontSize(8);
        doc.setTextColor(colors.textMain[0], colors.textMain[1], colors.textMain[2]);
        
        let itemY = y + 16;
        items.slice(0, 4).forEach((item) => {
          const lines = doc.splitTextToSize(`- ${item}`, boxW - 10);
          doc.text(lines, x + 5, itemY);
          itemY += lines.length * 4;
        });
      };

      // Check if we have space for SWOT (approx 130 units)
      checkPageBreak(130, labels.konumlandırma);

      drawSwotBox(labels.strengthsLabel, strategyAnalysis.swot.strengths, margin, currentY, [16, 185, 129]);
      drawSwotBox(labels.weaknessesLabel, strategyAnalysis.swot.weaknesses, margin + boxW + 10, currentY, [239, 68, 68]);
      currentY += 65;
      drawSwotBox(labels.opportunitiesLabel, strategyAnalysis.swot.opportunities, margin, currentY, [59, 130, 246]);
      drawSwotBox(labels.threatsLabel, strategyAnalysis.swot.threats, margin + boxW + 10, currentY, [245, 158, 11]);

      currentY += 70;
      
      doc.setFontSize(12);
      doc.setTextColor(colors.primary[0], colors.primary[1], colors.primary[2]);
      const uspLines = doc.splitTextToSize(strategyAnalysis.usp, contentWidth);
      
      checkPageBreak(15 + (uspLines.length * 5), labels.konumlandırma);
      
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(colors.secondary[0], colors.secondary[1], colors.secondary[2]);
      doc.text(labels.usp, margin, currentY);
      currentY += 10;
      doc.setFontSize(12);
      doc.setTextColor(colors.primary[0], colors.primary[1], colors.primary[2]);
      doc.text(uspLines, margin, currentY);
      currentY += (uspLines.length * 5) + 15;
    }

    // --- PAGE 5: EXECUTION PLAN ---
    if (executionPlan) {
      doc.addPage();
      currentPage++;
      addHeader(labels.yolHaritası);
      currentY = 60;
      addFooter(currentPage);

      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(colors.primary[0], colors.primary[1], colors.primary[2]);
      doc.text(labels.gtm, margin, currentY);
      currentY += 10;

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(colors.textMain[0], colors.textMain[1], colors.textMain[2]);
      
      const gtmTargetLines = doc.splitTextToSize(`${labels.targetAudienceLabel}: ${executionPlan.gtm.targetAudience}`, contentWidth);
      checkPageBreak(gtmTargetLines.length * 5 + 5, labels.yolHaritası);
      doc.text(gtmTargetLines, margin, currentY);
      currentY += (gtmTargetLines.length * 5) + 5;

      const gtmPricingLines = doc.splitTextToSize(`${labels.pricingModelLabel}: ${executionPlan.gtm.pricingModel}`, contentWidth);
      checkPageBreak(gtmPricingLines.length * 5 + 5, labels.yolHaritası);
      doc.text(gtmPricingLines, margin, currentY);
      currentY += (gtmPricingLines.length * 5) + 5;

      const gtmChannelsLines = doc.splitTextToSize(`${labels.channelsLabel}: ${executionPlan.gtm.channels.join(', ')}`, contentWidth);
      checkPageBreak(gtmChannelsLines.length * 5 + 15, labels.yolHaritası);
      doc.text(gtmChannelsLines, margin, currentY);
      currentY += (gtmChannelsLines.length * 5) + 15;

      checkPageBreak(20, labels.yolHaritası);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(colors.primary[0], colors.primary[1], colors.primary[2]);
      doc.text(labels.mvp, margin, currentY);
      currentY += 15;

      executionPlan.roadmap.forEach((phase) => {
        const phaseTitle = `${phase.period} - ${phase.title}`;
        checkPageBreak(10 + (phase.goals.length * 6), labels.yolHaritası);
        
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(colors.secondary[0], colors.secondary[1], colors.secondary[2]);
        doc.text(phaseTitle, margin, currentY);
        currentY += 8;

        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(colors.textMain[0], colors.textMain[1], colors.textMain[2]);
        phase.goals.forEach((goal) => {
          const goalLines = doc.splitTextToSize(`• ${goal}`, contentWidth - 5);
          checkPageBreak(goalLines.length * 5, labels.yolHaritası);
          doc.text(goalLines, margin + 5, currentY);
          currentY += (goalLines.length * 5);
        });
        currentY += 8;
      });
    }

    doc.save(`${sector.replace(/\s+/g, '_')}_TrendHunter_Report.pdf`);
  };

  const handleExportHTML = () => {
    if (!analysis) return;

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="${lang}">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${sector} - TrendHunter AI Report</title>
        <style>
          body { font-family: system-ui, -apple-system, sans-serif; line-height: 1.6; color: #333; max-width: 800px; margin: 0 auto; padding: 2rem; }
          h1, h2, h3 { color: #111; }
          .header { text-align: center; border-bottom: 2px solid #14b8a6; padding-bottom: 2rem; margin-bottom: 2rem; }
          .section { margin-bottom: 3rem; }
          .card { border: 1px solid #e5e7eb; border-radius: 8px; padding: 1.5rem; margin-bottom: 1rem; background: #f9fafb; }
          .badge { display: inline-block; padding: 0.25rem 0.5rem; border-radius: 9999px; font-size: 0.75rem; font-weight: bold; background: #14b8a6; color: white; margin-right: 0.5rem; }
          .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1.5rem; }
          .swot-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; }
          .swot-box { padding: 1rem; border-radius: 8px; }
          .swot-s { background: #dcfce7; color: #166534; }
          .swot-w { background: #fee2e2; color: #991b1b; }
          .swot-o { background: #dbeafe; color: #1e40af; }
          .swot-t { background: #fef3c7; color: #92400e; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>${sector}</h1>
          <p>TrendHunter AI Strategic Analysis Report (2026)</p>
        </div>

        <div class="section">
          <h2>1. Market Trends</h2>
          <div class="grid">
            ${analysis.trends.map(t => `
              <div class="card">
                <h3>${t.title}</h3>
                <p>${t.description}</p>
                <span class="badge">Impact: ${t.impact}</span>
                <span class="badge">Growth: ${t.growthScore}%</span>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="section">
          <h2>2. Pain Points</h2>
          <ul>
            ${analysis.painPoints.map(p => `
              <li><strong>${p.title}:</strong> ${p.description} (Intensity: ${p.intensity}/10)</li>
            `).join('')}
          </ul>
        </div>

        <div class="section">
          <h2>3. Competitor Analysis</h2>
          <div class="grid">
            ${analysis.competitors.map(c => `
              <div class="card">
                <h3>${c.name}</h3>
                <p><em>${c.positioning}</em></p>
                <p><strong>Strengths:</strong> ${c.strengths.join(', ')}</p>
                <p><strong>Weaknesses:</strong> ${c.weaknesses.join(', ')}</p>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="section">
          <h2>4. Concept & Value Proposition</h2>
          <div class="card">
            <h3>${analysis.concept.name}</h3>
            <p><em>"${analysis.concept.tagline}"</em></p>
            <p>${analysis.concept.description}</p>
            <h4>Features:</h4>
            <ul>
              ${analysis.concept.features.map(f => `<li>${f}</li>`).join('')}
            </ul>
            <h4>Value Proposition:</h4>
            <p>${analysis.concept.valueProposition}</p>
          </div>
        </div>

        ${strategyAnalysis ? `
        <div class="section">
          <h2>5. Strategic Positioning</h2>
          <div class="swot-grid">
            <div class="swot-box swot-s">
              <h3>Strengths</h3>
              <ul>${strategyAnalysis.swot.strengths.map(s => `<li>${s}</li>`).join('')}</ul>
            </div>
            <div class="swot-box swot-w">
              <h3>Weaknesses</h3>
              <ul>${strategyAnalysis.swot.weaknesses.map(s => `<li>${s}</li>`).join('')}</ul>
            </div>
            <div class="swot-box swot-o">
              <h3>Opportunities</h3>
              <ul>${strategyAnalysis.swot.opportunities.map(s => `<li>${s}</li>`).join('')}</ul>
            </div>
            <div class="swot-box swot-t">
              <h3>Threats</h3>
              <ul>${strategyAnalysis.swot.threats.map(s => `<li>${s}</li>`).join('')}</ul>
            </div>
          </div>
          <div class="card" style="margin-top: 1.5rem;">
            <h3>Unique Selling Proposition (USP)</h3>
            <p><strong>${strategyAnalysis.usp}</strong></p>
            <p>${strategyAnalysis.uspRationale}</p>
          </div>
        </div>
        ` : ''}

        ${executionPlan ? `
        <div class="section">
          <h2>6. Execution Plan & Roadmap</h2>
          <div class="card">
            <h3>Go-to-Market Strategy</h3>
            <p><strong>Target Audience:</strong> ${executionPlan.gtm.targetAudience}</p>
            <p><strong>Pricing Model:</strong> ${executionPlan.gtm.pricingModel}</p>
            <p><strong>Channels:</strong> ${executionPlan.gtm.channels.join(', ')}</p>
          </div>
          
          <h3>Roadmap</h3>
          ${executionPlan.roadmap.map(r => `
            <div class="card">
              <h4>${r.period}: ${r.title}</h4>
              <ul>
                ${r.goals.map(g => `<li>${g}</li>`).join('')}
              </ul>
            </div>
          `).join('')}
        </div>
        ` : ''}
      </body>
      </html>
    `;

    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${sector.replace(/\s+/g, '_')}_TrendHunter_Report.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen transition-colors duration-300">
      <div className="relative z-10 max-w-7xl mx-auto px-4 py-8">
        <header className="flex flex-col md:flex-row items-center justify-between mb-12 md:mb-16 no-print gap-4">
          <div className="flex items-center space-x-3 cursor-pointer w-full md:w-auto justify-center md:justify-start" onClick={() => window.location.reload()}>
            <div className="p-2 bg-brand-500 rounded-xl shadow-lg shadow-brand-500/20">
              <ActivityIcon className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-display font-bold text-slate-900 dark:text-white tracking-tight">TrendHunter AI</span>
          </div>

          <div className="flex items-center space-x-4 w-full md:w-auto justify-center md:justify-end">
            <div className="relative group">
              <button className="flex items-center space-x-2 px-3 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl text-slate-700 dark:text-slate-300 text-sm font-bold border border-slate-200 dark:border-slate-700">
                <GlobeIcon className="w-4 h-4" />
                <span className="uppercase">{lang}</span>
                <ChevronDownIcon className="w-3 h-3 opacity-50" />
              </button>
              <div className="absolute top-full right-0 mt-2 w-32 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl py-2 hidden group-hover:block z-50">
                {['tr', 'en', 'sv'].map(l => (
                  <button key={l} onClick={() => setLang(l as Language)} className={`w-full text-left px-4 py-2 text-sm hover:bg-slate-50 dark:hover:bg-slate-700 ${lang === l ? 'text-brand-500 font-bold' : 'text-slate-600 dark:text-slate-400'}`}>
                    {l === 'tr' ? 'Türkçe' : l === 'sv' ? 'Svenska' : 'English'}
                  </button>
                ))}
              </div>
            </div>

            <button onClick={toggleTheme} className="p-2.5 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition-all">
              {theme === 'dark' ? <SunIcon className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
            </button>

            <button onClick={() => setShowHowItWorks(true)} className="text-slate-500 dark:text-slate-400 hover:text-brand-500 transition-colors flex items-center space-x-1 text-sm font-medium">
              <HelpIcon className="w-4 h-4" />
              <span>{t.howItWorks}</span>
            </button>
          </div>
        </header>

        <div className={`transition-all duration-700 ease-in-out no-print ${appState === AppState.IDLE ? 'min-h-[60vh] flex flex-col justify-center' : 'mb-12'}`}>
          <div className={`max-w-3xl mx-auto text-center ${appState === AppState.IDLE ? 'mb-12' : 'mb-8'}`}>
            {appState === AppState.IDLE && (
              <>
                <h1 className="text-4xl md:text-6xl lg:text-7xl font-display font-bold mb-6 text-slate-900 dark:text-white">
                  {t.heroTitle.split(' ').slice(0, -1).join(' ')} <span className="gradient-text">{t.heroTitle.split(' ').slice(-1)}</span>
                </h1>
                <p className="text-lg md:text-xl text-slate-600 dark:text-slate-400 mb-12 max-w-2xl mx-auto px-4">{t.heroSub}</p>
              </>
            )}
            <form onSubmit={handleAnalyze} className="relative group mb-12">
              <div className="absolute -inset-1 bg-gradient-to-r from-brand-500 to-purple-600 rounded-3xl blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
              <div className="relative flex flex-col md:flex-row items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700/50 rounded-2xl p-2 shadow-2xl">
                <div className="flex w-full items-center pl-4">
                  <SearchIcon className="w-6 h-6 text-slate-400 shrink-0" />
                  <input type="text" value={sector} onChange={(e) => setSector(e.target.value)} placeholder={t.placeholder} className="flex-1 bg-transparent border-none outline-none text-slate-900 dark:text-white px-5 py-4 placeholder:text-slate-400 text-base md:text-lg w-full" disabled={appState === AppState.ANALYZING} />
                </div>
                <button type="submit" disabled={!sector.trim() || appState === AppState.ANALYZING} className="w-full md:w-auto mt-2 md:mt-0 px-8 py-4 bg-brand-500 hover:bg-brand-400 disabled:opacity-50 rounded-xl text-white font-bold flex items-center justify-center space-x-2 transition-all shadow-lg shadow-brand-500/20">
                  {appState === AppState.ANALYZING ? <LoaderIcon className="w-5 h-5 animate-spin" /> : <SparklesIcon className="w-5 h-5" />}
                  <span>{appState === AppState.ANALYZING ? t.analyzingBtn : t.analyzeBtn}</span>
                </button>
              </div>
            </form>

            {appState === AppState.IDLE && history.length > 0 && (
               <div className="animate-fade-in text-left">
                  <div className="flex items-center justify-between mb-4 px-2">
                     <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] flex items-center"><HistoryIcon className="w-3 h-3 mr-2" /> {t.history.title}</h4>
                     <button onClick={clearHistory} className="text-[10px] text-red-500 hover:underline flex items-center"><TrashIcon className="w-3 h-3 mr-1" /> {t.history.clearBtn}</button>
                  </div>
                  <div className="grid gap-3">
                     {history.map(h => (
                        <button key={h.id} onClick={() => { 
                           setSector(h.sector); 
                           setAnalysis(h.analysis); 
                           setAppState(AppState.SUCCESS); 
                           setStrategyAnalysis(h.strategy); 
                           setStrategyState(h.strategy ? StrategyState.SUCCESS : StrategyState.IDLE);
                           setMarketingAnalysis(h.marketing);
                           setMarketingState(h.marketing ? MarketingState.SUCCESS : MarketingState.IDLE);
                           setExecutionPlan(h.execution);
                           setExecState(h.execution ? ExecutionState.SUCCESS : ExecutionState.IDLE);
                         }} className="glass-panel p-4 rounded-xl text-left flex justify-between items-center group hover:border-brand-500/50 hover:bg-white dark:hover:bg-slate-800/80 transition-all border border-slate-200 dark:border-slate-800/50 shadow-sm">
                           <div className="flex items-center space-x-4">
                              <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center group-hover:bg-brand-500/20 transition-colors">
                                <ClockIcon className="w-5 h-5 text-slate-400 group-hover:text-brand-400" />
                              </div>
                              <div>
                                <span className="font-bold text-slate-900 dark:text-slate-200 block">{h.sector}</span>
                                <span className="text-[10px] text-slate-500">{new Date(h.timestamp).toLocaleDateString()}</span>
                              </div>
                           </div>
                           <ChevronRightIcon className="w-5 h-5 text-slate-400 group-hover:text-brand-400 group-hover:translate-x-1 transition-all" />
                        </button>
                     ))}
                  </div>
               </div>
            )}
          </div>
        </div>

        <div className="min-h-[400px]">
          {error && <div className="max-w-2xl mx-auto p-6 bg-red-500/10 border border-red-500/30 rounded-2xl text-red-500 text-center animate-in zoom-in-95">{error}</div>}
          {appState === AppState.SUCCESS && analysis && (
            <div className="space-y-16">
              <AnalysisDisplay data={analysis} sector={sector} strategyData={strategyAnalysis} strategyState={strategyState} onGenerateStrategy={handleGenerateStrategy} t={t} />
              
              {strategyState === StrategyState.SUCCESS && marketingState === MarketingState.IDLE && (
                <div className="text-center no-print py-12 border-t border-slate-200 dark:border-slate-800">
                   <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">{t.marketing.title}</h3>
                   <button onClick={handleGenerateMarketing} className="px-12 py-5 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-[2rem] font-bold text-lg hover:scale-105 transition-all shadow-2xl shadow-purple-500/20 flex items-center space-x-3 mx-auto text-white">
                    <SparklesIcon className="w-6 h-6" />
                    <span>{t.marketing.generateBtn}</span>
                  </button>
                </div>
              )}

              {marketingState === MarketingState.ANALYZING && (
                <div className="glass-panel p-12 rounded-3xl border border-slate-200 dark:border-slate-800 flex flex-col items-center justify-center text-center animate-pulse">
                  <LoaderIcon className="w-12 h-12 text-purple-500 animate-spin mb-4" />
                  <p className="text-slate-600 dark:text-slate-400 font-medium">{t.marketing.analyzing}</p>
                </div>
              )}

              {marketingAnalysis && <MarketingDisplay data={marketingAnalysis} t={t} />}

              {marketingState === MarketingState.SUCCESS && execState === ExecutionState.IDLE && (
                <div className="text-center no-print py-12 border-t border-slate-200 dark:border-slate-800">
                   <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">{t.roadmapBtn}</h3>
                   <button onClick={handleGenerateExecution} className="px-12 py-5 bg-gradient-to-r from-brand-600 to-purple-600 rounded-[2rem] font-bold text-lg hover:scale-105 transition-all shadow-2xl shadow-brand-500/20 flex items-center space-x-3 mx-auto text-white">
                    <RocketIcon className="w-6 h-6" />
                    <span>{t.roadmapBtn}</span>
                  </button>
                </div>
              )}
              
              {executionPlan && <RoadmapDisplay plan={executionPlan} onExportPDF={handleExportPDF} onExportHTML={handleExportHTML} t={t} />}
            </div>
          )}
        </div>
      </div>

      <div className="fixed bottom-8 right-8 z-40 flex flex-col items-end space-y-3 no-print">
        <button 
          onClick={() => setShowFeedbackHistory(true)} 
          className="p-3 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-500 dark:text-slate-400 rounded-full shadow-xl border border-slate-200 dark:border-slate-700 transition-all hover:scale-110 flex items-center justify-center"
          title={t.feedbackModal.viewHistory}
        >
          <HistoryIcon className="w-5 h-5" />
        </button>
        <button 
          onClick={() => setShowFeedback(true)} 
          className="p-4 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 text-brand-500 rounded-full shadow-2xl border border-slate-200 dark:border-slate-700 transition-all hover:scale-110 flex items-center space-x-2 pr-6"
        >
          <FeedbackIcon className="w-6 h-6" />
          <span className="font-bold text-sm">{t.feedback}</span>
        </button>
      </div>

      <Modal isOpen={showHowItWorks} onClose={() => setShowHowItWorks(false)} title={t.howTitle}>
        <div className="space-y-6 text-slate-600 dark:text-slate-300">
          <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700">
            <h4 className="font-bold text-brand-500 mb-2 flex items-center"><SearchIcon className="w-4 h-4 mr-2" /> {t.how1}</h4>
            <p className="text-sm leading-relaxed">{t.how1Desc}</p>
          </div>
          <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700">
            <h4 className="font-bold text-purple-500 mb-2 flex items-center"><MessageSquareIcon className="w-4 h-4 mr-2" /> {t.how2}</h4>
            <p className="text-sm leading-relaxed">{t.how2Desc}</p>
          </div>
          <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700">
            <h4 className="font-bold text-yellow-500 mb-2 flex items-center"><RocketIcon className="w-4 h-4 mr-2" /> {t.how3}</h4>
            <p className="text-sm leading-relaxed">{t.how3Desc}</p>
          </div>
        </div>
      </Modal>

      <FeedbackModal 
        isOpen={showFeedback} 
        onClose={() => setShowFeedback(false)} 
        onOpenHistory={() => {
          setShowFeedback(false);
          setShowFeedbackHistory(true);
        }}
        currentSector={sector} 
        t={t} 
      />

      <FeedbackHistoryModal 
        isOpen={showFeedbackHistory} 
        onClose={() => setShowFeedbackHistory(false)} 
        t={t} 
      />
    </div>
  );
};

export default App;
