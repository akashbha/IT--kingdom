import React from 'react';
import { BlogPost } from '../data/mockData';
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
          <div className="flex items-center gap-1 text-[#717786]">
            <Clock className="size-3.5" />
            <span>{post.readTime}</span>
          </div>
          <span className="text-[#c1c6d7]">·</span>
          <div className="flex items-center gap-1 text-[#717786]">
            <Calendar className="size-3.5" />
            <span>{post.date}</span>
          </div>
        </div>

        {/* Author info */}
        <div className="flex items-center gap-3 text-xs text-[#414754] pb-4 border-b border-[#e5eeff]">
          <div className="w-9 h-9 rounded-full bg-[#d8e2ff] text-[#001a41] flex items-center justify-center font-bold">
            ENG
          </div>
          <div>
            <div className="font-bold text-[#0b1c30]">{post.author}</div>
            <div className="text-slate-500">{post.authorRole} · IT Kingdom Bengaluru</div>
          </div>
        </div>

        {/* Image */}
        <div className="w-full h-64 md:h-80 rounded-xl overflow-hidden bg-slate-100 shadow-inner">
          <img
            src={post.image}
            alt={post.title}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Paragraphs */}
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
            <Badge variant="primary" size="sm">Takeaways</Badge>
            <span>Key Engineering Takeaways</span>
          </div>
          <ul className="space-y-2 text-xs text-[#0b1c30]">
            {post.keyTakeaways.map((point, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <Check className="size-4 text-[#cd4811] shrink-0 mt-0.5" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Bottom CTA in article */}
        <div className="bg-gradient-to-r from-[#213145] to-[#0059bb] text-white rounded-xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
          <div>
            <h4 className="font-headline font-bold text-base">Experiencing Similar Hardware Troubles?</h4>
            <p className="text-xs text-[#d8e2ff] mt-0.5">
              Get free bench diagnosis at Indiranagar &amp; Chandra Layout Hubs, or order doorstep dispatch.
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
            Book Free Diagnosis
          </Button>
        </div>
      </div>
    </Dialog>
  );
};
