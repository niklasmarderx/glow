#!/usr/bin/env node
import { Command } from 'commander';
import chalk from 'chalk';
import { research } from './commands/research.js';
import { ask } from './commands/ask.js';
import { digest } from './commands/digest.js';
import { memory } from './commands/memory.js';
import { notes } from './commands/notes.js';
import { review } from './commands/review.js';
import { mindCmd } from './commands/mind.js';

const program = new Command();

program
  .name('glow')
  .description(
    chalk.cyan('glow') + ' — command-line hub for your local AI ecosystem\n' +
    '  powered by ember · notemind · toolbelt · recall · agentcron'
  )
  .version('0.1.0');

program
  .command('research <topic>')
  .description('Deep research on a topic using web search, saves a markdown note')
  .option('-s, --save', 'save result as a markdown note in your notes dir', true)
  .option('-m, --memory', 'save a summary to recall long-term memory', false)
  .option('--no-save', 'do not save a note')
  .option('--model <model>', 'ember model to use (e.g. ollama, gpt-4o)')
  .action(async (topic: string, opts: { save: boolean; memory: boolean; model?: string }) => {
    try {
      await research(topic, opts);
    } catch (err) {
      console.error(chalk.red('\nError:'), err instanceof Error ? err.message : err);
      process.exit(1);
    }
  });

program
  .command('ask <question>')
  .description('Quick question answered by ember (streamed output)')
  .option('--model <model>', 'ember model to use (e.g. ollama, gpt-4o)')
  .action(async (question: string, opts: { model?: string }) => {
    try {
      await ask(question, opts.model);
    } catch (err) {
      console.error(chalk.red('\nError:'), err instanceof Error ? err.message : err);
      process.exit(1);
    }
  });

program
  .command('digest [job]')
  .description('Trigger an agentcron digest job (default: daily-github-digest)')
  .action(async (job?: string) => {
    try {
      await digest(job);
    } catch (err) {
      console.error(chalk.red('\nError:'), err instanceof Error ? err.message : err);
      process.exit(1);
    }
  });

program
  .command('memory <query>')
  .alias('recall')
  .description('Search your recall long-term memory')
  .action(async (query: string) => {
    try {
      await memory(query);
    } catch (err) {
      console.error(chalk.red('\nError:'), err instanceof Error ? err.message : err);
      process.exit(1);
    }
  });

const notesCmd = program
  .command('notes')
  .description('Manage research notes via notemind (digest · tag · watch)');

notesCmd
  .command('digest')
  .description('Summarise and cross-link all notes, generate a daily digest')
  .action(async () => {
    try { await notes('digest'); }
    catch (err) { console.error(chalk.red('\nError:'), err instanceof Error ? err.message : err); process.exit(1); }
  });

notesCmd
  .command('tag <file>')
  .description('Extract keywords and tags from a single note')
  .action(async (file: string) => {
    try { await notes('tag', file); }
    catch (err) { console.error(chalk.red('\nError:'), err instanceof Error ? err.message : err); process.exit(1); }
  });

notesCmd
  .command('watch')
  .description('Watch notes folder and auto-process new files')
  .action(async () => {
    try { await notes('watch'); }
    catch (err) { console.error(chalk.red('\nError:'), err instanceof Error ? err.message : err); process.exit(1); }
  });

program
  .command('review <target>')
  .description('Review a PR via ember (e.g. "42" or "owner/repo#42")')
  .option('-p, --post', 'post the review as a GitHub comment', false)
  .option('--model <model>', 'ember model to use')
  .action(async (target: string, opts: { post: boolean; model?: string }) => {
    try {
      await review(target, opts);
    } catch (err) {
      console.error(chalk.red('\nError:'), err instanceof Error ? err.message : err);
      process.exit(1);
    }
  });

const mindProg = program
  .command('mind')
  .description('Semantic memory via mind (search · index · serve · status)');

mindProg.command('search <query>').description('Semantic search over indexed notes')
  .option('-n, --limit <n>', 'max results', '5')
  .action(async (query: string, opts: { limit: string }) => {
    try { await mindCmd('search', [query, '--limit', opts.limit]); }
    catch (err) { console.error(chalk.red('\nError:'), err instanceof Error ? err.message : err); process.exit(1); }
  });

mindProg.command('index').description('Index all notes with Ollama embeddings')
  .action(async () => {
    try { await mindCmd('index'); }
    catch (err) { console.error(chalk.red('\nError:'), err instanceof Error ? err.message : err); process.exit(1); }
  });

mindProg.command('serve').description('Start mind REST API + MCP server')
  .action(async () => {
    try { await mindCmd('serve'); }
    catch (err) { console.error(chalk.red('\nError:'), err instanceof Error ? err.message : err); process.exit(1); }
  });

mindProg.command('status').description('Show index statistics')
  .action(async () => {
    try { await mindCmd('status'); }
    catch (err) { console.error(chalk.red('\nError:'), err instanceof Error ? err.message : err); process.exit(1); }
  });

program.parse();

