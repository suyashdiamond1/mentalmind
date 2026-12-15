import type { InitProgressReport } from '@mlc-ai/web-llm';

export type ModelProgress = {
  phase: 'checking' | 'download' | 'cache' | 'compile';
  stage: string;
  progress: number;
  etaSeconds: number | null;
};

// WebLLM 0.2.86 starts the percentage over for each phase. Only the fetching
// reports measure completed bytes against total weight bytes for this download.
export function modelProgress(
  { progress, text, timeElapsed }: InitProgressReport,
  cached: boolean | null
): ModelProgress {
  const fraction = Number.isFinite(progress) ? Math.max(0, Math.min(progress, 1)) : 0;
  const status = { progress: Math.floor(fraction * 100), etaSeconds: null };

  if (/^Finish loading/i.test(text)) {
    return { ...status, phase: 'compile', stage: 'Finishing setup' };
  }
  if (/shader/i.test(text)) {
    return { ...status, phase: 'compile', stage: 'Preparing graphics' };
  }
  if (/^Loading model from cache/i.test(text)) {
    return {
      ...status,
      phase: 'cache',
      stage: cached ? 'Opening saved files' : 'Loading files into memory',
    };
  }
  if (/^Fetching param cache/i.test(text)) {
    if (fraction === 1) {
      return { ...status, progress: 0, phase: 'cache', stage: 'Loading files into memory' };
    }
    // The SDK rounds elapsed seconds up. Wait for a meaningful sample and
    // recalculate on completed shards only, never counting down on a timer.
    const etaSeconds =
      fraction > 0 && Number.isFinite(timeElapsed) && timeElapsed >= 2
        ? Math.max(1, Math.round((timeElapsed * (1 - fraction)) / fraction))
        : null;
    return { ...status, phase: 'download', stage: 'Downloading files', etaSeconds };
  }
  // The runtime emits "Start to fetch params" even on a full cache hit.
  if (cached === false && /^Start to fetch params/i.test(text)) {
    return { ...status, phase: 'download', stage: 'Downloading files' };
  }
  return cached
    ? { ...status, phase: 'cache', stage: 'Opening saved files' }
    : { ...status, phase: 'checking', stage: 'Preparing MentalMind' };
}
