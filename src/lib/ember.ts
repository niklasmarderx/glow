import { spawn } from 'child_process';
import { config } from './config.js';

export function runEmber(task: string, model?: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const args = ['run', ...(model ? ['-m', model] : []), task];
    const chunks: Buffer[] = [];
    const proc = spawn(config.ember, args, { stdio: ['inherit', 'pipe', 'pipe'] });

    proc.stdout.on('data', (chunk: Buffer) => chunks.push(chunk));
    proc.stderr.on('data', (chunk: Buffer) => process.stderr.write(chunk));

    proc.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(`ember failed (exit code ${code}). Try a different model with --model, e.g. --model ollama`));
      } else {
        resolve(Buffer.concat(chunks).toString('utf8').trim());
      }
    });

    proc.on('error', reject);
  });
}

export function runEmberStreaming(task: string, model?: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const args = ['run', ...(model ? ['-m', model] : []), task];
    const proc = spawn(config.ember, args, { stdio: 'inherit' });
    proc.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`ember failed (exit code ${code})`))));
    proc.on('error', reject);
  });
}
