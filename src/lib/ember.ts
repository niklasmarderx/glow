import { spawn } from 'child_process';
import { config } from './config.js';

// Lines from ember stderr that are just noise (agent/model info banners)
const EMBER_NOISE = /^\[ember\]|^Using |^   Using /;

function filterStderr(chunk: Buffer): void {
  const lines = chunk.toString('utf8').split('\n');
  const relevant = lines.filter(l => !EMBER_NOISE.test(l)).join('\n');
  if (relevant.trim()) process.stderr.write(relevant);
}

export function runEmber(task: string, model?: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const args = ['run', ...(model ? ['-m', model] : []), task];
    const chunks: Buffer[] = [];
    const proc = spawn(config.ember, args, { stdio: ['inherit', 'pipe', 'pipe'] });

    proc.stdout.on('data', (chunk: Buffer) => chunks.push(chunk));
    proc.stderr.on('data', filterStderr);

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
    const chunks: Buffer[] = [];
    const proc = spawn(config.ember, args, { stdio: ['inherit', 'pipe', 'pipe'] });

    proc.stdout.on('data', (chunk: Buffer) => {
      chunks.push(chunk);
      process.stdout.write(chunk);
    });
    proc.stderr.on('data', filterStderr);

    proc.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`ember failed (exit code ${code})`))));
    proc.on('error', reject);
  });
}
