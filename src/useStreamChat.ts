import { useState, useCallback, useRef } from 'react';
import type { UseStreamChatOptions, UseStreamChatReturn } from './types';

/**
 * useStreamChat — stream LLM responses into your React UI.
 * Works with any API that returns a ReadableStream (Anthropic, OpenAI, Ollama, etc.)
 *
 * @example
 * const { stream, isStreaming, text } = useStreamChat({
 *   onDone: (full) => console.log('Done:', full),
 * });
 * stream(fetch('/api/chat', { method: 'POST', body: JSON.stringify({ prompt }) }));
 */
export function useStreamChat(options: UseStreamChatOptions = {}): UseStreamChatReturn {
  const { onChunk, onDone, onError } = options;

  const [isStreaming, setIsStreaming] = useState(false);
  const [text, setText] = useState('');
  const [error, setError] = useState<Error | null>(null);
  const accumulatedRef = useRef('');

  const reset = useCallback(() => {
    setText('');
    setError(null);
    setIsStreaming(false);
    accumulatedRef.current = '';
  }, []);

  const stream = useCallback(
    async (fetchPromise: Promise<Response>) => {
      reset();
      setIsStreaming(true);

      try {
        const response = await fetchPromise;

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        if (!response.body) {
          throw new Error('Response body is empty — the server did not return a stream.');
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        const appendText = (nextText: string) => {
          if (!nextText) return;

          accumulatedRef.current += nextText;
          setText(accumulatedRef.current);
          onChunk?.(nextText);
        };

        const extractText = (data: string): string => {
          if (!data || data === '[DONE]') return '';

          try {
            const parsed = JSON.parse(data);
            const nextText =
              // OpenAI chat completions stream
              parsed?.choices?.[0]?.delta?.content
              // Anthropic Messages stream
              ?? parsed?.delta?.text
              // Anthropic content block fallback
              ?? parsed?.content_block?.text
              // OpenAI responses-style text deltas and simple JSON fallback
              ?? parsed?.delta
              // Simple JSON fallback
              ?? parsed?.text
              ?? '';

            return typeof nextText === 'string' ? nextText : '';
          } catch {
            return data;
          }
        };

        const flushSseEvent = (event: string) => {
          const dataLines = event
            .split(/\r?\n/)
            .filter((line) => line.startsWith('data:'))
            .map((line) => line.slice(5).replace(/^\s+/, ''));

          if (dataLines.length === 0) return false;

          const data = dataLines.join('\n').trim();
          appendText(extractText(data));
          return true;
        };

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value, { stream: true });
          buffer += chunk;

          if (!buffer.includes('data:')) {
            appendText(chunk);
            buffer = '';
            continue;
          }

          const events = buffer.split(/\r?\n\r?\n/);
          buffer = events.pop() ?? '';

          for (const event of events) {
            flushSseEvent(event);
          }
        }

        const tail = decoder.decode();
        if (tail) buffer += tail;

        if (buffer) {
          const handledAsSse = flushSseEvent(buffer);
          if (!handledAsSse) appendText(buffer);
        }

        onDone?.(accumulatedRef.current);
      } catch (err) {
        const error = err instanceof Error ? err : new Error(String(err));
        setError(error);
        onError?.(error);
      } finally {
        setIsStreaming(false);
      }
    },
    [reset, onChunk, onDone, onError]
  );

  return { stream, isStreaming, text, error, reset };
}
