
import React, { useEffect, useState } from 'react';
import { X, MessageSquare, Star, Calendar, Tag } from 'lucide-react';

interface FeedbackItem {
  id: number;
  sector: string;
  text: string;
  rating: number;
  timestamp: string;
}

interface FeedbackHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  t: any;
}

const STORAGE_KEY_FEEDBACK = 'trendhunter_feedback';

const FeedbackHistoryModal: React.FC<FeedbackHistoryModalProps> = ({ isOpen, onClose, t }) => {
  const [history, setHistory] = useState<FeedbackItem[]>([]);

  useEffect(() => {
    if (isOpen) {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY_FEEDBACK) || '[]');
      setHistory(stored.sort((a: FeedbackItem, b: FeedbackItem) => b.id - a.id));
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[80vh]">
        <div className="flex items-center justify-between p-6 border-b border-slate-800/50 shrink-0">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-brand-500/10 rounded-lg">
              <MessageSquare className="w-5 h-5 text-brand-400" />
            </div>
            <h3 className="text-xl font-display font-bold text-white">{t.feedbackHistory.title}</h3>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full text-slate-400 transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto custom-scrollbar">
          {history.length === 0 ? (
            <div className="text-center py-12">
              <MessageSquare className="w-12 h-12 text-slate-700 mx-auto mb-4 opacity-20" />
              <p className="text-slate-500">{t.feedbackHistory.empty}</p>
            </div>
          ) : (
            <div className="space-y-4">
              {history.map((item) => (
                <div key={item.id} className="bg-slate-950/50 border border-slate-800 rounded-2xl p-5 hover:border-brand-500/30 transition-all">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                    <div className="flex items-center space-x-3">
                      <div className="flex items-center text-yellow-400">
                        {[...Array(5)].map((_, i) => (
                          <Star 
                            key={i} 
                            className={`w-4 h-4 ${i < item.rating ? 'fill-yellow-400' : 'text-slate-700'}`} 
                          />
                        ))}
                      </div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center">
                        <Tag className="w-3 h-3 mr-1" />
                        {item.sector}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-500 flex items-center">
                      <Calendar className="w-3 h-3 mr-1" />
                      {new Date(item.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed italic">
                    "{item.text}"
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-6 border-t border-slate-800/50 flex justify-end shrink-0">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl transition-all"
          >
            {t.feedbackHistory.close}
          </button>
        </div>
      </div>
    </div>
  );
};

export default FeedbackHistoryModal;
