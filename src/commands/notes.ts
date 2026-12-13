import { spawn } from 'child_process';
import chalk from 'chalk';
import { config } from '../lib/config.js';

export async function notes(sub: string, file?: string) {
  const args = sub === 'tag' && file
    ? ['tag', file, '--dir', config.notesDir]
    : [sub, '--dir', config.notesDir];

  console.log(chalk.cyan(`notemind ${args.join(' ')}`));

  await new Promise<void>((resolve, reject) => {
    const proc = spawn('notemind', args, { stdio: 'inherit' });
    proc.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`notemind exited with code ${code}`))));
    proc.on('error', (err) => {
      if ((err as NodeJS.ErrnoException).code === 'ENOENT') {
        console.error('notemind is not installed. Link it with: cd notemind && npm link');
        resolve();
      } else {
        reject(err);
      }
    });
  });
}
