import { useEffect, useRef, useState } from 'react';
import type { ComputeRequest, ComputeResult, WorkerReply } from './compute.worker';

type State = { status: 'idle' } | { status: 'loading' } | { status: 'done'; result: ComputeResult } | { status: 'error'; error: string };

/** Runs the engines in a Web Worker (created lazily on first use). */
export function useCompute(req: ComputeRequest | null): State {
  const worker = useRef<Worker | null>(null);
  const [state, setState] = useState<State>({ status: 'idle' });
  useEffect(() => {
    if (!req) { setState({ status: 'idle' }); return; }
    worker.current ??= new Worker(new URL('./compute.worker.ts', import.meta.url), { type: 'module' });
    const w = worker.current;
    let live = true;
    setState({ status: 'loading' });
    w.onmessage = (e: MessageEvent<WorkerReply>) => {
      if (!live) return;
      setState(e.data.ok ? { status: 'done', result: e.data.result } : { status: 'error', error: e.data.error });
    };
    w.onerror = (e) => { if (live) setState({ status: 'error', error: `Không chạy được bộ tính toán: ${e.message || 'lỗi không rõ'}` }); };
    w.onmessageerror = () => { if (live) setState({ status: 'error', error: 'Không đọc được kết quả tính toán.' }); };
    w.postMessage(req);
    return () => { live = false; };
  }, [req]);
  // Clear the ref too: StrictMode (and fast refresh) unmount and remount, and a terminated worker never replies.
  useEffect(() => () => { worker.current?.terminate(); worker.current = null; }, []);
  return state;
}
