# react-stream-chat

**The simplest way to stream LLM responses into your React app.**

[![npm version](https://img.shields.io/npm/v/react-stream-chat?style=flat)](https://www.npmjs.com/package/react-stream-chat)
[![CI](https://github.com/Ziad-777/react-stream-chat/actions/workflows/ci.yml/badge.svg)](https://github.com/Ziad-777/react-stream-chat/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue?logo=typescript)](https://www.typescriptlang.org/)

<!-- Add demo.gif here -->

Every developer building an AI app needs to stream responses. The native fetch API supports it,
but wiring it up cleanly in React — handling state, errors, SSE parsing, and cleanup — takes
hours. `react-stream-chat` does it in one hook, compatible with any LLM API.

---

## Install

```bash
npm install react-stream-chat
```

## Quickstart

```tsx
import { useStreamChat } from 'react-stream-chat';

function App() {
  const { stream, isStreaming, text } = useStreamChat();

  const ask = () =>
    stream(
      fetch('/api/chat', {
        method: 'POST',
        body: JSON.stringify({ message: 'Hello!' }),
      })
    );

  return (
    <div>
      <button onClick={ask} disabled={isStreaming}>Ask</button>
      <p>{text}{isStreaming && '▌'}</p>
    </div>
  );
}
```

## Drop-in component

```tsx
import { StreamChatUI } from 'react-stream-chat';

<StreamChatUI
  fetchFn={(msg) =>
    fetch('/api/chat', { method: 'POST', body: JSON.stringify({ message: msg }) })
  }
  placeholder="Ask anything..."
/>
```

---

## API

### `useStreamChat(options?)`

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `onChunk` | `(chunk: string) => void` | — | Called on every text chunk received |
| `onDone` | `(fullText: string) => void` | — | Called when streaming completes |
| `onError` | `(err: Error) => void` | — | Called on any error |

**Returns:**

| Value | Type | Description |
|-------|------|-------------|
| `stream` | `(fetchPromise: Promise<Response>) => void` | Start streaming from a fetch call |
| `isStreaming` | `boolean` | True while stream is active |
| `text` | `string` | Accumulated text so far |
| `error` | `Error \| null` | Last error, if any |
| `reset` | `() => void` | Clear text and error state |

### Works with

- **Anthropic** — `anthropic.messages.stream(...)` or raw fetch with `stream: true`
- **OpenAI** — `openai.chat.completions.create({ stream: true })`
- **Ollama** — `/api/generate` with `stream: true`
- **Any API** that returns a `ReadableStream` or Server-Sent Events

---

## Examples

See [`examples/`](./examples) for runnable demos:
- [`basic/`](./examples/basic) — plain fetch, no SDK
- [`with-anthropic/`](./examples/with-anthropic) — using the Anthropic SDK on the server

---

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](./CONTRIBUTING.md) first.

Found a bug? [Open an issue](https://github.com/Ziad-777/react-stream-chat/issues/new?template=bug_report.md).
Have an idea? [Request a feature](https://github.com/Ziad-777/react-stream-chat/issues/new?template=feature_request.md).

---

## License

MIT © [Ziad-777](https://github.com/Ziad-777)
