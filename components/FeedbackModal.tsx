
import React, { useState } from 'react';
import { X, Send, Heart, MessageSquare, Star } from 'lucide-react';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenHistory?: () => void;
  currentSector?: string;
  t: any;
}

const STORAGE_KEY_FEEDBACK = 'trendhunter_feedback';

const FeedbackModal: React.FC<FeedbackModalProps> = ({ isOpen, onClose, onOpenHistory, currentSector, t }) => {
  const [feedback, setFeedback] = useState('');
  const [rating, setRating] = useState<number>(0);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedback.trim()) return;

    const newFeedback = {
      id: Date.now(),
      sector: currentSector || 'Genel',
      text: feedback,
      rating,
      timestamp: new Date().toISOString()
    };

    const existingFeedback = JSON.parse(localStorage.getItem(STORAGE_KEY_FEEDBACK) || '[]');
    localStorage.setItem(STORAGE_KEY_FEEDBACK, JSON.stringify([...existingFeedback, newFeedback]));

    setIsSubmitted(true);
    setTimeout(() => {
      setIsSubmitted(false);
      setFeedback('');
      setRating(0);
      onClose();
    }, 2000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-6 border-b border-slate-800/50">
          <div className="flex items-center space-x-2">
            <div className="p-2 bg-brand-500/10 rounded-lg">
              <MessageSquare className="w-5 h-5 text-brand-400" />
            </div>
            <h3 className="text-xl font-display font-bold text-white">{t.feedbackModal.title}</h3>
          </div>
          <div className="flex items-center space-x-2">
            {onOpenHistory && (
              <button 
                onClick={onOpenHistory}
                className="text-[10px] font-bold text-brand-400 hover:text-brand-300 uppercase tracking-widest px-3 py-1.5 rounded-lg bg-brand-500/10 border border-brand-500/20 transition-all"
              >
                {t.feedbackModal.viewHistory}
              </button>
            )}
            <button onClick={onClose} className="p-2 hover:bg-slate-800 rounded-full text-slate-400 transition-colors">
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="p-8">
          {isSubmitted ? (
            <div className="text-center py-12 animate-in zoom-in-90">
              <div className="w-20 h-20 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <Heart className="w-10 h-10 text-green-500 animate-pulse" />
              </div>
              <h4 className="text-2xl font-bold text-white mb-2">{t.feedbackModal.successTitle}</h4>
              <p className="text-slate-400">{t.feedbackModal.successDesc}</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">{t.feedbackModal.rateLabel}</label>
                <div className="flex items-center space-x-3">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setRating(s)}
                      className={`p-2 rounded-xl transition-all ${
                        rating >= s ? 'text-yellow-400 scale-110' : 'text-slate-700 hover:text-slate-500'
                      }`}
                    >
                      <Star className={`w-8 h-8 ${rating >= s ? 'fill-yellow-400' : ''}`} />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-3">
                  {t.feedbackModal.thoughtsLabel}
                </label>
                <textarea
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder={t.feedbackModal.placeholder}
                  className="w-full bg-slate-950/50 border border-slate-800 rounded-2xl p-4 text-slate-200 placeholder:text-slate-700 focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/50 outline-none transition-all min-h-[150px] resize-none"
                  required
                />
              </div>

              <div className="flex items-center justify-between pt-4">
                <p className="text-[10px] text-slate-500 max-w-[200px]">
                  {t.feedbackModal.storageInfo}
                </p>
                <button
                  type="submit"
                  disabled={!feedback.trim()}
                  className="px-8 py-3 bg-brand-500 hover:bg-brand-400 disabled:opacity-50 text-white font-bold rounded-xl transition-all flex items-center space-x-2 shadow-lg shadow-brand-500/20"
                >
                  <Send className="w-4 h-4" />
                  <span>{t.feedbackModal.sendBtn}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default FeedbackModal;
