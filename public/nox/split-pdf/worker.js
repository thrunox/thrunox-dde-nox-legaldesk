import { SplitError } from './plan.js';

self.onmessage = async ({data}) => {
  try {
    const { buildArchive } = await import('./archive.js');
    self.postMessage({result: await buildArchive(data.outputs, data.limit)});
  } catch (error) {
    self.postMessage({error: error instanceof SplitError ? error.message :
      'The complete ZIP could not be verified. Download PDFs individually.'});
  }
};
