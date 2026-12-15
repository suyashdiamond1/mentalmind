export const MAX_MESSAGE_LENGTH = 2000;
export const HISTORY_LIMIT = 8;

export type ChatTurn = {
  role: 'user' | 'assistant';
  content: string;
};

// Only complete turns from this page can precede the new user message.
export function parseTemporaryHistory(value: unknown): ChatTurn[] | null {
  if (!Array.isArray(value) || value.length > HISTORY_LIMIT || value.length % 2 !== 0) {
    return null;
  }

  const history: ChatTurn[] = [];
  for (const item of value) {
    const role = history.length % 2 === 0 ? 'user' : 'assistant';
    if (
      item?.role !== role ||
      typeof item.content !== 'string' ||
      !item.content.trim() ||
      item.content.length > MAX_MESSAGE_LENGTH
    ) {
      return null;
    }
    history.push({ role, content: item.content });
  }
  return history;
}
