# Basic fetch example

This example shows the smallest integration: call your own API route and pass the `fetch` promise to `useStreamChat`.

```tsx
import { useStreamChat } from 'react-stream-chat';

export function Chat() {
  const { stream, text, isStreaming, error, reset } = useStreamChat();

  async function send(message: string) {
    await stream(
      fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
      })
    );
  }

  return (
    <main>
      <button onClick={() => send('Explain streaming in one sentence.')} disabled={isStreaming}>
        Send
      </button>
      <button onClick={reset}>Reset</button>
      <pre>{text}</pre>
      {error && <p>{error.message}</p>}
    </main>
  );
}
```

Your server can return plain streamed text or SSE chunks like:

```txt
data: {"choices":[{"delta":{"content":"Hello"}}]}

data: {"choices":[{"delta":{"content":" world"}}]}

data: [DONE]
```
