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
import { useConversation, type Channel, type SavedChat } from './temporary/useTemporaryChat';
import ReplyText from './ReplyText';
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
      <ComputerDesktopIcon aria-hidden="true" className="mx-auto mb-4 size-9" />
      <h2>
        WebLLM <em>on this device</em>
      </h2>
      <p>
        Replies run in this browser. WebLLM needs WebGPU and a large initial download of Llama 3.2
        1B. The browser can cache the model for future chats.
      </p>
      {model.state === 'loading' ? (
        <div role="status" className={styles.progress}>
          <p>{model.progress ? model.stage + ' · ' + model.progress + '%' : model.stage + '…'}</p>
          <progress aria-label="Model loading" value={model.progress || undefined} max={100} />
        </div>
      ) : (
        <>
          {model.state === 'failed' && <p role="alert">{model.reason}</p>}
          <button type="button" className={styles.action} onClick={initLocalAI}>
            <ArrowDownTrayIcon className="size-[17px]" aria-hidden="true" />
            {model.state === 'failed' ? 'Retry WebLLM' : 'Load WebLLM'}
          </button>
        </>
      )}
    </section>
  );
}

function Conversation({
  channel,
  changeMode,
  hasAccountChat,
}: {
  channel: Channel;
  changeMode: () => void;
  hasAccountChat: boolean;
}) {
  const { model } = useMLC();
  const { messages, draft, setDraft, pending, partial, error, send, clear, stop } =
    useConversation(channel);
  const [confirmSwitch, setConfirmSwitch] = useState(false);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const local = channel.kind === 'browser';
  const saved = channel.kind === 'saved';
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
  }, [draft, setup]);

  function switchChannel() {
    if (draft || (!saved && !empty)) setConfirmSwitch(true);
    else changeMode();
  }

  function submit() {
    if (confirmSwitch || setup) return;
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
        <div className={styles.toggle} role="group" aria-label="Reply mode">
          <button
            aria-pressed={!local}
            disabled={!!pending}
            onClick={() => local && switchChannel()}
          >
            <CloudIcon aria-hidden="true" />
            Cloud
          </button>
          <button
            aria-pressed={local}
            disabled={!!pending}
            onClick={() => !local && switchChannel()}
          >
            <ComputerDesktopIcon aria-hidden="true" />
            WebLLM
          </button>
        </div>
        {saved ? (
          <Link href="/chat/temporary" className={styles.clear}>
            Temporary chat
            <ArrowRightIcon aria-hidden="true" />
          </Link>
        ) : (
          <button
            className={styles.clear}
            disabled={empty && !draft && !error}
            onClick={() => {
              setConfirmSwitch(false);
              clear();
            }}
          >
            <TrashIcon aria-hidden="true" />
            Clear chat
          </button>
        )}
      </div>
      <p className={styles.notice}>
        {local
          ? 'WebLLM runs on this device. Your chat is temporary and stays out of saved history.'
          : saved
            ? 'Cloud replies are saved to your account. WebLLM opens a separate temporary chat.'
            : 'This chat won’t appear in your history. Leaving or refreshing the page clears it.'}
      </p>
      {confirmSwitch && (
        <div className={styles.confirm} role="alert">
          <span>
            {saved
              ? 'Discard your draft and open WebLLM?'
              : 'Switching clears this temporary chat and draft.'}
          </span>
          <div>
            <button onClick={() => setConfirmSwitch(false)}>Cancel</button>
            <button className={styles.action} onClick={changeMode}>
              {local
                ? hasAccountChat
                  ? 'Return to saved chat'
                  : 'Switch to Cloud'
                : 'Switch to WebLLM'}
            </button>
          </div>
        </div>
      )}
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
                    <Mark /> MentalMind {local ? '· WebLLM' : ''}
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
                      <Mark /> MentalMind · WebLLM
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
              ref={input}
              rows={1}
              autoComplete="off"
              spellCheck={false}
              autoCorrect="off"
              aria-label="Message MentalMind"
              value={draft}
              placeholder={
                pending
                  ? 'Waiting for a reply…'
                  : local
                    ? 'Message WebLLM on this device…'
                    : 'Type a message…'
              }
              readOnly={!!pending || confirmSwitch}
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
              <button
                type="submit"
                aria-label="Send message"
                disabled={!!pending || !draft.trim() || confirmSwitch}
              >
                <ArrowUpIcon className="size-[22px]" strokeWidth={2} aria-hidden="true" />
              </button>
            )}
          </form>
        )}
        <p className={styles.footnote}>
          {draft.length >= MAX_MESSAGE_LENGTH - 100 && (
            <span>{MAX_MESSAGE_LENGTH - draft.length} characters left · </span>
          )}
          {local ? 'Local messages stay in this browser.' : 'Messages go to the cloud for a reply.'}{' '}
          AI can make mistakes.
        </p>
      </div>
    </main>
  );
}

export default function ChatRoom({ saved }: { saved?: SavedChat }) {
  const { user } = useAuth();
  const [local, setLocal] = useState(false);
  const channel: Channel = local
    ? { kind: 'browser' }
    : saved
      ? { kind: 'saved', chat: saved }
      : { kind: 'temporary' };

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
      <Conversation
        key={channel.kind}
        channel={channel}
        changeMode={() => setLocal(!local)}
        hasAccountChat={!!saved}
      />
    </div>
  );
}
