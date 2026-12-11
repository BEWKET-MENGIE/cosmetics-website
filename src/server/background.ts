// src/server/background.ts
import { after } from 'next/server';

/** Runs work after the response has been sent, so visitors never wait for it. Errors are logged, never thrown. */
export function runInBackground(task: () => Promise<unknown>): void {
  const run = () => task().catch((error) => console.error('Background task failed', error));
  try {
    after(run);
  } catch {
    // Not inside a request: just run it
    void run();
  }
}