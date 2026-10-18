import React from 'react';
import { BlogPost } from '../data/mockData';

interface ArticleModalProps {
  post: BlogPost | null;
  onClose: () => void;
  onBookDiagnosis: () => void;
}

export const ArticleModal: React.FC<ArticleModalProps> = ({
  post,
  onClose,
  onBookDiagnosis,
}) => {
  if (!post) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl border border-[#e5eeff] w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header Bar */}
        <div className="bg-[#213145] text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-semibold">
            <span className="px-2 py-0.5 rounded bg-[#cd4811] text-white uppercase tracking-wider text-[10px]">
              {post.category}
            </span>
            <span className="text-slate-300">·</span>
            <span className="text-slate-300">{post.readTime}</span>
            <span className="text-slate-300">·</span>
            <span className="text-slate-300">{post.date}</span>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        {/* Content */}
        <div className="p-6 md:p-8 overflow-y-auto space-y-6">
          <h2 className="font-headline font-bold text-2xl md:text-3xl text-[#0b1c30] leading-tight">
            {post.title}
          </h2>

          <div className="flex items-center gap-3 text-xs text-[#414754] pb-4 border-b border-slate-200">
            <div className="w-9 h-9 rounded-full bg-[#d8e2ff] text-[#001a41] flex items-center justify-center font-bold">
              ENG
            </div>
            <div>
              <div className="font-bold text-[#0b1c30]">{post.author}</div>
              <div className="text-slate-500">{post.authorRole} · IT Kingdom Bengaluru</div>
            </div>
          </div>

          <div className="w-full h-64 md:h-80 rounded-xl overflow-hidden bg-slate-100 shadow-inner">
            <img
              src={post.image}
              alt={post.title}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-4 text-sm text-[#414754] leading-relaxed">
            {post.content.map((paragraph, idx) => (
              <p key={idx} className={idx === 0 ? 'text-base font-medium text-[#0b1c30]' : ''}>
                {paragraph}
              </p>
            ))}
          </div>

          {/* Key Takeaways Box */}
          <div className="bg-[#eff4ff] border border-[#dce9ff] rounded-xl p-5 space-y-3">
            <div className="flex items-center gap-2 font-headline font-bold text-sm text-[#0059bb]">
              <span className="material-symbols-outlined text-[20px]">verified</span>
              <span>Key Engineering Takeaways</span>
            </div>
            <ul className="space-y-2 text-xs text-[#0b1c30]">
              {post.keyTakeaways.map((point, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-[#cd4811] font-bold">✓</span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Bottom CTA in article */}
          <div className="bg-gradient-to-r from-[#213145] to-[#0059bb] text-white rounded-xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h4 className="font-headline font-bold text-base">Experiencing Similar Hardware Troubles?</h4>
              <p className="text-xs text-[#d8e2ff] mt-0.5">
                Get free bench diagnosis at Indiranagar &amp; Chandra Layout Hubs, or order doorstep dispatch.
              </p>
            </div>
            <button
              onClick={() => {
                onClose();
                onBookDiagnosis();
              }}
              className="bg-[#cd4811] hover:bg-[#a73400] text-white px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wide whitespace-nowrap shadow-md cursor-pointer transition-all"
            >
              Book Free Diagnosis
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
