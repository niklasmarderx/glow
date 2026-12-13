import { spawn } from 'child_process';
import chalk from 'chalk';

export async function mindCmd(sub: string, args: string[] = []): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    const proc = spawn('mind', [sub, ...args], { stdio: 'inherit' });
    proc.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`mind exited with code ${code}`))));
    proc.on('error', (err) => {
      if ((err as NodeJS.ErrnoException).code === 'ENOENT') {
        console.error(chalk.red('mind is not installed.'), 'Link it with: cd mind && npm link');
        resolve();
      } else {
        reject(err);
      }
    });
  });
}
