import { spawn } from 'child_process';
import { config } from './config.js';

export function runEmber(task: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    const proc = spawn(config.ember, ['run', task], { stdio: ['inherit', 'pipe', 'pipe'] });

    proc.stdout.on('data', (chunk: Buffer) => chunks.push(chunk));
    proc.stderr.on('data', (chunk: Buffer) => process.stderr.write(chunk));

    proc.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(`ember exited with code ${code}`));
      } else {
        resolve(Buffer.concat(chunks).toString('utf8').trim());
      }
    });

    proc.on('error', reject);
  });
}

export function runEmberStreaming(task: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const proc = spawn(config.ember, ['run', task], { stdio: 'inherit' });
    proc.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`ember exited with code ${code}`))));
    proc.on('error', reject);
  });
}
