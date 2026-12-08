import { SplitError } from './plan.js';
import { safetyMessages } from './limits.js';

self.onmessage = async ({data}) => {
  try {
    if (data.operation === 'inspect') {
      const { inspectStructure } = await import('./safety.js');
      self.postMessage({result: await inspectStructure(data.bytes)});
    } else if (data.operation === 'zip') {
      const { buildArchive } = await import('./archive.js');
      self.postMessage({result: await buildArchive(data.outputs, data.limit)});
    }
  } catch (error) {
    self.postMessage({error: error instanceof SplitError ? error.message : data.operation === 'inspect'
      ? safetyMessages.unreadable : 'The complete ZIP could not be verified. Download PDFs individually.'});
  }
};
