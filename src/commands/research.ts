import chalk from 'chalk';
import ora from 'ora';
import { execSync } from 'node:child_process';
import { runEmber } from '../lib/ember.js';
import { saveResearchNote } from '../lib/notes.js';
import { recallAdd } from '../lib/recall.js';
import { renderMarkdown } from '../lib/render.js';

function getMindContext(topic: string): string {
  try {
    const out = execSync(`mind search ${JSON.stringify(topic)} --limit 3 2>/dev/null`, {
      encoding: 'utf8',
      timeout: 5000,
    });
    const lines = out.trim().split('\n').filter(l => l.trim());
    if (!lines.length) return '';
    return `\n\n## Context from your existing notes\n${lines.join('\n')}\n`;
  } catch {
    return '';
  }
}

export async function research(topic: string, opts: { save: boolean; memory: boolean; model?: string }) {
  const spinner = ora(`Researching: ${chalk.cyan(topic)}`).start();

  const mindContext = getMindContext(topic);

  const prompt = `Research the following topic using web search to find current, accurate information. Reply ONLY with the structured report below — no preamble, no "I will now..." text.${mindContext}

Topic: ${topic}

## Summary
(2-3 sentence overview)

## Key Findings
(bullet points with the most important facts)

## Details
(deeper explanation)

## Sources
(list URLs you consulted)`;

  let result: string;
  try {
    result = await runEmber(prompt, opts.model);
    spinner.succeed('Research complete');
  } catch (err) {
    spinner.fail('Research failed');
    throw err;
  }

  // Strip any preamble before the first ## heading
  const firstHeading = result.indexOf('\n##');
  const cleaned = firstHeading > 0 ? result.slice(firstHeading + 1) : result;

  // Print a styled header
  const width = process.stdout.columns ?? 80;
  const bar = '─'.repeat(width);
  console.log('\n' + chalk.dim(bar));
  console.log(chalk.bold.cyan('  Research: ') + chalk.bold.white(topic));
  console.log(chalk.dim(bar));
  console.log(renderMarkdown(cleaned));
  console.log(chalk.dim(bar) + '\n');

  if (opts.save) {
    const spinner2 = ora('Saving note…').start();
    const path = await saveResearchNote(topic, cleaned);
    spinner2.succeed(`Saved → ${chalk.green(path)}`);
  }

  if (opts.memory) {
    const summary = cleaned.split('\n').slice(0, 6).join(' ').replace(/#+/g, '').trim();
    const spinner3 = ora('Saving to recall…').start();
    try {
      await recallAdd(`Research on "${topic}": ${summary}`, ['research', ...topic.split(' ')]);
      spinner3.succeed('Saved to recall memory');
    } catch {
      spinner3.warn('recall not available (skipped)');
    }
  }
}
