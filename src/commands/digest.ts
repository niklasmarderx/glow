import { spawn } from 'child_process';
import { existsSync } from 'fs';
import chalk from 'chalk';
import { config } from '../lib/config.js';

export async function digest(job?: string) {
  const jobName = job ?? config.defaultDigestJob;

  if (!existsSync(config.agentcronConfig)) {
    console.log(chalk.yellow(`No config found at ${config.agentcronConfig}`));
    console.log(chalk.dim(`Run: agentcron init --config ${config.agentcronConfig}`));
    return;
  }

  console.log(chalk.cyan(`Running digest job: ${chalk.bold(jobName)}`));

  // Pass Hyperspace credentials through to agentcron as OpenAI-compatible env vars
  const env = {
    ...process.env,
    OPENAI_API_KEY: process.env.OPENAI_API_KEY ?? process.env.GLOW_LLM_API_KEY ?? '',
    OPENAI_BASE_URL: process.env.OPENAI_BASE_URL ?? process.env.GLOW_LLM_BASE_URL ?? 'http://localhost:6655/litellm/v1',
    OPENAI_MODEL: process.env.OPENAI_MODEL ?? process.env.GLOW_LLM_MODEL ?? 'anthropic--claude-4.6-opus',
  };

  await new Promise<void>((resolve, reject) => {
    const proc = spawn(config.agentcron, ['run', jobName, '--config', config.agentcronConfig], { stdio: 'inherit', env });
    proc.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`agentcron exited with code ${code}`))));
    proc.on('error', (err) => {
      if ((err as NodeJS.ErrnoException).code === 'ENOENT') {
        console.error(chalk.red('agentcron not found.'), 'Link it with: cd agentcron && npm link');
        resolve();
      } else {
        reject(err);
      }
    });
  });
}
