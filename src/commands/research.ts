import chalk from 'chalk';
import ora from 'ora';
import { runEmber } from '../lib/ember.js';
import { saveResearchNote } from '../lib/notes.js';
import { recallAdd } from '../lib/recall.js';

export async function research(topic: string, opts: { save: boolean; memory: boolean }) {
  const spinner = ora(`Researching: ${chalk.cyan(topic)}`).start();

  const prompt = `You are a thorough research assistant. Research the following topic using web search to find current, accurate information.

Topic: ${topic}

Structure your response exactly like this:
## Summary
(2-3 sentence overview)

## Key Findings
(bullet points with the most important facts)

## Details
(deeper explanation of the topic)

## Sources
(list URLs you consulted)

Be concise, factual, and cite sources.`;

  let result: string;
  try {
    result = await runEmber(prompt);
    spinner.succeed(`Research complete`);
  } catch (err) {
    spinner.fail('Research failed');
    throw err;
  }

  console.log('\n' + result + '\n');

  if (opts.save) {
    const spinner2 = ora('Saving note…').start();
    const path = await saveResearchNote(topic, result);
    spinner2.succeed(`Saved → ${chalk.green(path)}`);
  }

  if (opts.memory) {
    const summary = result.split('\n').slice(0, 6).join(' ').replace(/#+/g, '').trim();
    const spinner3 = ora('Saving to recall…').start();
    try {
      await recallAdd(`Research on "${topic}": ${summary}`, ['research', ...topic.split(' ')]);
      spinner3.succeed('Saved to recall memory');
    } catch {
      spinner3.warn('recall not available (skipped)');
    }
  }
}
