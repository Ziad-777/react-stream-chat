import React, { CSSProperties } from 'react';
import { useStreamChat } from './useStreamChat';
import type { UseStreamChatOptions } from './types';

interface StreamChatUIProps extends UseStreamChatOptions {
  /** Function that returns a fetch Promise when called with the user's message */
  fetchFn: (message: string) => Promise<Response>;
  placeholder?: string;
  style?: CSSProperties;
  className?: string;
}

/**
 * StreamChatUI — a zero-config drop-in chat component.
 * Bring your own styles or use the className prop.
 *
 * @example
 * <StreamChatUI
 *   fetchFn={(msg) => fetch('/api/chat', { method: 'POST', body: JSON.stringify({ message: msg }) })}
 *   placeholder="Ask anything..."
 * />
 */
export function StreamChatUI({
  fetchFn,
  placeholder = 'Type a message...',
  style,
  className,
  ...hookOptions
}: StreamChatUIProps) {
  const { stream, isStreaming, text, error, reset } = useStreamChat({
    ...hookOptions,
    onChunk: (chunk) => {
      hookOptions.onChunk?.(chunk);
      setMessages((prev) => {
        const updated = [...prev];
        const last = updated[updated.length - 1];
        if (last?.role === 'assistant') {
          updated[updated.length - 1] = { ...last, content: last.content + chunk };
        }
        return updated;
      });
    },
  });
  const [input, setInput] = React.useState('');
  const [messages, setMessages] = React.useState<{ role: 'user' | 'assistant'; content: string }[]>([]);

  const handleSubmit = async () => {
    const trimmed = input.trim();
    if (!trimmed || isStreaming) return;

    setMessages((prev) => [...prev, { role: 'user', content: trimmed }]);
    setInput('');
    reset();

    setMessages((prev) => [...prev, { role: 'assistant', content: '' }]);

    await stream(fetchFn(trimmed));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, ...style }} className={className}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minHeight: 120 }}>
        {messages.map((msg, i) => (
          <div key={i} style={{ alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
            <span style={{ fontWeight: msg.role === 'user' ? 600 : 400 }}>
              {i === messages.length - 1 && msg.role === 'assistant' && isStreaming ? text : msg.content}
            </span>
          </div>
        ))}
        {error && <div style={{ color: 'red', fontSize: 13 }}>Error: {error.message}</div>}
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          placeholder={placeholder}
          disabled={isStreaming}
          style={{ flex: 1, padding: '8px 12px', borderRadius: 6, border: '1px solid #ddd' }}
        />
        <button onClick={handleSubmit} disabled={isStreaming || !input.trim()}>
          {isStreaming ? '...' : 'Send'}
        </button>
      </div>
    </div>
  );
}
