'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowPathIcon,
  CheckIcon,
  ForwardIcon,
  PauseIcon,
  PlayIcon,
} from '@heroicons/react/24/solid';
import {
  clock,
  initial,
  intentions,
  lengths,
  makePlan,
  update,
  type Action,
  type Length,
} from './plan';
import s from './planner.module.css';

export default function StudyPlanner() {
  const [choice, setChoice] = useState(0);
  const [length, setLength] = useState<Length>(25);
  const [session, setSession] = useState(initial);
  const plan = useMemo(() => makePlan(choice, length), [choice, length]);
  const { status, position, elapsed, skipped } = session;
  const ready = status === 'ready';
  const finished = status === 'finished';
  const running = status === 'running';
  const active = plan.findIndex((step) => step.end > position);
  const stage = plan[active];
  const remaining = Math.ceil((length * 60000 - position) / 1000);
  const control = useRef<HTMLButtonElement>(null);

  const send = useCallback(
    (action: Action) => {
      const now = Date.now();
      setSession((previous) => update(previous, action, now, plan));
    },
    [plan]
  );

  useEffect(() => {
    if (!running) return;
    const sync = () => send('tick');
    const timer = window.setInterval(sync, 500);
    document.addEventListener('visibilitychange', sync);
    window.addEventListener('pageshow', sync);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener('pageshow', sync);
    };
  }, [running, send]);

  // Keep the main control reachable when the setup form is replaced by the timer.
  const previousMode = useRef('setup');
  const mode = ready ? 'setup' : finished ? 'finished' : 'timer';
  useEffect(() => {
    if (previousMode.current === mode) return;
    previousMode.current = mode;
    control.current?.focus({ preventScroll: true });
    control.current?.scrollIntoView({ block: 'nearest' });
  }, [mode]);

  return (
    <main className={'mm-container ' + s.planner}>
      <div className={s.left}>
        <p className="mm-eyebrow">Student tools</p>
        <h1>
          Study <em>planner.</em>
        </h1>
        {ready ? (
          <>
            <p className={s.lead}>
              Choose a task and the time you have. We’ll include a short break and a final review.
            </p>
            <fieldset className={s.choices}>
              <legend>What do you want to do?</legend>
              {intentions.map(({ name }, index) => (
                <label key={name}>
                  <input
                    type="radio"
                    name="intention"
                    checked={index === choice}
                    onChange={() => setChoice(index)}
                  />
                  {name}
                </label>
              ))}
            </fieldset>
            <fieldset className={s.duration}>
              <legend>How much time do you have?</legend>
              <div>
                {lengths.map((minutes) => (
                  <label key={minutes}>
                    <input
                      type="radio"
                      className="sr-only"
                      name="duration"
                      checked={length === minutes}
                      onChange={() => setLength(minutes)}
                    />
                    <span>{minutes} min</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <button className="mm-button" ref={control} onClick={() => send('start')}>
              <PlayIcon aria-hidden="true" className="size-4" />
              Start session
            </button>
            <p className={s.hint}>No sign-in needed. Refreshing or leaving clears your plan.</p>
          </>
        ) : finished ? (
          <div className={s.finish}>
            <h2 role="status">
              {remaining === 0 && !skipped.length ? 'Session complete.' : 'Session ended.'}
            </h2>
            <p>
              You spent <strong>{clock(Math.floor(elapsed / 1000))}</strong> on this session.
            </p>
            <p>Before you move on, what’s one thing you want to remember next time?</p>
            <button ref={control} className="mm-button" onClick={() => send('reset')}>
              <ArrowPathIcon aria-hidden="true" className="size-4" />
              Reset planner
            </button>
          </div>
        ) : (
          <section className={s.timer} aria-label="Study timer">
            <div aria-live="polite" aria-atomic="true">
              <p className="mm-eyebrow">
                {running ? 'Step' : 'Paused · Step'} {active + 1} of {plan.length}
              </p>
              <h2>{stage.title}</h2>
              <p>{stage.prompt}</p>
            </div>
            <div className={s.clock} role="timer" aria-label="Time left in this step">
              {clock(Math.ceil((stage.end - position) / 1000))}
            </div>
            <div className={s.bar} aria-hidden="true">
              <span
                style={{
                  transform: 'scaleX(' + (stage.end - position) / (stage.duration * 60000) + ')',
                }}
              />
            </div>
            <div className={s.controls}>
              <button
                className="mm-button"
                ref={control}
                onClick={() => send(running ? 'pause' : 'resume')}
              >
                {running ? (
                  <PauseIcon className="size-4" aria-hidden="true" />
                ) : (
                  <PlayIcon className="size-4" aria-hidden="true" />
                )}
                {running ? 'Pause' : 'Resume'}
              </button>
              {active < plan.length - 1 && (
                <button className={s.textButton} onClick={() => send('skip')}>
                  <ForwardIcon className="size-4" aria-hidden="true" />
                  Skip step
                </button>
              )}
              <button className={s.textButton} onClick={() => send('finish')}>
                Finish
              </button>
            </div>
            <p className={s.hint}>The next step starts automatically. Keep this tab open.</p>
          </section>
        )}
      </div>

      <section className={s.outline} aria-labelledby="plan-title">
        <div className={s.summary}>
          <h2 id="plan-title" aria-live="polite">
            {ready ? 'Your ' + length + '-minute plan' : intentions[choice].name}
          </h2>
          {!ready && !finished && (
            <button className={s.textButton} onClick={() => send('reset')}>
              <ArrowPathIcon aria-hidden="true" className="size-4" /> Reset
            </button>
          )}
        </div>
        {!ready && !finished && (
          <p className={s.hint}>{clock(remaining)} remaining in this session</p>
        )}
        <div className={s.timeline} aria-hidden="true">
          {plan.map(({ duration, title }) => (
            <span key={title} style={{ flex: duration }} />
          ))}
        </div>
        <ol>
          {plan.map(({ title, prompt, duration, end }, i) => {
            const current = !ready && !finished && active === i;
            const omitted = skipped.includes(i);
            const complete = !omitted && position >= end;
            return (
              <li key={title} aria-current={current ? 'step' : undefined}>
                <span className={s.index} aria-hidden="true">
                  {complete ? <CheckIcon className="size-5" /> : String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <h3>{title}</h3>
                  <p>{prompt}</p>
                </div>
                <span className={s.minutes}>
                  {omitted ? 'Skipped' : duration + ' min'}
                  {complete && <span className="sr-only"> completed</span>}
                </span>
              </li>
            );
          })}
        </ol>
      </section>
    </main>
  );
}
