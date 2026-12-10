import { SplitError } from '../split-pdf/plan.js';

export function abortable(promise, signal) {
  if (signal.aborted) return Promise.reject(signal.reason);
  return new Promise((resolve, reject) => {
    const abort = () => reject(signal.reason);
    signal.addEventListener('abort', abort, {once: true});
    promise.then(resolve, reject).finally(() => signal.removeEventListener('abort', abort));
  });
}

export function operateWorker(data, signal, transfer = [], url = new URL('../split-pdf/worker.js', import.meta.url), progress = () => {}) {
  signal.throwIfAborted();
  const worker = new Worker(url, {type: 'module'});
  const work = new Promise((resolve, reject) => {
    worker.onmessage = ({data}) => {
      if (data.phase) progress(data);
      else if (data.error) reject(new SplitError('worker', data.error));
      else resolve(data.result);
    };
    worker.onerror = event => {
      event.preventDefault();
      reject(new SplitError('worker', 'Could not start local document processing. Reload this page and try again.'));
    };
    worker.onmessageerror = () => reject(new SplitError('worker', 'Could not read the local processing result.'));
    worker.postMessage(data, transfer);
  });
  return abortable(work, signal).finally(() => worker.terminate());
}
