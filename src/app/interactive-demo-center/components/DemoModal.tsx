'use client';

import Pattern from './Pattern';
import { useEffect, useRef, useState } from 'react';
import Icon from '@/components/ui/AppIcon';

interface DemoModalProps {
  demo: {
    id: number;
    title: string;
    description: string;
    category: string;
    difficulty: string;
    duration: string;

    tags: string[];
    fullDescription: string;
    features: string[];
    learningOutcomes: string[];
  } | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function DemoModal({ demo, isOpen, onClose }: DemoModalProps) {
  const [progress, setProgress] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const modal = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (isOpen) modal.current?.showModal();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    if (isRunning && progress < 100) {
      const timer = setTimeout(() => {
        setProgress((prev) => Math.min(prev + 10, 100));
      }, 500);
      return () => clearTimeout(timer);
    }
    if (progress === 100) {
      setIsRunning(false);
    }
  }, [isRunning, progress, isOpen]);

  if (!isOpen || !demo) return null;

  const handleStartDemo = () => {
    setProgress(0);
    setIsRunning(true);
  };

  const handleResetDemo = () => {
    setProgress(0);
    setIsRunning(false);
  };

  return (
    <dialog
      ref={modal}
      onCancel={onClose}
      aria-labelledby="demo-title"
      className="m-auto w-[calc(100%-32px)] max-w-3xl overflow-hidden rounded-3xl p-0 backdrop:bg-[#142f2a]/60"
    >
      <div className="bg-card border border-border rounded-3xl w-full max-h-[86dvh] overflow-y-auto shadow-brand-lg animate-slide-in-bottom">
        <div className="sticky top-0 bg-card border-b border-border p-4 flex items-center justify-between z-10">
          <h2 id="demo-title" className="font-serif text-xl font-normal text-[#193e36] sm:text-2xl">
            {demo.title}
          </h2>
          <button
            onClick={onClose}
            className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition-intelligent"
            aria-label="Close modal"
          >
            <Icon name="XMarkIcon" size={24} />
          </button>
        </div>

        <div className="p-6">
          <div className="mb-4 h-36 overflow-hidden rounded-2xl">
            <Pattern seed={demo.id} />
          </div>
          <p className="mb-6 text-sm text-[#486055]">
            {demo.category} · {demo.difficulty} · {demo.duration}
          </p>
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-card-foreground mb-2">About This Demo</h3>
            <p className="text-sm text-muted-foreground">{demo.fullDescription}</p>
          </div>

          <div className="mb-6">
            <h3 className="text-lg font-semibold text-card-foreground mb-3">Key Features</h3>
            <ul className="space-y-2">
              {demo.features.map((feature, index) => (
                <li key={index} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <Icon
                    name="CheckCircleIcon"
                    size={20}
                    className="text-success flex-shrink-0 mt-0.5"
                    variant="solid"
                  />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mb-6">
            <h3 className="text-lg font-semibold text-card-foreground mb-3">Learning Outcomes</h3>
            <ul className="space-y-2">
              {demo.learningOutcomes.map((outcome, index) => (
                <li key={index} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <Icon
                    name="AcademicCapIcon"
                    size={20}
                    className="text-accent flex-shrink-0 mt-0.5"
                  />
                  <span>{outcome}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-muted rounded-lg p-6 mb-6">
            <div className="flex flex-wrap gap-3 items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-card-foreground">Simulated demo</h3>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Progress:</span>
                <span className="text-sm font-semibold text-primary">{progress}%</span>
              </div>
            </div>

            <div className="w-full bg-background rounded-full h-3 mb-4 overflow-hidden">
              <div
                className="h-full bg-[#18594a] transition-all duration-500 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={handleStartDemo}
                disabled={isRunning}
                className="mm-button flex-1 disabled:opacity-60"
              >
                <Icon name="PlayIcon" size={16} variant="solid" />
                {isRunning ? 'Running...' : 'Start Demo'}
              </button>
              <button onClick={handleResetDemo} className="mm-button mm-secondary">
                <Icon name="ArrowPathIcon" size={16} />
                Reset
              </button>
            </div>

            {progress === 100 && (
              <div className="mt-4 p-4 bg-success/10 border border-success rounded-md flex items-start gap-3">
                <Icon
                  name="CheckCircleIcon"
                  size={24}
                  className="text-success flex-shrink-0"
                  variant="solid"
                />
                <div>
                  <h4 className="text-sm font-semibold text-success mb-1">Simulation complete</h4>
                  <p className="text-xs text-muted-foreground">
                    Reset to replay this example or return to the library.
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {demo.tags.map((tag, index) => (
              <span
                key={index}
                className="px-3 py-1 text-xs font-medium text-text-secondary bg-muted rounded-full"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </dialog>
  );
}
