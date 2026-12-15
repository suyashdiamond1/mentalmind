'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { PlayIcon, PauseIcon } from '@heroicons/react/24/solid';
import { XMarkIcon, ArrowRightIcon, CheckIcon } from '@heroicons/react/24/outline';
import { Imprint } from '@/components/common/Brand';
import LinePrint, { type Practice } from './LinePrint';
import s from './room.module.css';

const senses = [
  ['Look around', 'Find three things you can see. Notice a colour in each.'],
  ['Listen', 'Notice two sounds, near or far. You can also look for two textures.'],
  ['Feel', 'Notice one point of contact, like your feet on the floor.'],
];
const smallSteps = {
  Study: 'Read one paragraph and pick out a key idea.',
  Write: 'Write one rough sentence. Edit it later.',
  Tidy: 'Put three things back where they belong.',
};
type Task = keyof typeof smallSteps;
const finish = {
  breathe: ['Take your time.', 'Let your breathing settle into its own rhythm.'],
  ground: ['Right here.', 'Pick one detail you’d like to remember from this moment.'],
  focus: ['You made a start.', 'Keep going if you like, or leave it here for now.'],
};

function clock(seconds: number) {
  return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
}

// Elapsed time is measured against a monotonic clock so background tabs
// and delayed callbacks cannot stretch the exercise or skip the end state.
export default function PracticeRoom({
  mode,
  origin,
  onClose,
}: {
  mode: Practice;
  origin: string;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [task, setTask] = useState<Task | null>(null);
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const elapsed = useRef(0);
  const breathing = mode === 'breathe';
  const grounding = mode === 'ground';
  const duration = breathing ? 30 : 120;
  const choosing = mode === 'focus' && !task;
  const finished = grounding ? step === senses.length : seconds >= duration;
  const running = !choosing && !grounding && !paused && !finished;
  const cue = seconds % 10;
  const focusControl = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const panel = dialog.current!;
    panel.showModal();
    return () => panel.close();
  }, []);
  useEffect(() => {
    if (finished || task) focusControl.current?.focus({ preventScroll: true });
  }, [finished, task]);
  useEffect(() => {
    if (!running) return;
    const start = performance.now();
    const tick = () =>
      setSeconds(
        Math.min(duration, Math.floor((elapsed.current + performance.now() - start) / 1000))
      );
    const id = window.setInterval(tick, 200);
    return () => {
      window.clearInterval(id);
      elapsed.current += performance.now() - start;
    };
  }, [running, duration]);

  const [title, description] = finished
    ? finish[mode]
    : grounding
      ? senses[step]
      : choosing
        ? ['What’s next?', 'Choose one small task for the next two minutes.']
        : breathing
          ? [paused ? 'Paused' : cue < 4 ? 'Breathe in' : 'Breathe out', '']
          : [clock(duration - seconds), task ? smallSteps[task] : ''];
  const Toggle = paused ? PlayIcon : PauseIcon;
  const close = () => dialog.current?.close();

  return (
    <dialog
      ref={dialog}
      className={s.room}
      data-mode={mode}
      aria-label={{ breathe: 'Breathe', ground: 'Ground', focus: 'Focus' }[mode]}
      style={{ '--source': origin } as CSSProperties}
      onClose={(e) => {
        if (!e.currentTarget.open) onClose();
      }}
    >
      <div className={s.canvas}>
        <header className={s.bar}>
          <span>
            <Imprint />
            MentalMind
          </span>
          <button aria-label="Close exercise" type="button" onClick={close}>
            Close
            <XMarkIcon aria-hidden="true" />
          </button>
        </header>
        <div className={s.scene}>
          <div
            className={s.frame}
            data-breathing={breathing && !finished}
            data-finished={finished}
            data-paused={paused}
            data-step={grounding ? step : undefined}
          >
            <LinePrint mode={mode} />
            {task && !finished && (
              <svg className={s.orbit} viewBox="-275 -275 550 550" aria-hidden="true" fill="none">
                <circle r="145" stroke="#a34c2a" opacity=".21" />
                <circle
                  r="145"
                  pathLength="120"
                  stroke="#a34c2a"
                  strokeWidth="2"
                  strokeDasharray="120"
                  strokeDashoffset={duration - seconds}
                  transform="rotate(-90)"
                />
                <circle
                  r="6"
                  cy="-145"
                  fill="#a34c2a"
                  style={{ transform: 'rotate(' + (360 * seconds) / duration + 'deg)' }}
                />
              </svg>
            )}
            <div className={s.center}>
              {finished ? (
                <CheckIcon className={s.check} aria-hidden="true" />
              ) : (
                <div className={s.caption}>
                  {grounding
                    ? 'Step ' + (step + 1) + ' of 3'
                    : breathing
                      ? 'Breath ' + (Math.floor(seconds / 10) + 1) + ' of 3'
                      : paused
                        ? 'Paused'
                        : task || 'Focus'}
                </div>
              )}
              <div
                aria-live={mode === 'focus' && !finished && task ? 'off' : 'polite'}
                aria-atomic="true"
              >
                <h2
                  key={breathing ? title : step}
                  className={task && !finished ? s.digits : undefined}
                >
                  {title}
                </h2>
                {description && <p>{description}</p>}
              </div>
              {breathing && !finished && (
                <span className={s.count} aria-hidden="true">
                  {(cue < 4 ? 4 : 10) - cue}
                </span>
              )}
            </div>
          </div>
        </div>
        <div className={s.tools}>
          {finished ? (
            <button ref={focusControl} type="button" className="mm-button" onClick={close}>
              Back to MentalMind <ArrowRightIcon className="size-4" aria-hidden="true" />
            </button>
          ) : choosing ? (
            <div className={s.buttons}>
              {(Object.keys(smallSteps) as Task[]).map((name) => (
                <button
                  className="mm-button mm-secondary"
                  type="button"
                  key={name}
                  onClick={() => setTask(name)}
                >
                  {name}
                </button>
              ))}
            </div>
          ) : grounding ? (
            <button type="button" className="mm-button" onClick={() => setStep(step + 1)}>
              {step === 2 ? 'Finish' : 'Next'}{' '}
              <ArrowRightIcon className="size-4" aria-hidden="true" />
            </button>
          ) : (
            <div className={s.buttons}>
              <button
                type="button"
                ref={focusControl}
                className="mm-button"
                onClick={() => setPaused(!paused)}
              >
                <Toggle aria-hidden="true" className="size-4" />
                {paused ? 'Resume' : 'Pause'}
              </button>
              {!breathing && (
                <button
                  type="button"
                  className="mm-button mm-secondary"
                  onClick={() => setSeconds(duration)}
                >
                  I’m done
                </button>
              )}
            </div>
          )}
          {breathing && !finished && (
            <p>
              <span>{clock(duration - seconds)}</span> left · Follow at your own pace.
            </p>
          )}
        </div>
      </div>
    </dialog>
  );
}
