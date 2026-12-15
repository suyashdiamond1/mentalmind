'use client';

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import type { MLCEngine } from '@mlc-ai/web-llm';
import type { ChatTurn } from '@/lib/temporaryChat';
import { modelProgress, type ModelProgress } from '@/lib/modelProgress';

type ModelState =
  | { state: 'idle' | 'ready' }
  | ({ state: 'loading' } & ModelProgress)
  | { state: 'failed'; reason: string };

interface MLCContextType {
  model: ModelState;
  initLocalAI: () => Promise<void>;
  releaseLocalAI: () => void;
  replyLocally: (
    messages: ChatTurn[],
    signal: AbortSignal,
    onText: (partial: string) => void
  ) => Promise<string>;
}

const MLCContext = createContext<MLCContextType | undefined>(undefined);

const systemPrompt = `You are MentalMind, an empathetic, non-judgmental mental health companion for students.
Introduce yourself only as MentalMind, an AI companion. When relevant, call this mode “On device”. Do not name the underlying model, provider or software.
Listen first. Keep your responses concise, supportive and conversational. Do not prescribe medication or give professional medical diagnoses.
If someone expresses extreme distress, encourage them to reach out to a professional or a trusted person. In immediate danger, advise contacting local emergency services.`;

export function MLCProvider({ children }: { children: ReactNode }) {
  const [model, setModel] = useState<ModelState>({ state: 'idle' });
  const engine = useRef<MLCEngine | null>(null);
  const starting = useRef(false);
  const generation = useRef(0);
  const queue = useRef(Promise.resolve());

  // The engine can retain its last output even after resetChat. Release it on
  // clear or exit, leaving only the reusable model files in the browser cache.
  const releaseLocalAI = useCallback(() => {
    ++generation.current;
    const wasStarting = starting.current;
    starting.current = false;
    const previous = engine.current;
    engine.current = null;
    setModel({ state: 'idle' });
    if (previous) {
      // Abort a running download promptly. Shader setup may still finish after
      // the abort, so dispose again once reload has settled, before the next init.
      const drained = wasStarting
        ? Promise.allSettled([queue.current, previous.unload()])
        : queue.current;
      queue.current = drained.then(() => previous.unload()).catch(() => {});
    }
  }, []);

  async function initLocalAI() {
    // Cloud and On device share this provider for the lifetime of the chat.
    // Revisiting On device reuses both completed and in-flight setup.
    if (starting.current || engine.current) return;
    const id = ++generation.current;
    starting.current = true;
    setModel({
      state: 'loading',
      phase: 'checking',
      stage: 'Preparing MentalMind',
      progress: 0,
      etaSeconds: null,
    });
    try {
      await queue.current;
      if (id !== generation.current) return;
      const gpu = (
        navigator as Navigator & {
          gpu?: { requestAdapter(): Promise<{ features: { has(name: string): boolean } } | null> };
        }
      ).gpu;
      const adapter = await gpu?.requestAdapter();
      if (id !== generation.current) return;
      if (!adapter) {
        setModel({
          state: 'failed',
          reason:
            'This browser can’t run MentalMind on this device. Try updating your browser or enabling hardware acceleration.',
        });
        return;
      }
      // Both the runtime and weights are fetched only on explicit user action.
      const { MLCEngine, hasModelInCache } = await import('@mlc-ai/web-llm');
      if (id !== generation.current) return;
      const precision = adapter.features.has('shader-f16') ? 'q4f16_1' : 'q4f32_1';
      const modelId = 'Llama-3.2-1B-Instruct-' + precision + '-MLC';
      // Cache detection is a hint. A storage error must not block model loading.
      const cached = await hasModelInCache(modelId).catch(() => null);
      if (id !== generation.current) return;
      if (cached) {
        setModel({
          state: 'loading',
          phase: 'cache',
          stage: 'Opening saved files',
          progress: 0,
          etaSeconds: null,
        });
      }
      const instance = new MLCEngine({
        logLevel: 'SILENT',
        initProgressCallback: (report) => {
          if (id !== generation.current || !starting.current) return;
          setModel({ state: 'loading', ...modelProgress(report, cached) });
        },
      });
      engine.current = instance;
      const setup = instance.reload(modelId);
      queue.current = setup.catch(() => {});
      await setup;
      if (id !== generation.current) return;
      setModel({ state: 'ready' });
    } catch {
      if (id !== generation.current) return;
      releaseLocalAI();
      setModel({
        state: 'failed',
        reason:
          'MentalMind couldn’t start on this device. Check your connection or close other tabs and try again.',
      });
    } finally {
      if (id === generation.current) starting.current = false;
    }
  }

  function replyLocally(
    messages: ChatTurn[],
    signal: AbortSignal,
    onText: (partial: string) => void
  ) {
    // Wait for any previous cancellation and KV-cache clearing before reuse.
    const job = queue.current.then(async () => {
      const current = engine.current;
      if (!current || signal.aborted) throw new Error('On-device chat is unavailable.');
      const interrupt = () => {
        void current.interruptGenerate().catch(() => {});
      };
      signal.addEventListener('abort', interrupt, { once: true });
      try {
        const stream = await current.chat.completions.create({
          stream: true,
          messages: [{ role: 'system', content: systemPrompt }, ...messages],
          max_tokens: 450,
          temperature: 0.65,
          extra_body: { resumable: { enabled: false } },
        });
        if (signal.aborted || engine.current !== current) return '';
        let text = '';
        for await (const chunk of stream) {
          if (signal.aborted || engine.current !== current) return '';
          const delta = chunk.choices[0]?.delta?.content;
          if (delta) {
            text += delta;
            onText(text);
          }
        }
        return text.trim();
      } finally {
        signal.removeEventListener('abort', interrupt);
        // Keep model weights warm, never the previous conversation.
        try {
          if (engine.current === current) await current.resetChat();
        } catch {
          if (engine.current === current) {
            releaseLocalAI();
            setModel({
              state: 'failed',
              reason: 'MentalMind disconnected. Try again to keep chatting on this device.',
            });
          }
        }
      }
    });
    queue.current = job.then(
      () => undefined,
      () => undefined
    );
    return job;
  }

  return (
    <MLCContext.Provider value={{ model, initLocalAI, releaseLocalAI, replyLocally }}>
      {children}
    </MLCContext.Provider>
  );
}

export function useMLC() {
  const context = useContext(MLCContext);
  if (!context) throw new Error('useMLC must be used within an MLCProvider');
  return context;
}
