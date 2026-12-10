import { SplitError } from '../split-pdf/plan.js';
import { inspectStructure, parseStructure } from './structure.js';

const errors = {
  encryption: 'Unsupported encryption. This PDF uses a security handler the local toolkit cannot open.',
  damaged: 'Damaged PDF structure. Select another file or obtain a readable copy.',
  engine: 'The local PDF security engine could not start. Reload the page and try again.',
};

self.onmessage = async ({data: {bytes, operation, password = '', passwordProtected = false}}) => {
  try {
    let pdf;
    let readable = bytes;
    let security = {encrypted: false};
    try {
      pdf = await parseStructure(bytes);
    } catch (error) {
      if (error.code !== 'encrypted') throw error;
      let result;
      try {
        const {authenticate} = await import('./qpdf.js');
        result = await authenticate(bytes, password);
      } catch {
        self.postMessage({result: {error: errors.engine}});
        return;
      }
      if (result.error) {
        self.postMessage({result: result.error === 'password' ? {passwordRequired: true} : {error: errors[result.error]}});
        return;
      }
      security = {...result.security, passwordProtected};
      readable = result.bytes;
      pdf = await parseStructure(readable);
    }
    const result = await inspectStructure(readable, pdf, operation, security, bytes);
    self.postMessage({result}, result.working ? [result.working.buffer] : []);
  } catch (error) {
    self.postMessage({result: {error: error instanceof SplitError ? error.message : errors.damaged}});
  }
};
