'use client';

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';
import type { MLCEngine } from '@mlc-ai/web-llm';
import type { ChatTurn } from '@/lib/temporaryChat';

type ModelState =
  | { state: 'idle' | 'ready' }
  | { state: 'loading'; progress: number; stage: string }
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
    starting.current = false;
    const previous = engine.current;
    engine.current = null;
    setModel({ state: 'idle' });
    if (previous) {
      queue.current = queue.current.then(() => previous.unload()).catch(() => {});
    }
  }, []);

  async function initLocalAI() {
    if (starting.current || engine.current) return;
    const id = ++generation.current;
    starting.current = true;
    setModel({ state: 'loading', stage: 'Preparing WebLLM', progress: 0 });
    try {
      await queue.current;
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
            'WebGPU is unavailable. Try an updated browser with hardware acceleration on a supported device.',
        });
        return;
      }
      // Both the runtime and weights are fetched only on explicit user action.
      const { MLCEngine } = await import('@mlc-ai/web-llm');
      if (id !== generation.current) return;
      const precision = adapter.features.has('shader-f16') ? 'q4f16_1' : 'q4f32_1';
      const instance = new MLCEngine({
        logLevel: 'SILENT',
        initProgressCallback: ({ progress, text }) => {
          if (id !== generation.current) return;
          // The runtime starts a new percentage when it moves from weights to GPU shaders.
          const stage = /shader/i.test(text)
            ? 'Preparing graphics'
            : /from cache/i.test(text)
              ? 'Reading cached model'
              : 'Loading model';
          setModel({
            state: 'loading',
            stage,
            progress: Math.min(99, Math.max(0, Math.floor(progress * 100))),
          });
        },
      });
      engine.current = instance;
      await instance.reload('Llama-3.2-1B-Instruct-' + precision + '-MLC');
      if (id !== generation.current) return;
      setModel({ state: 'ready' });
    } catch {
      if (id !== generation.current) return;
      releaseLocalAI();
      setModel({
        state: 'failed',
        reason:
          'The model couldn’t load. Check your connection and free up some device memory, then try again.',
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
      if (!current || signal.aborted) throw new Error('Local model unavailable');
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
        if (signal.aborted) return '';
        let text = '';
        for await (const chunk of stream) {
          if (signal.aborted) break;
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
              reason: 'WebLLM disconnected. Reload the model to keep chatting on this device.',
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
