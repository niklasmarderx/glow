import { spawn } from 'child_process';
import { config } from './config.js';

export function recallAdd(content: string, tags: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const args = ['add', content, '--tags', tags.join(',')];
    const proc = spawn(config.recall, args, { stdio: 'inherit' });
    proc.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`recall exited with code ${code}`))));
    proc.on('error', (err) => {
      // recall not installed — silently skip
      if ((err as NodeJS.ErrnoException).code === 'ENOENT') resolve();
      else reject(err);
    });
  });
}

export function recallSearch(query: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const proc = spawn(config.recall, ['search', query], { stdio: 'inherit' });
    proc.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`recall exited with code ${code}`))));
    proc.on('error', (err) => {
      if ((err as NodeJS.ErrnoException).code === 'ENOENT') {
        console.error('recall is not installed. Build it with: cd recall && cargo install --path .');
        resolve();
      } else {
        reject(err);
      }
    });
  });
}
