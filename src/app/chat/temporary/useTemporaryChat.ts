import { useCallback, useEffect, useRef, useState } from 'react';
import { type ChatTurn, HISTORY_LIMIT, MAX_MESSAGE_LENGTH } from '@/lib/temporaryChat';
import { useMLC } from '@/contexts/MLCContext';

export type SavedChat = {
  messages: ChatTurn[];
  getSessionId: () => Promise<string>;
  savePair: (id: string, pair: ChatTurn[]) => Promise<boolean>;
};

export type Channel = { kind: 'browser' | 'temporary' } | { kind: 'saved'; chat: SavedChat };

// The local model has a 4K token context. Include recent complete pairs within a conservative budget.
function localContext(history: ChatTurn[], message: string) {
  const context: ChatTurn[] = [{ role: 'user', content: message }];
  let remaining = 5200 - message.length;
  for (let i = history.length - 2; i >= 0; i -= 2) {
    remaining -= history[i].content.length + history[i + 1].content.length;
    if (remaining < 0) break;
    context.unshift(history[i], history[i + 1]);
  }
  return context;
}

// Each channel mounts a fresh instance so neither drafts nor messages cross modes.
export function useConversation(channel: Channel) {
  const { replyLocally, releaseLocalAI } = useMLC();
  const [messages, setMessages] = useState<ChatTurn[]>(
    channel.kind === 'saved' ? channel.chat.messages : []
  );
  const [draft, setDraft] = useState('');
  const [pending, setPending] = useState('');
  const [partial, setPartial] = useState('');
  const [error, setError] = useState('');
  const request = useRef<AbortController | null>(null);

  const clear = useCallback(() => {
    request.current?.abort();
    request.current = null;
    setMessages([]);
    setPartial('');
    setDraft('');
    setPending('');
    setError('');
    if (channel.kind === 'browser') releaseLocalAI();
  }, [channel.kind, releaseLocalAI]);

  useEffect(() => {
    if (channel.kind !== 'saved') window.addEventListener('pagehide', clear);
    return () => {
      window.removeEventListener('pagehide', clear);
      request.current?.abort();
      if (channel.kind === 'browser') releaseLocalAI();
    };
  }, [clear, channel.kind, releaseLocalAI]);

  function stop() {
    request.current?.abort();
    request.current = null;
    setDraft(pending);
    setPending('');
    setPartial('');
  }

  async function send() {
    const message = draft.trim();
    if (!message || request.current || message.length > MAX_MESSAGE_LENGTH) return;
    const controller = new AbortController();
    const { signal } = controller;
    request.current = controller;
    setError('');
    setPending(message);
    setDraft('');

    const history = messages.slice(-HISTORY_LIMIT);
    try {
      let reply: string;
      let sessionId: string | undefined;
      if (channel.kind === 'browser') {
        reply = await replyLocally(localContext(history, message), signal, (text) => {
          if (!signal.aborted) setPartial(text);
        });
      } else {
        if (channel.kind === 'saved') sessionId = await channel.chat.getSessionId();
        if (signal.aborted) return;
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          cache: 'no-store',
          credentials: 'omit',
          signal,
          body: JSON.stringify(
            channel.kind === 'saved'
              ? { message, sessionId }
              : {
                  temporary: true,
                  message,
                  history: history.map(({ role, content }) => ({
                    role,
                    content: content.slice(0, MAX_MESSAGE_LENGTH),
                  })),
                }
          ),
        });
        const data = await response.json();
        if (signal.aborted) return;
        if (!response.ok) {
          setError(data?.userMessage || 'No reply came through. Please try again.');
          setDraft(message);
          return;
        }
        reply = data.message;
      }
      if (signal.aborted) return;
      if (!reply?.trim()) throw new Error('Empty reply');
      const pair: ChatTurn[] = [
        { role: 'user', content: message },
        { role: 'assistant', content: reply },
      ];
      if (channel.kind === 'saved' && sessionId) {
        const saved = await channel.chat.savePair(sessionId, pair).catch(() => false);
        if (signal.aborted) return;
        if (!saved)
          setError('Your reply is here, but we couldn’t save this exchange to your history.');
      }
      setMessages([...messages, ...pair]);
    } catch {
      if (signal.aborted) return;
      setDraft(message);
      setError(
        channel.kind === 'browser'
          ? 'WebLLM couldn’t reply. Try a shorter message or clear this chat. Your text stayed on this device.'
          : 'Couldn’t connect. Check your connection and try again.'
      );
    } finally {
      if (request.current === controller) {
        request.current = null;
        setPending('');
        setPartial('');
      }
    }
  }

  return { messages, draft, setDraft, pending, partial, error, send, clear, stop };
}
