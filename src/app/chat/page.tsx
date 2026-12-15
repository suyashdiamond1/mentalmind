'use client';

import { useEffect, useRef, useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase/client';
import type { ChatTurn } from '@/lib/temporaryChat';
import ChatRoom from './ChatRoom';

function LoadingChat() {
  return (
    <main role="status" className="grid min-h-dvh place-items-center text-sm text-[#18594a]">
      Opening your chat…
    </main>
  );
}

function SavedRoom({ userId, existingId }: { userId: string; existingId: string | null }) {
  const session = useRef(existingId);
  const [messages, setMessages] = useState<ChatTurn[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>(
    existingId ? 'loading' : 'ready'
  );

  useEffect(() => {
    if (!existingId) return;
    const controller = new AbortController();
    const load = async () => {
      const { data } = await supabase
        .from('chat_sessions')
        .select('id')
        .eq('user_id', userId)
        .eq('id', existingId)
        .abortSignal(controller.signal)
        .single();
      if (controller.signal.aborted) return;
      if (!data) return setStatus('failed');

      const result = await supabase
        .from('chat_messages')
        .select('message_content, is_bot_response')
        .eq('session_id', existingId)
        .eq('user_id', userId)
        .order('created_at', { ascending: true })
        .abortSignal(controller.signal);
      if (controller.signal.aborted) return;
      if (result.error) return setStatus('failed');
      setMessages(
        result.data.map((row: { message_content: string; is_bot_response: boolean }) => ({
          role: row.is_bot_response ? 'assistant' : 'user',
          content: row.message_content,
        }))
      );
      setStatus('ready');
    };
    void load().catch(() => {
      if (!controller.signal.aborted) setStatus('failed');
    });
    return () => controller.abort();
  }, [existingId, userId]);

  // Opening on-device chat alone must never create a blank session in account history.
  async function getSessionId(): Promise<string> {
    if (session.current) return session.current;
    const { data, error } = await supabase
      .from('chat_sessions')
      .insert({
        user_id: userId,
        title: 'Chat · ' + new Date().toLocaleDateString(),
        session_status: 'active',
      })
      .select('id')
      .single();
    if (error || !data) throw new Error('Could not open chat');
    session.current = data.id;
    return data.id;
  }

  async function savePair(id: string, pair: ChatTurn[]) {
    const now = Date.now();
    const { error } = await supabase.from('chat_messages').insert(
      pair.map((turn, index) => ({
        session_id: id,
        user_id: userId,
        message_content: turn.content,
        is_bot_response: turn.role === 'assistant',
        created_at: new Date(now + index).toISOString(),
      }))
    );
    if (error) return false;
    setMessages((previous) => [...previous, ...pair]);
    return true;
  }

  if (status === 'loading') return <LoadingChat />;
  if (status === 'failed') {
    return (
      <main className="grid min-h-dvh place-content-center gap-4 p-6 text-center">
        <p role="alert" className="font-serif text-3xl">
          We couldn’t open this chat.
        </p>
        <Link href="/dashboard" className="text-[#18594a] underline underline-offset-4">
          Back to dashboard
        </Link>
      </main>
    );
  }
  return <ChatRoom saved={{ messages, getSessionId, savePair }} />;
}

function ChatContent() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const sessionId = useSearchParams().get('session_id');

  useEffect(() => {
    if (!loading && !user) router.replace(sessionId ? '/login' : '/chat/temporary');
  }, [user, loading, router, sessionId]);

  if (loading || !user) return <LoadingChat />;
  return <SavedRoom key={user.id + ':' + sessionId} userId={user.id} existingId={sessionId} />;
}

export default function ChatPage() {
  return (
    <Suspense fallback={<LoadingChat />}>
      <ChatContent />
    </Suspense>
  );
}
