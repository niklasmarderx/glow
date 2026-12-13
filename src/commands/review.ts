import { execSync, spawn } from 'child_process';
import chalk from 'chalk';
import ora from 'ora';
import { runEmber } from '../lib/ember.js';
import { renderMarkdown } from '../lib/render.js';

function gh(...args: string[]): string {
  return execSync(`gh ${args.join(' ')}`, { encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }).trim();
}

export async function review(target: string, opts: { post: boolean; model?: string }) {
  // target: "owner/repo#123" or "owner/repo 123" or just "123" (current repo)
  let owner: string, repo: string, prNumber: string;

  const withRepo = target.match(/^([^/]+)\/([^#\s]+)[#\s](\d+)$/);
  const numberOnly = target.match(/^\d+$/);

  if (withRepo) {
    [, owner, repo, prNumber] = withRepo;
  } else if (numberOnly) {
    try {
      const remote = gh('repo', 'view', '--json', 'owner,name', '--jq', '"\(.owner.login)/\(.name)"');
      [owner, repo] = remote.split('/');
      prNumber = target;
    } catch {
      throw new Error(
        `Could not detect current repo. Run from inside a git repo, or use the full format:\n  glow review owner/repo#${target}`
      );
    }
  } else {
    throw new Error('Usage: glow review <pr-number> or glow review <owner/repo#pr-number>');
  }

  const spinner = ora(`Fetching PR #${prNumber} from ${owner}/${repo}…`).start();

  let title: string, diff: string;
  try {
    title = gh('pr', 'view', prNumber, '--repo', `${owner}/${repo}`, '--json', 'title', '--jq', '.title');
    diff  = gh('pr', 'diff', prNumber, '--repo', `${owner}/${repo}`);
    spinner.succeed(`PR #${prNumber}: ${chalk.bold(title)}`);
  } catch (err) {
    spinner.fail('Could not fetch PR');
    throw err;
  }

  const maxChars = 40_000;
  const truncated = diff.length > maxChars
    ? diff.slice(0, maxChars) + '\n\n... (diff truncated)'
    : diff;

  const prompt = `You are an expert code reviewer. Review this pull request diff and give concise, actionable feedback.

Focus on: bugs, security issues, performance, clarity. Be specific — mention file names and line numbers.
If the code looks good overall, say so briefly. Keep the review under 400 words. Format as markdown.

**PR Title:** ${title}

**Diff:**
\`\`\`diff
${truncated}
\`\`\``;

  const reviewSpinner = ora('Reviewing with ember…').start();
  let result: string;
  try {
    result = await runEmber(prompt, opts.model);
    reviewSpinner.succeed('Review complete');
  } catch (err) {
    reviewSpinner.fail('Review failed');
    throw err;
  }

  const width = process.stdout.columns ?? 80;
  const bar = '─'.repeat(width);
  console.log('\n' + chalk.dim(bar));
  console.log(chalk.bold.cyan('  Review: ') + chalk.bold.white(`${owner}/${repo} #${prNumber}`) + chalk.dim(` — ${title}`));
  console.log(chalk.dim(bar));
  console.log(renderMarkdown(result));
  console.log(chalk.dim(bar) + '\n');

  if (opts.post) {
    const postSpinner = ora('Posting comment to PR…').start();
    try {
      const body = `🤖 **glow review**\n\n${result}\n\n---\n*Powered by [glow](https://github.com/niklasmarderx/glow) + [ember](https://github.com/niklasmarderx/Ember)*`;
      const { writeFileSync } = await import('fs');
      const tmpFile = `/tmp/glow-review-${Date.now()}.md`;
      writeFileSync(tmpFile, body);
      gh('pr', 'comment', prNumber, '--repo', `${owner}/${repo}`, '--body-file', tmpFile);
      postSpinner.succeed(`Comment posted to PR #${prNumber}`);
    } catch (err) {
      postSpinner.fail('Could not post comment');
      throw err;
    }
  }
}
