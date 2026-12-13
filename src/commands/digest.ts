import { spawn } from 'child_process';
import chalk from 'chalk';
import { config } from '../lib/config.js';

export async function digest(job?: string) {
  const jobName = job ?? config.defaultDigestJob;
  console.log(chalk.cyan(`Running digest job: ${jobName}`));

  await new Promise<void>((resolve, reject) => {
    const proc = spawn(config.agentcron, ['run', jobName], { stdio: 'inherit' });
    proc.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`agentcron exited with code ${code}`))));
    proc.on('error', (err) => {
      if ((err as NodeJS.ErrnoException).code === 'ENOENT') {
        console.error('agentcron is not installed. Install it with: npm install -g agentcron');
        resolve();
      } else {
        reject(err);
      }
    });
  });
}
