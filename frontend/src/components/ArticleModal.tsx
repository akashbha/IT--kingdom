import React from 'react';
import type { BlogPost } from '../types';
import { Dialog, DialogHeader } from './ui/dialog';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Check, Calendar, Clock, Wrench } from 'lucide-react';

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
    <Dialog isOpen={Boolean(post)} onClose={onClose} maxWidth="3xl">
      <DialogHeader
        title={post.title}
        subtitle={`${post.authorRole} · IT Kingdom Bengaluru`}
        onClose={onClose}
      />

      <div className="p-6 md:p-8 overflow-y-auto space-y-6 max-h-[75vh]">
        {/* Meta badges */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Badge variant="orange" size="sm">
            {post.category}
          </Badge>
          <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
            <Clock className="size-3.5" />
            <span>{post.readTime}</span>
          </div>
          <span className="text-slate-300 dark:text-slate-700">·</span>
          <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
            <Calendar className="size-3.5" />
            <span>{post.date}</span>
          </div>
        </div>

        {/* Author info */}
        <div className="flex items-center gap-3 text-xs text-slate-600 dark:text-slate-400 pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="w-9 h-9 rounded-full bg-blue-100 dark:bg-blue-950/70 text-[#0059bb] dark:text-blue-300 flex items-center justify-center font-bold">
            ENG
          </div>
          <div>
            <div className="font-bold text-slate-900 dark:text-slate-100">{post.author}</div>
            <div className="text-slate-500 dark:text-slate-400">{post.authorRole} · IT Kingdom Bengaluru</div>
          </div>
        </div>

        {/* Image */}
        <div className="w-full h-64 md:h-80 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 shadow-inner">
          <img
            src={post.image}
            alt={post.title}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Paragraphs */}
        <div className="space-y-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {post.content.map((paragraph, idx) => (
            <p key={idx} className={idx === 0 ? 'text-base font-medium text-slate-900 dark:text-slate-100' : ''}>
              {paragraph}
            </p>
          ))}
        </div>

        {/* Key Takeaways Box */}
        <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-3">
          <div className="flex items-center gap-2 font-headline font-bold text-sm text-[#0059bb] dark:text-blue-400">
            <Badge variant="primary" size="sm">Takeaways</Badge>
            <span>Key Engineering Takeaways</span>
          </div>
          <ul className="space-y-2 text-xs text-slate-900 dark:text-slate-100">
            {post.keyTakeaways.map((point, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <Check className="size-4 text-[#cd4811] dark:text-orange-400 shrink-0 mt-0.5" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Bottom CTA in article */}
        <div className="bg-gradient-to-r from-[#213145] to-[#0059bb] dark:from-slate-900 dark:to-blue-950 border dark:border-slate-800 text-white rounded-xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
          <div>
            <h4 className="font-headline font-bold text-base">Experiencing Similar Hardware Troubles?</h4>
            <p className="text-xs text-[#d8e2ff] dark:text-blue-200 mt-0.5">
              Consult with our technician team or book diagnostic service.
            </p>
          </div>
          <Button
            variant="orange"
            size="default"
            onClick={() => {
              onClose();
              onBookDiagnosis();
            }}
            rightIcon={<Wrench className="size-4" />}
            className="whitespace-nowrap"
          >
            Book Diagnostic Visit
          </Button>
        </div>
      </div>
    </Dialog>
  );
};
