'use client';

import { useState } from 'react';

import Pattern from '../../interactive-demo-center/components/Pattern';
import Icon from '@/components/ui/AppIcon';

interface SolutionCardProps {
  solution: {
    id: number;
    title: string;
    category: string;
    description: string;

    complexity: string;
    implementationTime: string;
    industry: string[];
    metrics: {
      accuracy: string;
      performance: string;
      satisfaction: string;
    };
    features: string[];
  };
  onViewDetails: (id: number) => void;
}

export default function SolutionCard({ solution, onViewDetails }: SolutionCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="group flex min-w-0 flex-col overflow-hidden rounded-3xl border border-[#193e36]/10 bg-white transition-shadow hover:shadow-[0_10px_32px_rgba(25,62,54,.08)]">
      <div className="relative h-36 overflow-hidden">
        <Pattern seed={solution.id} />
        <span className="absolute left-4 top-4 rounded-full bg-[#faf9f3] px-3 py-1 text-xs font-semibold text-[#193e36]">
          {solution.complexity}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h3 className="font-serif text-2xl font-normal text-[#193e36] leading-tight tracking-tight mb-2">
              {solution.title}
            </h3>
            <p className="text-sm text-[#18594a] font-medium">{solution.category}</p>
          </div>
        </div>

        <p className="text-sm text-muted-foreground mb-4 leading-relaxed">{solution.description}</p>

        <div className="flex flex-wrap gap-2 mb-4">
          {solution.industry.slice(0, 3).map((ind, idx) => (
            <span key={idx} className="px-2 py-1 text-xs bg-muted text-muted-foreground rounded">
              {ind}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-1 min-[420px]:grid-cols-3 gap-2 mt-auto mb-4 p-3 bg-[#eff3ea] rounded-xl">
          <div className="text-center">
            <p className="text-xs text-muted-foreground mb-1">Accuracy</p>
            <p className="text-sm font-semibold text-card-foreground">
              {solution.metrics.accuracy}
            </p>
          </div>
          <div className="text-center min-[420px]:border-x border-border">
            <p className="text-xs text-muted-foreground mb-1">Performance</p>
            <p className="text-sm font-semibold text-card-foreground">
              {solution.metrics.performance}
            </p>
          </div>
          <div className="text-center">
            <p className="text-xs text-muted-foreground mb-1">Satisfaction</p>
            <p className="text-sm font-semibold text-card-foreground">
              {solution.metrics.satisfaction}
            </p>
          </div>
        </div>

        <button
          aria-expanded={isExpanded}
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center justify-between w-full text-sm text-primary hover:text-action-blue transition-intelligent mb-3"
        >
          <span className="font-medium">Key Features</span>
          <Icon name={isExpanded ? 'ChevronUpIcon' : 'ChevronDownIcon'} size={20} />
        </button>

        {isExpanded && (
          <ul className="space-y-2 mb-4">
            {solution.features.map((feature, idx) => (
              <li key={idx} className="flex items-start text-sm text-muted-foreground">
                <Icon
                  name="CheckCircleIcon"
                  size={16}
                  className="text-success mr-2 mt-0.5 flex-shrink-0"
                />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="flex flex-wrap gap-2 items-center justify-between pt-4 border-t border-border">
          <div className="flex items-center text-sm text-muted-foreground">
            <Icon name="ClockIcon" size={16} className="mr-1" />
            <span>{solution.implementationTime}</span>
          </div>
          <button
            onClick={() => onViewDetails(solution.id)}
            className="rounded-full bg-[#18594a] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#193e36]"
          >
            View Details
          </button>
        </div>
      </div>
    </div>
  );
}
