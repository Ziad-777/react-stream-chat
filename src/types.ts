export interface UseStreamChatOptions {
  onChunk?: (chunk: string) => void;
  onDone?: (fullText: string) => void;
  onError?: (err: Error) => void;
}

export interface UseStreamChatReturn {
  stream: (fetchPromise: Promise<Response>) => Promise<void>;
  isStreaming: boolean;
  text: string;
  error: Error | null;
  reset: () => void;
}
