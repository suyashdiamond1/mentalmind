'use client';

import Pattern from './Pattern';
import Icon from '@/components/ui/AppIcon';

interface DemoCardProps {
  demo: {
    id: number;
    title: string;
    description: string;
    category: string;
    difficulty: string;
    duration: string;

    tags: string[];
  };
  onLaunch: (demoId: number) => void;
}

export default function DemoCard({ demo, onLaunch }: DemoCardProps) {
  return (
    <div className="group flex min-w-0 flex-col overflow-hidden rounded-3xl border border-[#193e36]/10 bg-white transition-shadow hover:shadow-[0_10px_32px_rgba(25,62,54,.08)]">
      <div className="relative h-36 overflow-hidden">
        <Pattern seed={demo.id} />
        <span className="absolute left-4 top-4 rounded-full bg-[#faf9f3] px-3 py-1 text-xs font-semibold text-[#193e36]">
          {demo.difficulty}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs font-medium text-[#18594a] mr-auto">{demo.category}</span>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Icon name="ClockIcon" size={14} />
            <span>{demo.duration}</span>
          </div>
        </div>

        <h3 className="font-serif text-2xl font-normal leading-tight tracking-tight text-[#193e36] mt-2 mb-3">
          {demo.title}
        </h3>

        <p className="text-sm leading-relaxed text-muted-foreground mb-5">{demo.description}</p>

        <div className="flex flex-wrap gap-2 mb-4">
          {demo.tags.map((tag, index) => (
            <span key={index} className="px-2 py-1 text-xs text-text-secondary bg-muted rounded">
              {tag}
            </span>
          ))}
        </div>

        <button onClick={() => onLaunch(demo.id)} className="mm-button mt-auto w-full">
          <Icon name="PlayIcon" size={16} variant="solid" />
          Explore demo
        </button>
      </div>
    </div>
  );
}
