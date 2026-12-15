'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpIcon,
  StopIcon,
  BookOpenIcon,
  ChatBubbleOvalLeftEllipsisIcon,
  CloudIcon,
  ComputerDesktopIcon,
  ArrowDownTrayIcon,
  ClockIcon,
  BookmarkIcon,
  SunIcon,
  TrashIcon,
  ArrowRightIcon,
} from '@heroicons/react/24/outline';
import { EmergencyHelp } from '@/components/common/SOSButton';
import Brand from '@/components/common/Brand';
import { useAuth } from '@/contexts/AuthContext';
import { useMLC } from '@/contexts/MLCContext';
import { MAX_MESSAGE_LENGTH } from '@/lib/temporaryChat';
import { useConversation, type SavedChat } from './temporary/useTemporaryChat';
import ReplyText from './ReplyText';
import ModelLoader, { ModelFlight } from './ModelLoader';
import styles from './chat.module.css';

const starters = [
  { Icon: BookOpenIcon, text: 'I’m stressed about exams' },
  { Icon: ChatBubbleOvalLeftEllipsisIcon, text: 'I just need to vent' },
  { Icon: SunIcon, text: 'I could use a pep talk' },
];

function Mark() {
  return (
    <svg viewBox="0 0 100 100" className={styles.mark} fill="none" aria-hidden="true">
      {Array.from({ length: 16 }, (_, i) => (
        <ellipse
          key={i}
          cx="50"
          cy="31"
          rx="13"
          ry="26"
          stroke="currentColor"
          strokeWidth="1.1"
          transform={'rotate(' + i * 22.5 + ' 50 50)'}
        />
      ))}
    </svg>
  );
}

function ModelSetup() {
  const { model, initLocalAI } = useMLC();
  return (
    <section className={styles.setup}>
      <ModelFlight flying={model.state === 'loading'} />
      <h2>
        MentalMind <em>on this device</em>
      </h2>
      {model.state === 'loading' ? (
        <ModelLoader model={model} />
      ) : (
        <>
          <p>
            The first setup needs a large download and a compatible browser. Your browser can keep
            the files for next time.
          </p>
          {model.state === 'failed' && <p role="alert">{model.reason}</p>}
          <button type="button" className={styles.action} onClick={initLocalAI}>
            <ArrowDownTrayIcon className="size-[17px]" aria-hidden="true" />
            {model.state === 'failed' ? 'Try again' : 'Enable on-device chat'}
          </button>
        </>
      )}
    </section>
  );
}

function Conversation({ account }: { account?: SavedChat }) {
  const { model } = useMLC();
  const [local, setLocal] = useState(false);
  // Only the selected conversation renders. The other stays in memory until this page closes.
  const cloud = useConversation(account ? { kind: 'saved', chat: account } : { kind: 'temporary' });
  const device = useConversation({ kind: 'browser' });
  const { messages, draft, setDraft, pending, partial, error, send, clear, stop } = local
    ? device
    : cloud;
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const saved = !local && !!account;
  const setup = local && model.state !== 'ready';
  const empty = !messages.length && !pending;
  const TitleIcon = saved ? BookmarkIcon : ClockIcon;

  useEffect(() => {
    if (log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages, pending, partial]);

  useEffect(() => {
    const field = input.current;
    if (!field) return;
    field.style.height = 'auto';
    field.style.height = field.scrollHeight + 'px';
  }, [draft, setup, local]);

  function submit() {
    if (setup) return;
    void send();
    input.current?.focus();
  }

  return (
    <main className={styles.conversation}>
      <div className={styles.toolbar}>
        <h1>
          <TitleIcon className="size-[19px]" aria-hidden="true" />
          {saved ? 'Saved chat' : 'Temporary chat'}
        </h1>
        <div className={styles.toggle} data-device={local} role="group" aria-label="Reply mode">
          <button aria-pressed={!local} disabled={!!pending} onClick={() => setLocal(false)}>
            <CloudIcon aria-hidden="true" />
            Cloud
          </button>
          <button aria-pressed={local} disabled={!!pending} onClick={() => setLocal(true)}>
            <ComputerDesktopIcon aria-hidden="true" />
            On device
          </button>
        </div>
        {saved ? (
          <Link href="/chat/temporary" className={styles.clear}>
            Temporary chat
            <ArrowRightIcon aria-hidden="true" />
          </Link>
        ) : (
          <button className={styles.clear} disabled={empty && !draft && !error} onClick={clear}>
            <TrashIcon aria-hidden="true" />
            Clear chat
          </button>
        )}
      </div>
      <p className={styles.notice}>
        {local
          ? 'This conversation stays on your device, separate from Cloud. Leaving the page clears it.'
          : saved
            ? 'Cloud chats are saved to your account. On-device conversations stay separate.'
            : 'Each mode has its own temporary chat. Leaving or refreshing the page clears both.'}
      </p>
      <div className={styles.log} ref={log}>
        {setup ? (
          <ModelSetup />
        ) : empty ? (
          <section className={styles.welcome}>
            <Mark />
            <h2>
              What’s on <em>your mind?</em>
            </h2>
            <p>
              {!saved && !local ? 'No account needed. ' : ''}Start wherever you feel comfortable.
            </p>
            <div className={styles.prompts}>
              {starters.map(({ Icon, text }) => (
                <button
                  key={text}
                  onClick={() => {
                    setDraft(text);
                    input.current?.focus();
                  }}
                >
                  <Icon aria-hidden="true" />
                  {text}
                </button>
              ))}
            </div>
          </section>
        ) : (
          <div
            role="log"
            aria-label={saved ? 'Saved conversation' : 'Temporary conversation'}
            aria-live="polite"
            className={styles.turns}
          >
            {messages.map(({ role, content }, index) =>
              role === 'user' ? (
                <p key={index} className={styles.user}>
                  <span className="sr-only">You: </span>
                  {content}
                </p>
              ) : (
                <article className={styles.assistant} key={index}>
                  <div className={styles.byline}>
                    <Mark /> MentalMind {local ? '· On device' : ''}
                  </div>
                  <ReplyText text={content} />
                </article>
              )
            )}
            {pending && (
              <>
                <p className={styles.user}>{pending}</p>
                {partial ? (
                  <article className={styles.assistant} aria-busy="true">
                    <div className={styles.byline}>
                      <Mark /> MentalMind · On device
                    </div>
                    <ReplyText text={partial} />
                  </article>
                ) : (
                  <p role="status" className={styles.byline}>
                    <Mark />
                    MentalMind is replying…
                  </p>
                )}
              </>
            )}
          </div>
        )}
      </div>
      <div className={styles.controls}>
        {error && <p role="alert">{error}</p>}
        {!setup && (
          <form
            className={styles.composer}
            onSubmit={(event) => {
              event.preventDefault();
              submit();
            }}
          >
            <textarea
              key={local ? 'device' : 'cloud'}
              ref={input}
              rows={1}
              autoComplete="off"
              spellCheck={false}
              autoCorrect="off"
              aria-label="Message MentalMind"
              value={draft}
              placeholder={pending ? 'Waiting for a reply…' : 'Message MentalMind…'}
              readOnly={!!pending}
              maxLength={MAX_MESSAGE_LENGTH}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  submit();
                }
              }}
            />
            {pending && local ? (
              <button
                key="stop"
                type="button"
                aria-label="Stop reply"
                onClick={(event) => {
                  event.preventDefault();
                  stop();
                }}
              >
                <StopIcon className="size-[23px]" aria-hidden="true" />
              </button>
            ) : (
              <button type="submit" aria-label="Send message" disabled={!!pending || !draft.trim()}>
                <ArrowUpIcon className="size-[22px]" strokeWidth={2} aria-hidden="true" />
              </button>
            )}
          </form>
        )}
        <p className={styles.footnote}>
          {draft.length >= MAX_MESSAGE_LENGTH - 100 && (
            <span>{MAX_MESSAGE_LENGTH - draft.length} characters left · </span>
          )}
          {local
            ? 'On-device messages stay in this browser.'
            : 'Messages go to the cloud for a reply.'}{' '}
          AI can make mistakes.
        </p>
      </div>
    </main>
  );
}

export default function ChatRoom({ saved }: { saved?: SavedChat }) {
  const { user } = useAuth();
  const { releaseLocalAI } = useMLC();
  useEffect(() => {
    // Keep the engine warm across mode switches, but never beyond this chat.
    window.addEventListener('pagehide', releaseLocalAI);
    return () => {
      window.removeEventListener('pagehide', releaseLocalAI);
      releaseLocalAI();
    };
  }, [releaseLocalAI]);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.nav}>
          <Brand />
          <div className={styles.navActions}>
            <EmergencyHelp inline />
            <Link href={user ? '/dashboard' : '/login'} className={styles.action}>
              {user ? 'Dashboard' : 'Sign in'}
            </Link>
          </div>
        </div>
      </header>
      <Conversation account={saved} />
    </div>
  );
}
